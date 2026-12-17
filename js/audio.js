(function (global) {
  "use strict";

  const STORAGE_KEY = "kineticPantograph.soundEnabled";
  let audioCtx = null;
  let enabled = true;
  let lastCrankTime = 0;

  try {
    const saved = global.localStorage.getItem(STORAGE_KEY);
    if (saved === "false") {
      enabled = false;
    }
  } catch (e) {
    enabled = true;
  }

  function ensureContext() {
    if (!enabled) {
      return null;
    }
    const Ctx = global.AudioContext || global.webkitAudioContext;
    if (!Ctx) {
      return null;
    }
    if (!audioCtx) {
      audioCtx = new Ctx();
    }
    if (audioCtx.state === "suspended" && typeof audioCtx.resume === "function") {
      audioCtx.resume().catch(function () {});
    }
    return audioCtx;
  }

  function playTone(freqStart, freqEnd, duration, type, volume) {
    const ctx = ensureContext();
    if (!ctx) {
      return;
    }

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration);
  }

  function play(effect) {
    if (!enabled) {
      return;
    }

    if (effect === "crank") {
      const nowMs = Date.now();
      if (nowMs - lastCrankTime < 140) {
        return;
      }
      lastCrankTime = nowMs;
      playTone(180, 150, 0.03, "triangle", 0.04);
      return;
    }

    if (effect === "click") {
      playTone(520, 440, 0.04, "sine", 0.05);
    } else if (effect === "deliver") {
      playTone(780, 1040, 0.12, "sine", 0.08);
    } else if (effect === "overheat") {
      playTone(260, 180, 0.14, "sawtooth", 0.06);
    } else if (effect === "target") {
      playTone(660, 880, 0.14, "sine", 0.08);
    } else if (effect === "levelComplete") {
      playTone(523, 784, 0.24, "triangle", 0.1);
    } else if (effect === "stall") {
      playTone(220, 110, 0.28, "sawtooth", 0.07);
    } else if (effect === "collision") {
      playTone(150, 85, 0.2, "sawtooth", 0.09);
    }
  }

  function isEnabled() {
    return enabled;
  }

  function setEnabled(value) {
    enabled = Boolean(value);
    try {
      global.localStorage.setItem(STORAGE_KEY, enabled ? "true" : "false");
    } catch (e) {
      // Ignore storage errors in restricted environments.
    }
    return enabled;
  }

  function toggle() {
    return setEnabled(!enabled);
  }

  global.Sound = {
    play: play,
    isEnabled: isEnabled,
    setEnabled: setEnabled,
    toggle: toggle
  };
})(window);
