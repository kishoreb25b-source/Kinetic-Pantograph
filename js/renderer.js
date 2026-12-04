(function (global) {
  "use strict";

  const BG_COLOR = "#12171e";
  const GRID_MINOR_COLOR = "rgba(120, 148, 178, 0.07)";
  const GRID_MAJOR_COLOR = "rgba(120, 148, 178, 0.14)";
  const FRAME_COLOR = "#2e3a48";
  const TITLE_COLOR = "#e6edf5";
  const SUBTITLE_COLOR = "#7f93a8";

  function drawGrid(ctx, width, height) {
    const minorStep = 24;
    const majorStep = 120;

    ctx.lineWidth = 1;

    ctx.strokeStyle = GRID_MINOR_COLOR;
    ctx.beginPath();
    for (let x = minorStep; x < width; x += minorStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = minorStep; y < height; y += minorStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = GRID_MAJOR_COLOR;
    ctx.beginPath();
    for (let x = majorStep; x < width; x += majorStep) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, height);
    }
    for (let y = majorStep; y < height; y += majorStep) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(width, y + 0.5);
    }
    ctx.stroke();
  }

  function drawFrame(ctx, width, height) {
    const inset = 14;
    ctx.strokeStyle = FRAME_COLOR;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  }

  function drawWorkshopMarks(ctx, width, height) {
    const inset = 14;
    ctx.strokeStyle = "rgba(126, 168, 212, 0.25)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    for (let x = inset + 24; x < width - inset; x += 24) {
      const tick = (x - inset) % 120 === 0 ? 8 : 4;
      ctx.moveTo(x + 0.5, height - inset);
      ctx.lineTo(x + 0.5, height - inset - tick);
    }
    for (let y = inset + 48; y < height - inset; y += 24) {
      const tick = (y - inset) % 120 === 0 ? 8 : 4;
      ctx.moveTo(inset, y + 0.5);
      ctx.lineTo(inset + tick, y + 0.5);
    }
    ctx.stroke();
  }

  function drawTitle(ctx, width, height, state) {
    const centerX = width / 2;
    const centerY = height / 2;

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = TITLE_COLOR;
    ctx.font = "700 40px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillText("KINETIC PANTOGRAPH", centerX, centerY - 12);

    ctx.fillStyle = SUBTITLE_COLOR;
    ctx.font = "500 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    const isGameplay = state && (state.screen === "game" || state.screen === "paused");
    const subtitle = isGameplay
      ? "WORKSHOP DRAFTING BAY  //  HUD ACTIVE"
      : "PHASE 3  //  MAIN MENU";
    ctx.fillText(subtitle, centerX, centerY + 26);
  }

  function renderFrame(ctx, width, height, state) {
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, width, height);

    drawGrid(ctx, width, height);
    drawFrame(ctx, width, height);
    if (state && (state.screen === "game" || state.screen === "paused")) {
      drawWorkshopMarks(ctx, width, height);
    }
    drawTitle(ctx, width, height, state);
  }

  global.Renderer = {
    renderFrame: renderFrame
  };
})(window);
