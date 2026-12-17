(function (global) {
  "use strict";

  const RACK_Y = 330;
  const RACK_MIN_X = 140;
  const RACK_MAX_X = 820;
  const PINION_RADIUS = 24;
  const CARRIAGE_SPEED = 260;

  const gcState = {
    carriageX: 480,
    pinionAngle: 0
  };

  function reset() {
    gcState.carriageX = 480;
    gcState.pinionAngle = 0;
  }

  function update(dt, input) {
    const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
    if (dir !== 0) {
      const nextX = gcState.carriageX + dir * CARRIAGE_SPEED * dt;
      gcState.carriageX = Math.min(RACK_MAX_X, Math.max(RACK_MIN_X, nextX));
      gcState.pinionAngle = (gcState.carriageX - 480) / PINION_RADIUS;
    }
  }

  function drawToothedRack(ctx) {
    const toothWidth = 16;
    const toothHeight = 8;

    ctx.save();
    ctx.fillStyle = "#273342";
    ctx.strokeStyle = "#5d7a99";
    ctx.lineWidth = 1.5;

    // Main rack bar
    ctx.fillRect(RACK_MIN_X - 24, RACK_Y, RACK_MAX_X - RACK_MIN_X + 48, 14);
    ctx.strokeRect(RACK_MIN_X - 24, RACK_Y, RACK_MAX_X - RACK_MIN_X + 48, 14);

    // Rack teeth along top edge
    ctx.fillStyle = "#485d75";
    for (let x = RACK_MIN_X - 16; x <= RACK_MAX_X + 8; x += toothWidth) {
      ctx.fillRect(x, RACK_Y - toothHeight, toothWidth * 0.55, toothHeight);
    }
    ctx.restore();
  }

  function drawPinionGear(ctx, cx, cy, angle) {
    const teeth = 12;
    const outerR = PINION_RADIUS + 4;
    const innerR = PINION_RADIUS - 2;
    const step = (Math.PI * 2) / teeth;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = "rgba(38, 54, 74, 0.95)";
    ctx.strokeStyle = "#9ec5eb";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.75;
      if (i === 0) {
        ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      } else {
        ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      }
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#e6edf5";
    ctx.fill();
    ctx.restore();
  }

  function drawCarriage(ctx) {
    const cx = gcState.carriageX;
    const cy = RACK_Y - PINION_RADIUS - 6;

    // Carriage platform
    ctx.save();
    ctx.fillStyle = "#1e2733";
    ctx.strokeStyle = "#7ea8d4";
    ctx.lineWidth = 2;
    ctx.fillRect(cx - 42, cy - 36, 84, 34);
    ctx.strokeRect(cx - 42, cy - 36, 84, 34);
    ctx.restore();

    // Connected pinion gear
    drawPinionGear(ctx, cx, cy, gcState.pinionAngle);
  }

  function render(ctx, width) {
    ctx.save();
    ctx.fillStyle = "#7f93a8";
    ctx.font = "600 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("GEAR CATCHER  //  RACK & PINION CARRIAGE", width / 2, 108);
    ctx.restore();

    drawToothedRack(ctx);
    drawCarriage(ctx);
  }

  global.GearCatcher = {
    reset: reset,
    update: update,
    render: render
  };
})(window);
