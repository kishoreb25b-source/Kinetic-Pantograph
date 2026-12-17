(function (global) {
  "use strict";

  const MAX_OVERHEATS = 1;

  const gl1State = {
    inputAngle: 0,
    idlerAngle: 0,
    outputAngle: 0,
    inputSpeed: 0,
    charge: 0,
    heat: 0,
    overheated: false,
    overheatCount: 0,
    score: 0
  };

  function reset() {
    gl1State.inputAngle = 0;
    gl1State.idlerAngle = 0;
    gl1State.outputAngle = 0;
    gl1State.inputSpeed = 0;
    gl1State.charge = 0;
    gl1State.heat = 0;
    gl1State.overheated = false;
    gl1State.overheatCount = 0;
    gl1State.score = 0;
  }

  function update(dt, input) {
    if (gl1State.charge >= 100) {
      return "won";
    }

    const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
    const targetSpeed = dir * 3.6;
    gl1State.inputSpeed += (targetSpeed - gl1State.inputSpeed) * Math.min(1, dt * 6);
    if (dir === 0 && Math.abs(gl1State.inputSpeed) < 0.05) {
      gl1State.inputSpeed = 0;
    }

    gl1State.inputAngle = (gl1State.inputAngle + gl1State.inputSpeed * dt) % (Math.PI * 2);
    gl1State.idlerAngle = -gl1State.inputAngle * (12 / 16);
    gl1State.outputAngle = gl1State.inputAngle * (12 / 10);

    const absSpeed = Math.abs(gl1State.inputSpeed);

    if (gl1State.overheated) {
      gl1State.heat = Math.max(0, gl1State.heat - 26 * dt);
      if (gl1State.heat <= 35) {
        gl1State.overheated = false;
      }
      return "playing";
    }

    if (absSpeed > 0.4) {
      gl1State.charge = Math.min(100, gl1State.charge + absSpeed * 4.5 * dt);
      gl1State.heat = Math.min(100, gl1State.heat + (absSpeed > 2.4 ? 34 : 14) * dt);
      if (gl1State.heat >= 100) {
        gl1State.overheated = true;
        gl1State.overheatCount += 1;
        if (global.Sound) global.Sound.play("overheat");
        if (gl1State.overheatCount >= MAX_OVERHEATS) {
          return "lost";
        }
      }
    } else {
      gl1State.charge = Math.max(0, gl1State.charge - 4 * dt);
      gl1State.heat = Math.max(0, gl1State.heat - 24 * dt);
    }

    gl1State.score = Math.round(gl1State.charge * 10);

    if (gl1State.charge >= 100) {
      gl1State.charge = 100;
      gl1State.score = 1000 + Math.round((100 - gl1State.heat) * 5);
      return "won";
    }

    return "playing";
  }

  function drawSpurGear(ctx, cx, cy, outerR, innerR, teeth, angle, strokeColor) {
    const step = (Math.PI * 2) / teeth;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = "rgba(38, 54, 74, 0.95)";
    ctx.strokeStyle = strokeColor || "#9ec5eb";
    ctx.lineWidth = 2;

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

  function drawMeter(ctx, x, y, w, h, value, label, fillColor) {
    ctx.save();
    ctx.fillStyle = "#0d1218";
    ctx.strokeStyle = "#3a495c";
    ctx.lineWidth = 1.5;
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);

    ctx.fillStyle = fillColor;
    ctx.fillRect(x + 2, y + 2, ((w - 4) * Math.min(100, Math.max(0, value))) / 100, h - 4);

    ctx.fillStyle = "#e6edf5";
    ctx.font = "700 11px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label + ": " + Math.round(value) + "%", x, y - 6);
    ctx.restore();
  }

  function render(ctx, width) {
    // Machine frame
    ctx.save();
    ctx.fillStyle = "rgba(22, 30, 40, 0.85)";
    ctx.strokeStyle = "#4b617a";
    ctx.lineWidth = 2;
    ctx.fillRect(220, 170, 520, 190);
    ctx.strokeRect(220, 170, 520, 190);

    // Input and output shafts
    ctx.strokeStyle = "#7f93a8";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(180, 265);
    ctx.lineTo(310, 265);
    ctx.moveTo(640, 265);
    ctx.lineTo(780, 265);
    ctx.stroke();
    ctx.restore();

    // Three meshed spur gears (12t -> 16t -> 10t)
    drawSpurGear(ctx, 310, 265, 38, 30, 12, gl1State.inputAngle, "#7ea8d4");
    drawSpurGear(ctx, 475, 265, 50, 41, 16, gl1State.idlerAngle, "#9ec5eb");
    drawSpurGear(
      ctx,
      640,
      265,
      32,
      25,
      10,
      gl1State.outputAngle,
      gl1State.overheated ? "#e05a5a" : "#4cd98c"
    );

    // Output indicator needle
    ctx.save();
    ctx.strokeStyle = "#f0b35e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 265);
    ctx.lineTo(
      640 + Math.cos(gl1State.outputAngle) * 20,
      265 + Math.sin(gl1State.outputAngle) * 20
    );
    ctx.stroke();
    ctx.restore();

    // Meters
    drawMeter(ctx, 220, 415, 240, 18, gl1State.charge, "TRANSMISSION CHARGE", "#4cd98c");
    drawMeter(
      ctx,
      500,
      415,
      240,
      18,
      gl1State.heat,
      gl1State.overheated ? "OVERHEATED (COOLING)" : "GEAR HEAT",
      gl1State.overheated ? "#e05a5a" : "#f0b35e"
    );

    // Header
    ctx.save();
    ctx.fillStyle = "#7f93a8";
    ctx.font = "600 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      "LEVEL 1  //  GEAR POWER PUZZLE (OVERHEATS: " + gl1State.overheatCount + "/" + MAX_OVERHEATS + ")",
      width / 2,
      112
    );
    ctx.restore();
  }

  function getScore() {
    return gl1State.score;
  }

  global.GearLevel1 = {
    reset: reset,
    update: update,
    render: render,
    getScore: getScore
  };
})(window);
