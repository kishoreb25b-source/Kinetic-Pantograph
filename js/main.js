(function () {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const screens = {
    menu: document.getElementById("menuScreen"),
    howToPlay: document.getElementById("howToPlayScreen"),
    settings: document.getElementById("settingsScreen"),
    paused: document.getElementById("pauseScreen")
  };
  const gameHud = document.getElementById("gameHud");

  const buttons = {
    play: document.getElementById("playBtn"),
    howToPlay: document.getElementById("howToPlayBtn"),
    settings: document.getElementById("settingsBtn"),
    howToPlayBack: document.getElementById("howToPlayBackBtn"),
    settingsBack: document.getElementById("settingsBackBtn"),
    pause: document.getElementById("pauseBtn"),
    gameBack: document.getElementById("gameBackBtn"),
    resume: document.getElementById("resumeBtn"),
    pauseMenu: document.getElementById("pauseMenuBtn")
  };

  const hudCompletionValue = document.getElementById("hudCompletionValue");
  const hudMomentumFill = document.getElementById("hudMomentumFill");
  const hudMomentumValue = document.getElementById("hudMomentumValue");

  const TARGET_SAMPLE_COUNT = 36;
  const TARGET_TOLERANCE_SQ = 18 * 18;
  const COMPLETION_THRESHOLD = 90;
  const GEAR_RATIO = -12 / 18;
  const MOMENTUM_GAIN_RATE = 42;
  const MOMENTUM_DECAY_RATE = 18;

  const state = {
    screen: "menu",
    crankAngle: 0,
    prevCrankAngle: 0,
    secondaryGearAngle: 0,
    crankSpeed: 2.4,
    momentum: 0,
    stylus: { x: 0, y: 0 },
    tracePoints: [],
    targetSamples: [],
    coveredSamples: [],
    completion: 0,
    isBlueprintCompleted: false
  };

  const input = {
    rotateCW: false,
    rotateCCW: false,
    isDragging: false
  };

  let animationFrameId = null;
  let lastTimestamp = null;

  function showScreen(target) {
    state.screen = target;

    if (target !== "game") {
      input.rotateCW = false;
      input.rotateCCW = false;
      input.isDragging = false;
    }

    Object.keys(screens).forEach(function (key) {
      const el = screens[key];
      if (el) {
        el.hidden = key !== target;
      }
    });

    if (gameHud) {
      gameHud.hidden = target !== "game" && target !== "paused";
    }
  }

  function getCanvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  function computeStylusPosition(angle) {
    const cx = Math.round(canvas.width * 0.5);
    const cy = Math.round(canvas.height * 0.55);
    const boardX = Math.round(canvas.width * 0.09);
    const boardY = 74;
    const boardW = canvas.width - boardX * 2;
    const boardH = canvas.height - boardY - 38;
    const pad = 12;

    const rawX = cx + Math.cos(angle) * 76;
    const rawY = cy + 96 + Math.sin(angle) * 44;

    return {
      x: Math.min(Math.max(rawX, boardX + pad), boardX + boardW - pad),
      y: Math.min(Math.max(rawY, boardY + pad), boardY + boardH - pad)
    };
  }

  function buildTargetSamples() {
    const cx = Math.round(canvas.width * 0.5);
    const cy = Math.round(canvas.height * 0.55) + 96;
    const samples = [];
    for (let i = 0; i < TARGET_SAMPLE_COUNT; i++) {
      const a = (i / TARGET_SAMPLE_COUNT) * Math.PI * 2;
      samples.push({
        x: cx + Math.cos(a) * 76,
        y: cy + Math.sin(a) * 44
      });
    }
    return samples;
  }

  function updateCompletionHud() {
    if (hudCompletionValue) {
      hudCompletionValue.textContent = state.completion + "%";
    }
  }

  function updateTargetCoverage() {
    if (state.screen !== "game" || state.targetSamples.length === 0) {
      return;
    }

    const sx = state.stylus.x;
    const sy = state.stylus.y;
    let coveredCount = 0;

    for (let i = 0; i < state.targetSamples.length; i++) {
      if (!state.coveredSamples[i]) {
        const dx = sx - state.targetSamples[i].x;
        const dy = sy - state.targetSamples[i].y;
        if (dx * dx + dy * dy <= TARGET_TOLERANCE_SQ) {
          state.coveredSamples[i] = true;
        }
      }
      if (state.coveredSamples[i]) {
        coveredCount++;
      }
    }

    const pct = Math.round((coveredCount / state.targetSamples.length) * 100);
    state.completion = Math.min(100, Math.max(0, pct));
    if (state.completion >= COMPLETION_THRESHOLD) {
      state.isBlueprintCompleted = true;
    }
    updateCompletionHud();
  }

  function recordTracePoint() {
    const pts = state.tracePoints;
    const sx = state.stylus.x;
    const sy = state.stylus.y;

    updateTargetCoverage();

    if (pts.length === 0) {
      pts.push({ x: sx, y: sy });
      return;
    }

    const last = pts[pts.length - 1];
    const dx = sx - last.x;
    const dy = sy - last.y;
    if (dx * dx + dy * dy >= 4) {
      pts.push({ x: sx, y: sy });
      if (pts.length > 1200) {
        pts.shift();
      }
    }
  }

  function updateMomentumHud() {
    const rounded = Math.round(state.momentum);
    if (hudMomentumFill) {
      hudMomentumFill.style.width = rounded + "%";
    }
    if (hudMomentumValue) {
      hudMomentumValue.textContent = rounded + "%";
    }
  }

  function resetGameplaySession() {
    state.crankAngle = 0;
    state.prevCrankAngle = 0;
    state.secondaryGearAngle = 0;
    state.momentum = 0;
    state.stylus = computeStylusPosition(state.crankAngle);
    state.tracePoints = [{ x: state.stylus.x, y: state.stylus.y }];
    state.targetSamples = buildTargetSamples();
    state.coveredSamples = new Array(TARGET_SAMPLE_COUNT).fill(false);
    state.completion = 0;
    state.isBlueprintCompleted = false;
    updateTargetCoverage();
    updateMomentumHud();
  }

  function updateCrankFromPointer(event) {
    const pos = getCanvasCoords(event);
    const cx = Math.round(canvas.width * 0.5);
    const cy = Math.round(canvas.height * 0.55);
    state.crankAngle = Math.atan2(pos.y - cy, pos.x - cx);
    state.stylus = computeStylusPosition(state.crankAngle);
    recordTracePoint();
  }

  function bindEvents() {
    if (buttons.play) {
      buttons.play.addEventListener("click", function () {
        resetGameplaySession();
        showScreen("game");
      });
    }
    if (buttons.howToPlay) {
      buttons.howToPlay.addEventListener("click", function () {
        showScreen("howToPlay");
      });
    }
    if (buttons.settings) {
      buttons.settings.addEventListener("click", function () {
        showScreen("settings");
      });
    }
    if (buttons.howToPlayBack) {
      buttons.howToPlayBack.addEventListener("click", function () {
        showScreen("menu");
      });
    }
    if (buttons.settingsBack) {
      buttons.settingsBack.addEventListener("click", function () {
        showScreen("menu");
      });
    }
    if (buttons.pause) {
      buttons.pause.addEventListener("click", function () {
        showScreen("paused");
      });
    }
    if (buttons.gameBack) {
      buttons.gameBack.addEventListener("click", function () {
        showScreen("menu");
      });
    }
    if (buttons.resume) {
      buttons.resume.addEventListener("click", function () {
        showScreen("game");
      });
    }
    if (buttons.pauseMenu) {
      buttons.pauseMenu.addEventListener("click", function () {
        showScreen("menu");
      });
    }

    window.addEventListener("keydown", function (event) {
      if (state.screen !== "game") {
        return;
      }
      if (event.code === "ArrowRight" || event.code === "KeyD") {
        input.rotateCW = true;
      } else if (event.code === "ArrowLeft" || event.code === "KeyA") {
        input.rotateCCW = true;
      }
    });

    window.addEventListener("keyup", function (event) {
      if (event.code === "ArrowRight" || event.code === "KeyD") {
        input.rotateCW = false;
      } else if (event.code === "ArrowLeft" || event.code === "KeyA") {
        input.rotateCCW = false;
      }
    });

    window.addEventListener("blur", function () {
      input.rotateCW = false;
      input.rotateCCW = false;
      input.isDragging = false;
    });

    canvas.addEventListener("mousedown", function (event) {
      if (state.screen !== "game") {
        return;
      }
      input.isDragging = true;
      updateCrankFromPointer(event);
    });

    window.addEventListener("mousemove", function (event) {
      if (!input.isDragging || state.screen !== "game") {
        return;
      }
      updateCrankFromPointer(event);
    });

    window.addEventListener("mouseup", function () {
      input.isDragging = false;
    });
  }

  function update(dt) {
    if (state.screen !== "game") {
      return;
    }

    if (!input.isDragging) {
      const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
      if (dir !== 0) {
        state.crankAngle = (state.crankAngle + dir * state.crankSpeed * dt) % (Math.PI * 2);
        state.stylus = computeStylusPosition(state.crankAngle);
        recordTracePoint();
      }
    }

    const angleDelta = Math.abs(state.crankAngle - state.prevCrankAngle);
    state.prevCrankAngle = state.crankAngle;
    state.secondaryGearAngle = state.crankAngle * GEAR_RATIO;

    if (angleDelta > 0.0005) {
      state.momentum = Math.min(100, state.momentum + MOMENTUM_GAIN_RATE * dt);
    } else {
      state.momentum = Math.max(0, state.momentum - MOMENTUM_DECAY_RATE * dt);
    }
    updateMomentumHud();
  }

  function loop(timestamp) {
    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
    }
    const rawDt = (timestamp - lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);
    lastTimestamp = timestamp;

    update(dt);
    window.Renderer.renderFrame(ctx, canvas.width, canvas.height, state);
    animationFrameId = window.requestAnimationFrame(loop);
  }

  function start() {
    bindEvents();
    showScreen("menu");
    lastTimestamp = null;

    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
    }
    animationFrameId = window.requestAnimationFrame(loop);
  }

  start();
})();
