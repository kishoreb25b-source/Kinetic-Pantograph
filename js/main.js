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

  let animationFrameId = null;

  function loop() {
    window.Renderer.renderFrame(ctx, canvas.width, canvas.height);
    animationFrameId = window.requestAnimationFrame(loop);
  }

  function start() {
    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
    }
    animationFrameId = window.requestAnimationFrame(loop);
  }

  start();
})();
