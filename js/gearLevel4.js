(function (global) {
  "use strict";

  const CARRIAGE_MIN_X = 240;
  const CARRIAGE_MAX_X = 720;
  const DELIVERY_TARGET = 5;
  const MAX_FAILED = 5;
  const CHUTE_POSITIONS = [320, 480, 640];
  const CHUTE_WIDTH = 58;
  const CHUTE_Y = 446;

  const gl4State = {
    carriageX: 480,
    wormAngle: 0,
    wheelAngle: 0,
    chuteIndex: 0,
    fallingObj: null,
    delivered: 0,
    failed: 0,
    score: 0,
    flashTimer: 0,
    elapsed: 0,
    status: "playing"
  };

  function reset() {
    gl4State.carriageX = 480;
    gl4State.wormAngle = 0;
    gl4State.wheelAngle = 0;
    gl4State.chuteIndex = 0;
    gl4State.fallingObj = null;
    gl4State.delivered = 0;
    gl4State.failed = 0;
    gl4State.score = 0;
    gl4State.flashTimer = 0;
    gl4State.elapsed = 0;
    gl4State.status = "playing";
  }

  function releaseObject() {
    if (gl4State.status !== "playing" || gl4State.fallingObj) {
      return;
    }
    gl4State.fallingObj = {
      x: gl4State.carriageX,
      y: 282,
      vy: 40,
      radius: 10
    };
  }

  function getActiveChuteX() {
    const base = CHUTE_POSITIONS[gl4State.chuteIndex % CHUTE_POSITIONS.length];
    if (gl4State.delivered >= 2) {
      return base + Math.sin(gl4State.elapsed * 1.4) * 28;
    }
    return base;
  }

  function update(dt, input) {
    if (gl4State.status !== "playing") {
      return gl4State.status;
    }

    gl4State.elapsed += dt;

    if (gl4State.flashTimer > 0) {
      gl4State.flashTimer = Math.max(0, gl4State.flashTimer - dt);
    }

    const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
    const fineDir = (input.fineRight ? 1 : 0) - (input.fineLeft ? 1 : 0);
    const moveVel = dir * 120 + fineDir * 42;

    if (moveVel !== 0) {
      gl4State.carriageX = Math.min(
        CARRIAGE_MAX_X,
        Math.max(CARRIAGE_MIN_X, gl4State.carriageX + moveVel * dt)
      );
      gl4State.wormAngle = (gl4State.carriageX - 480) * 0.08;
      gl4State.wheelAngle = gl4State.wormAngle * 0.25;
    }

    if (gl4State.fallingObj) {
      const obj = gl4State.fallingObj;
      obj.vy += 320 * dt;
      obj.y += obj.vy * dt;

      const chuteX = getActiveChuteX();
      if (obj.y >= CHUTE_Y - 6 && obj.y <= CHUTE_Y + 26) {
        if (Math.abs(obj.x - chuteX) <= CHUTE_WIDTH / 2 - 4) {
          gl4State.delivered += 1;
          gl4State.score += 150;
          gl4State.flashTimer = 0.4;
          if (global.Sound) global.Sound.play("deliver");
          gl4State.chuteIndex = (gl4State.chuteIndex + 1) % CHUTE_POSITIONS.length;
          gl4State.fallingObj = null;
        }
      } else if (obj.y > 505) {
        gl4State.failed += 1;
        gl4State.fallingObj = null;
      }
    }

    if (gl4State.delivered >= DELIVERY_TARGET) {
      gl4State.status = "won";
      return "won";
    }

    if (gl4State.failed >= MAX_FAILED) {
      gl4State.status = "lost";
      return "lost";
    }

    return "playing";
  }

  function drawWormWheel(ctx, cx, cy, angle) {
    const teeth = 14;
    const outerR = 26;
    const innerR = 20;
    const step = (Math.PI * 2) / teeth;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = "rgba(38, 54, 74, 0.95)";
    ctx.strokeStyle = "#f0b35e";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.75;
      if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
      ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
      ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
      ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#e6edf5";
    ctx.fill();
    ctx.restore();
  }

  function render(ctx, width) {
    // Worm screw + wheel
    ctx.save();
    ctx.fillStyle = "#273342";
    ctx.strokeStyle = "#7ea8d4";
    ctx.lineWidth = 1.5;
    ctx.fillRect(430, 142, 100, 16);
    ctx.strokeRect(430, 142, 100, 16);
    for (let x = 438; x < 524; x += 10) {
      ctx.beginPath();
      ctx.moveTo(x, 142);
      ctx.lineTo(x + 5, 158);
      ctx.stroke();
    }
    ctx.restore();

    drawWormWheel(ctx, 480, 190, gl4State.wheelAngle);

    // Measuring scale & rail
    ctx.save();
    ctx.strokeStyle = "#3a4c61";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(CARRIAGE_MIN_X - 20, 260);
    ctx.lineTo(CARRIAGE_MAX_X + 20, 260);
    ctx.stroke();
    for (let x = CARRIAGE_MIN_X; x <= CARRIAGE_MAX_X; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 254);
      ctx.lineTo(x, 266);
      ctx.stroke();
    }

    // Precision carriage
    ctx.fillStyle = "#1e2733";
    ctx.strokeStyle = "#7ea8d4";
    ctx.lineWidth = 2;
    ctx.fillRect(gl4State.carriageX - 28, 248, 56, 24);
    ctx.strokeRect(gl4State.carriageX - 28, 248, 56, 24);
    ctx.restore();

    // Waiting object on carriage
    if (!gl4State.fallingObj && gl4State.status === "playing") {
      ctx.save();
      ctx.fillStyle = "#f0b35e";
      ctx.strokeStyle = "#e6edf5";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(gl4State.carriageX, 282, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Falling object
    if (gl4State.fallingObj) {
      const o = gl4State.fallingObj;
      ctx.save();
      ctx.fillStyle = "#f0b35e";
      ctx.strokeStyle = "#e6edf5";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(o.x, o.y, o.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Target chute
    const chuteX = getActiveChuteX();
    const chuteLeft = chuteX - CHUTE_WIDTH / 2;
    ctx.save();
    ctx.fillStyle = gl4State.flashTimer > 0 ? "rgba(42, 92, 66, 0.9)" : "rgba(24, 38, 52, 0.9)";
    ctx.strokeStyle = "#4cd98c";
    ctx.lineWidth = 2;
    ctx.fillRect(chuteLeft, CHUTE_Y, CHUTE_WIDTH, 44);
    ctx.strokeRect(chuteLeft, CHUTE_Y, CHUTE_WIDTH, 44);
    ctx.fillStyle = "#7ef0b2";
    ctx.font = "700 10px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CHUTE", chuteX, CHUTE_Y + 26);
    ctx.restore();

    // HUD
    ctx.save();
    ctx.fillStyle = "rgba(15, 20, 27, 0.85)";
    ctx.strokeStyle = "#2e3a48";
    ctx.fillRect(92, 92, 360, 24);
    ctx.strokeRect(92, 92, 360, 24);
    ctx.font = "700 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#e6edf5";
    ctx.fillText("SCORE: " + gl4State.score, 102, 108);
    ctx.fillStyle = "#7ef0b2";
    ctx.fillText("DELIVERED: " + gl4State.delivered + "/" + DELIVERY_TARGET, 198, 108);
    ctx.fillStyle = "#e05a5a";
    ctx.fillText("FAILED: " + gl4State.failed + "/" + MAX_FAILED, 336, 108);
    ctx.fillStyle = "#7f93a8";
    ctx.textAlign = "right";
    ctx.fillText("LEVEL 4  //  PRECISION FACTORY (SPACE)", width - 100, 108);
    ctx.restore();
  }

  function getStats() {
    return {
      score: gl4State.score,
      delivered: gl4State.delivered,
      failed: gl4State.failed,
      status: gl4State.status
    };
  }

  global.GearLevel4 = {
    reset: reset,
    releaseObject: releaseObject,
    update: update,
    render: render,
    getStats: getStats
  };
})(window);
