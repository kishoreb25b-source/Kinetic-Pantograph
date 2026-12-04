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

  const state = {
    screen: "menu",
    crankAngle: 0,
    crankSpeed: 1.5
  };

  let animationFrameId = null;
  let lastTimestamp = null;

  function showScreen(target) {
    state.screen = target;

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

  function bindEvents() {
    if (buttons.play) {
      buttons.play.addEventListener("click", function () {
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
  }

  function update(dt) {
    if (state.screen === "game") {
      state.crankAngle = (state.crankAngle + state.crankSpeed * dt) % (Math.PI * 2);
    }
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
