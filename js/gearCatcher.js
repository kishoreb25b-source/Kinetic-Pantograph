(function (global) {
  "use strict";

  const RACK_Y = 330;
  const RACK_MIN_X = 140;
  const RACK_MAX_X = 820;
  const PINION_RADIUS = 24;
  const CARRIAGE_SPEED = 260;
  const CLAW_GRASP_Y = 392;
  const BALL_RADIUS = 11;
  const BALL_FALL_SPEED = 95;
  const SPAWN_INTERVAL = 2.4;
  const MAX_ACTIVE_BALLS = 3;
  const POINTS_PER_DELIVERY = 100;
  const DELIVERY_TARGET = 5;
  const MAX_MISSED = 5;
  const CONTAINER = { x: 760, y: 446, width: 88, height: 46 };

  const gcState = {
    carriageX: 480,
    pinionAngle: 0,
    spur1Angle: 0,
    spur2Angle: 0,
    bevelAngle: 0,
    wormWheelAngle: 0,
    precisionMode: false,
    clawOpen: true,
    clawProgress: 1,
    balls: [],
    carriedBall: null,
    spawnTimer: 1.0,
    score: 0,
    delivered: 0,
    missed: 0,
    deliveryFlashTimer: 0,
    status: "playing"
  };

  function reset() {
    gcState.carriageX = 480;
    gcState.pinionAngle = 0;
    gcState.spur1Angle = 0;
    gcState.spur2Angle = 0;
    gcState.bevelAngle = 0;
    gcState.wormWheelAngle = 0;
    gcState.precisionMode = false;
    gcState.clawOpen = true;
    gcState.clawProgress = 1;
    gcState.balls = [];
    gcState.carriedBall = null;
    gcState.spawnTimer = 1.0;
    gcState.score = 0;
    gcState.delivered = 0;
    gcState.missed = 0;
    gcState.deliveryFlashTimer = 0;
    gcState.status = "playing";
  }

  function toggleClaw() {
    gcState.clawOpen = !gcState.clawOpen;
  }

  function update(dt, input) {
    if (gcState.status !== "playing") {
      return gcState.status;
    }

    if (gcState.deliveryFlashTimer > 0) {
      gcState.deliveryFlashTimer = Math.max(0, gcState.deliveryFlashTimer - dt);
    }

    gcState.precisionMode = Boolean(input && input.precision);
    const speedScale = gcState.precisionMode ? 0.35 : 1;
    const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
    if (dir !== 0) {
      const nextX = gcState.carriageX + dir * CARRIAGE_SPEED * speedScale * dt;
      gcState.carriageX = Math.min(RACK_MAX_X, Math.max(RACK_MIN_X, nextX));
      gcState.pinionAngle = (gcState.carriageX - 480) / PINION_RADIUS;
      gcState.spur1Angle = gcState.pinionAngle;
      gcState.spur2Angle = -gcState.spur1Angle * (10 / 16);
      gcState.bevelAngle = gcState.spur1Angle;
      gcState.wormWheelAngle = gcState.spur1Angle * 0.25;
    }

    const target = gcState.clawOpen ? 1 : 0;
    if (gcState.clawProgress < target) {
      gcState.clawProgress = Math.min(target, gcState.clawProgress + dt * 7);
    } else if (gcState.clawProgress > target) {
      gcState.clawProgress = Math.max(target, gcState.clawProgress - dt * 7);
    }

    // Spawn falling balls
    gcState.spawnTimer -= dt;
    if (gcState.spawnTimer <= 0) {
      gcState.spawnTimer = SPAWN_INTERVAL;
      if (gcState.balls.length < MAX_ACTIVE_BALLS) {
        const spawnX = 170 + Math.random() * 500;
        gcState.balls.push({
          x: spawnX,
          y: 86,
          radius: BALL_RADIUS,
          state: "falling",
          scored: false
        });
      }
    }

    // Release carried ball when claw opens
    if (gcState.carriedBall && gcState.clawOpen && gcState.clawProgress >= 0.65) {
      gcState.carriedBall.state = "falling";
      gcState.carriedBall = null;
    }

    // Update balls
    for (let i = gcState.balls.length - 1; i >= 0; i--) {
      const ball = gcState.balls[i];
      if (ball.state === "carried") {
        ball.x = gcState.carriageX;
        ball.y = CLAW_GRASP_Y;
        continue;
      }

      ball.y += BALL_FALL_SPEED * dt;

      // Catch check: claw must be closed and empty
      if (!gcState.clawOpen && gcState.clawProgress <= 0.35 && !gcState.carriedBall) {
        const dx = ball.x - gcState.carriageX;
        const dy = ball.y - CLAW_GRASP_Y;
        const catchR = ball.radius + 14;
        if (dx * dx + dy * dy <= catchR * catchR) {
          ball.state = "carried";
          gcState.carriedBall = ball;
          continue;
        }
      }

      // Container delivery check
      const halfW = CONTAINER.width / 2 - 6;
      if (
        !ball.scored &&
        ball.x >= CONTAINER.x - halfW &&
        ball.x <= CONTAINER.x + halfW &&
        ball.y >= CONTAINER.y - 6 &&
        ball.y <= CONTAINER.y + 24
      ) {
        ball.scored = true;
        gcState.delivered += 1;
        gcState.score += POINTS_PER_DELIVERY;
        gcState.deliveryFlashTimer = 0.45;
        if (global.Sound) global.Sound.play("deliver");
        gcState.balls.splice(i, 1);
        continue;
      }

      // Missed ball check
      if (ball.y > 505) {
        gcState.missed += 1;
        gcState.balls.splice(i, 1);
      }
    }

    if (gcState.delivered >= DELIVERY_TARGET) {
      gcState.status = "won";
      gcState.balls = [];
      gcState.carriedBall = null;
      return "won";
    }

    if (gcState.missed >= MAX_MISSED) {
      gcState.status = "lost";
      gcState.balls = [];
      gcState.carriedBall = null;
      return "lost";
    }

    return "playing";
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

  function drawSpurGear(ctx, cx, cy, outerR, innerR, teeth, angle, strokeColor) {
    const step = (Math.PI * 2) / teeth;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);
    ctx.fillStyle = "rgba(38, 54, 74, 0.95)";
    ctx.strokeStyle = strokeColor || "#9ec5eb";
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
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#e6edf5";
    ctx.fill();
    ctx.restore();
  }

  function drawGearTrain(ctx) {
    // 1. Spur Gear Pair (left)
    drawSpurGear(ctx, 210, 185, 22, 16, 10, gcState.spur1Angle, "#7ea8d4");
    drawSpurGear(ctx, 260, 185, 32, 25, 16, gcState.spur2Angle, "#9ec5eb");

    // 2. Bevel Gear Pair (center - 90-degree transfer)
    ctx.save();
    ctx.strokeStyle = "#5d7a99";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(430, 185);
    ctx.lineTo(480, 185);
    ctx.lineTo(480, 232);
    ctx.stroke();

    // Horizontal bevel cone + vertical bevel cone
    ctx.fillStyle = "#2b3b4e";
    ctx.strokeStyle = "#9ec5eb";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(454, 170);
    ctx.lineTo(474, 178);
    ctx.lineTo(474, 192);
    ctx.lineTo(454, 200);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(465, 205);
    ctx.lineTo(495, 205);
    ctx.lineTo(487, 190);
    ctx.lineTo(473, 190);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Output indicator
    const indX = 480 + Math.cos(gcState.bevelAngle) * 12;
    const indY = 232 + Math.sin(gcState.bevelAngle) * 12;
    ctx.strokeStyle = "#f0b35e";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(480, 232);
    ctx.lineTo(indX, indY);
    ctx.stroke();
    ctx.restore();

    // 3. Worm Gear System (right - slow precision)
    ctx.save();
    ctx.fillStyle = "#273342";
    ctx.strokeStyle = gcState.precisionMode ? "#4cd98c" : "#7ea8d4";
    ctx.lineWidth = 1.5;
    ctx.fillRect(675, 146, 54, 14);
    ctx.strokeRect(675, 146, 54, 14);
    for (let x = 681; x < 726; x += 9) {
      ctx.beginPath();
      ctx.moveTo(x, 146);
      ctx.lineTo(x + 4, 160);
      ctx.stroke();
    }
    ctx.restore();
    drawSpurGear(
      ctx,
      702,
      192,
      26,
      20,
      14,
      gcState.wormWheelAngle,
      gcState.precisionMode ? "#4cd98c" : "#f0b35e"
    );

    // Labels
    ctx.save();
    ctx.fillStyle = "#7f93a8";
    ctx.font = "600 10px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("SPUR GEARS", 235, 236);
    ctx.fillText("BEVEL (90°)", 480, 254);
    ctx.fillText(gcState.precisionMode ? "WORM (PRECISION)" : "WORM GEAR", 702, 236);
    ctx.restore();
  }

  function drawClaw(ctx) {
    const cx = gcState.carriageX;
    const shaftTopY = RACK_Y + 14;
    const hubY = shaftTopY + 26;
    const spread = 8 + gcState.clawProgress * 18;

    ctx.save();
    // Vertical linkage shaft
    ctx.strokeStyle = "#5d7a99";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(cx, shaftTopY);
    ctx.lineTo(cx, hubY);
    ctx.stroke();

    // Left & right claw fingers
    ctx.strokeStyle = "#9ec5eb";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    ctx.beginPath();
    ctx.moveTo(cx, hubY);
    ctx.lineTo(cx - spread, hubY + 22);
    ctx.lineTo(cx - spread * 0.45, hubY + 40);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx, hubY);
    ctx.lineTo(cx + spread, hubY + 22);
    ctx.lineTo(cx + spread * 0.45, hubY + 40);
    ctx.stroke();

    // Claw pivot hub
    ctx.fillStyle = "#e6edf5";
    ctx.beginPath();
    ctx.arc(cx, hubY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Status indicator
    ctx.fillStyle = gcState.clawOpen ? "#4cd98c" : "#f0b35e";
    ctx.font = "700 10px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(gcState.clawOpen ? "CLAW: OPEN" : "CLAW: CLOSED", cx, hubY + 56);
    ctx.restore();
  }

  function drawContainer(ctx) {
    const left = CONTAINER.x - CONTAINER.width / 2;
    const top = CONTAINER.y;
    const isFlashing = gcState.deliveryFlashTimer > 0;
    ctx.save();
    ctx.fillStyle = isFlashing ? "rgba(42, 92, 66, 0.92)" : "rgba(24, 38, 52, 0.9)";
    ctx.strokeStyle = isFlashing ? "#7ef0b2" : "#4cd98c";
    ctx.lineWidth = isFlashing ? 3 : 2;
    ctx.beginPath();
    ctx.moveTo(left, top);
    ctx.lineTo(left + 8, top + CONTAINER.height);
    ctx.lineTo(left + CONTAINER.width - 8, top + CONTAINER.height);
    ctx.lineTo(left + CONTAINER.width, top);
    ctx.stroke();
    ctx.fill();

    ctx.fillStyle = "#7ef0b2";
    ctx.font = "700 10px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(isFlashing ? "+100" : "DROP BIN", CONTAINER.x, top + CONTAINER.height / 2 + 4);
    ctx.restore();
  }

  function drawBalls(ctx) {
    for (let i = 0; i < gcState.balls.length; i++) {
      const b = gcState.balls[i];
      ctx.save();
      const grad = ctx.createRadialGradient(
        b.x - b.radius * 0.35,
        b.y - b.radius * 0.35,
        1,
        b.x,
        b.y,
        b.radius
      );
      if (b.state === "carried") {
        grad.addColorStop(0, "#ffe4b5");
        grad.addColorStop(1, "#d98a2b");
      } else {
        grad.addColorStop(0, "#d8ecff");
        grad.addColorStop(1, "#4b7aa8");
      }
      ctx.fillStyle = grad;
      ctx.strokeStyle = "#e6edf5";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawStatsHud(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(15, 20, 27, 0.85)";
    ctx.strokeStyle = "#2e3a48";
    ctx.lineWidth = 1;
    ctx.fillRect(92, 92, 345, 24);
    ctx.strokeRect(92, 92, 345, 24);

    ctx.fillStyle = "#e6edf5";
    ctx.font = "700 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("SCORE: " + gcState.score, 102, 108);
    ctx.fillStyle = "#7ef0b2";
    ctx.fillText("DELIVERED: " + gcState.delivered + "/" + DELIVERY_TARGET, 198, 108);
    ctx.fillStyle = "#e05a5a";
    ctx.fillText("MISSED: " + gcState.missed + "/" + MAX_MISSED, 336, 108);
    ctx.restore();
  }

  function render(ctx, width) {
    ctx.save();
    ctx.fillStyle = "#7f93a8";
    ctx.font = "600 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText("GEAR CATCHER  //  BALL COLLECTION", width - 100, 108);
    ctx.restore();

    drawStatsHud(ctx);
    drawGearTrain(ctx);
    drawToothedRack(ctx);
    drawContainer(ctx);
    drawCarriage(ctx);
    drawClaw(ctx);
    drawBalls(ctx);
  }

  function getStats() {
    return {
      score: gcState.score,
      delivered: gcState.delivered,
      missed: gcState.missed,
      status: gcState.status
    };
  }

  global.GearCatcher = {
    reset: reset,
    toggleClaw: toggleClaw,
    getStats: getStats,
    update: update,
    render: render
  };
})(window);
