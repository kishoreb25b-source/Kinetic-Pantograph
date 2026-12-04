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
    settings: document.getElementById("settingsScreen")
  };
  const gameHud = document.getElementById("gameHud");

  const buttons = {
    play: document.getElementById("playBtn"),
    howToPlay: document.getElementById("howToPlayBtn"),
    settings: document.getElementById("settingsBtn"),
    howToPlayBack: document.getElementById("howToPlayBackBtn"),
    settingsBack: document.getElementById("settingsBackBtn"),
    gameBack: document.getElementById("gameBackBtn")
  };

  const state = {
    screen: "menu"
  };

  let animationFrameId = null;

  function showScreen(target) {
    state.screen = target;

    Object.keys(screens).forEach(function (key) {
      const el = screens[key];
      if (el) {
        el.hidden = key !== target;
      }
    });

    if (gameHud) {
      gameHud.hidden = target !== "game";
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
    if (buttons.gameBack) {
      buttons.gameBack.addEventListener("click", function () {
        showScreen("menu");
      });
    }
  }

  function loop() {
    window.Renderer.renderFrame(ctx, canvas.width, canvas.height, state);
    animationFrameId = window.requestAnimationFrame(loop);
  }

  function start() {
    bindEvents();
    showScreen("menu");

    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
    }
    animationFrameId = window.requestAnimationFrame(loop);
  }

  start();
})();
