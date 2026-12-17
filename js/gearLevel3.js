(function (global) {
  "use strict";

  const BIN_TARGET = 3;
  const MAX_MISSED = 5;
  const LEFT_BIN = { x: 300, y: 446, width: 96, height: 44 };
  const RIGHT_BIN = { x: 660, y: 446, width: 96, height: 44 };

  const gl3State = {
    inputAngle: 0,
    inputSpeed: 0,
    diverterTarget: -1,
    diverterPos: -1,
    balls: [],
    spawnTimer: 1.0,
    leftCount: 0,
    rightCount: 0,
    missed: 0,
    score: 0,
    elapsed: 0,
    status: "playing"
  };

  function reset() {
    gl3State.inputAngle = 0;
    gl3State.inputSpeed = 0;
    gl3State.diverterTarget = -1;
    gl3State.diverterPos = -1;
    gl3State.balls = [];
    gl3State.spawnTimer = 1.0;
    gl3State.leftCount = 0;
    gl3State.rightCount = 0;
    gl3State.missed = 0;
    gl3State.score = 0;
    gl3State.elapsed = 0;
    gl3State.status = "playing";
  }

  function setDiverter(dir) {
    gl3State.diverterTarget = dir < 0 ? -1 : 1;
  }

  function update(dt, input) {
    if (gl3State.status !== "playing") {
      return gl3State.status;
    }

    gl3State.elapsed += dt;
    LEFT_BIN.x = 300 + Math.sin(gl3State.elapsed * 1.1) * 28;
    RIGHT_BIN.x = 660 - Math.sin(gl3State.elapsed * 1.1) * 28;

    const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
    const targetSpeed = dir * 3.2;
    gl3State.inputSpeed += (targetSpeed - gl3State.inputSpeed) * Math.min(1, dt * 6);
    if (dir === 0 && Math.abs(gl3State.inputSpeed) < 0.05) {
      gl3State.inputSpeed = 0;
    }
    gl3State.inputAngle = (gl3State.inputAngle + gl3State.inputSpeed * dt) % (Math.PI * 2);

    // Smooth diverter animation
    gl3State.diverterPos += (gl3State.diverterTarget - gl3State.diverterPos) * Math.min(1, dt * 10);

    // Spawn balls from upper chute
    gl3State.spawnTimer -= dt;
    if (gl3State.spawnTimer <= 0) {
      gl3State.spawnTimer = 1.6;
      if (gl3State.balls.length < 4) {
        gl3State.balls.push({
          x: 480,
          y: 120,
          vx: 0,
          vy: 130,
          routed: false,
          scored: false
        });
      }
    }

    for (let i = gl3State.balls.length - 1; i >= 0; i--) {
      const b = gl3State.balls[i];
      b.x += b.vx * dt;
      b.y += b.vy * dt;

      // Route at diverter
      if (!b.routed && b.y >= 285) {
        b.routed = true;
        b.vx = gl3State.diverterPos < 0 ? -142 : 142;
      }

      // Check LEFT BIN
      if (
        !b.scored &&
        Math.abs(b.x - LEFT_BIN.x) <= LEFT_BIN.width / 2 - 6 &&
        b.y >= LEFT_BIN.y - 6 &&
        b.y <= LEFT_BIN.y + 24
      ) {
        b.scored = true;
        if (gl3State.leftCount < BIN_TARGET) {
          gl3State.leftCount += 1;
          gl3State.score += 150;
          if (global.Sound) global.Sound.play("deliver");
        } else {
          gl3State.missed += 1;
        }
        gl3State.balls.splice(i, 1);
        continue;
      }

      // Check RIGHT BIN
      if (
        !b.scored &&
        Math.abs(b.x - RIGHT_BIN.x) <= RIGHT_BIN.width / 2 - 6 &&
        b.y >= RIGHT_BIN.y - 6 &&
        b.y <= RIGHT_BIN.y + 24
      ) {
        b.scored = true;
        if (gl3State.rightCount < BIN_TARGET) {
          gl3State.rightCount += 1;
          gl3State.score += 150;
          if (global.Sound) global.Sound.play("deliver");
        } else {
          gl3State.missed += 1;
        }
        gl3State.balls.splice(i, 1);
        continue;
      }

      if (b.y > 505) {
        gl3State.missed += 1;
        gl3State.balls.splice(i, 1);
      }
    }

    if (gl3State.leftCount >= BIN_TARGET && gl3State.rightCount >= BIN_TARGET) {
      gl3State.status = "won";
      gl3State.balls = [];
      return "won";
    }

    if (gl3State.missed >= MAX_MISSED) {
      gl3State.status = "lost";
      gl3State.balls = [];
      return "lost";
    }

    return "playing";
  }

  function render(ctx, width) {
    // Upper entry chute
    ctx.save();
    ctx.strokeStyle = "#5d7a99";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(460, 90);
    ctx.lineTo(460, 155);
    ctx.moveTo(500, 90);
    ctx.lineTo(500, 155);
    ctx.stroke();

    // Left and right delivery chutes
    ctx.strokeStyle = "#3a4c61";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(460, 290);
    ctx.lineTo(300, 446);
    ctx.moveTo(500, 290);
    ctx.lineTo(660, 446);
    ctx.stroke();

    // Bevel gear pair on perpendicular shafts
    ctx.strokeStyle = "#7f93a8";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(390, 210);
    ctx.lineTo(480, 210);
    ctx.lineTo(480, 285);
    ctx.stroke();

    // Horizontal & vertical bevel cones
    ctx.fillStyle = "#2b3b4e";
    ctx.strokeStyle = "#9ec5eb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(445, 192);
    ctx.lineTo(472, 202);
    ctx.lineTo(472, 218);
    ctx.lineTo(445, 228);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(462, 236);
    ctx.lineTo(498, 236);
    ctx.lineTo(488, 216);
    ctx.lineTo(472, 216);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Input rotation indicator
    ctx.strokeStyle = "#f0b35e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(390, 210);
    ctx.lineTo(
      390 + Math.cos(gl3State.inputAngle) * 16,
      210 + Math.sin(gl3State.inputAngle) * 16
    );
    ctx.stroke();

    // Diverter arm
    const divAngle = gl3State.diverterPos * 0.55;
    ctx.translate(480, 285);
    ctx.rotate(divAngle);
    ctx.fillStyle = "#f0b35e";
    ctx.fillRect(-6, -4, 12, 34);
    ctx.restore();

    // Bins
    const bins = [
      { bin: LEFT_BIN, label: "LEFT BIN: " + gl3State.leftCount + "/" + BIN_TARGET },
      { bin: RIGHT_BIN, label: "RIGHT BIN: " + gl3State.rightCount + "/" + BIN_TARGET }
    ];
    for (let i = 0; i < bins.length; i++) {
      const item = bins[i];
      const left = item.bin.x - item.bin.width / 2;
      ctx.save();
      ctx.fillStyle = "rgba(24, 38, 52, 0.9)";
      ctx.strokeStyle = "#4cd98c";
      ctx.lineWidth = 2;
      ctx.fillRect(left, item.bin.y, item.bin.width, item.bin.height);
      ctx.strokeRect(left, item.bin.y, item.bin.width, item.bin.height);
      ctx.fillStyle = "#7ef0b2";
      ctx.font = "700 10px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(item.label, item.bin.x, item.bin.y + 26);
      ctx.restore();
    }

    // Balls
    for (let i = 0; i < gl3State.balls.length; i++) {
      const b = gl3State.balls[i];
      ctx.save();
      ctx.fillStyle = "#7ea8d4";
      ctx.strokeStyle = "#e6edf5";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // HUD
    ctx.save();
    ctx.fillStyle = "rgba(15, 20, 27, 0.85)";
    ctx.strokeStyle = "#2e3a48";
    ctx.fillRect(92, 92, 340, 24);
    ctx.strokeRect(92, 92, 340, 24);
    ctx.font = "700 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#e6edf5";
    ctx.fillText("SCORE: " + gl3State.score, 102, 108);
    ctx.fillStyle = "#e05a5a";
    ctx.fillText("MISSED: " + gl3State.missed + "/" + MAX_MISSED, 210, 108);
    ctx.fillStyle = "#7f93a8";
    ctx.textAlign = "right";
    ctx.fillText("LEVEL 3  //  DIRECTION CONTROLLER (Q / E)", width - 100, 108);
    ctx.restore();
  }

  function getStats() {
    return {
      score: gl3State.score,
      leftCount: gl3State.leftCount,
      rightCount: gl3State.rightCount,
      missed: gl3State.missed,
      status: gl3State.status
    };
  }

  global.GearLevel3 = {
    reset: reset,
    setDiverter: setDiverter,
    update: update,
    render: render,
    getStats: getStats
  };
})(window);
