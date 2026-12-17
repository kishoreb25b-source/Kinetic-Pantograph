(function (global) {
  "use strict";

  const LIFT_X = 480;
  const LIFT_MIN_Y = 175;
  const LIFT_MAX_Y = 385;
  const LIFT_SPEED = 200;
  const PINION_X = 360;
  const PINION_Y = 290;
  const PINION_RADIUS = 34;
  const DELIVERY_TARGET = 5;
  const MAX_MISSED = 5;
  const DROP_BIN = { x: 480, y: 446, width: 108, height: 44 };

  const gl2State = {
    liftX: 480,
    liftY: 260,
    pinionAngle: 0,
    clawOpen: true,
    clawProgress: 1,
    balls: [],
    carriedBall: null,
    spawnTimer: 1.0,
    score: 0,
    delivered: 0,
    missed: 0,
    elapsed: 0,
    status: "playing"
  };

  function reset() {
    gl2State.liftX = 480;
    gl2State.liftY = 260;
    gl2State.pinionAngle = 0;
    gl2State.clawOpen = true;
    gl2State.clawProgress = 1;
    gl2State.balls = [];
    gl2State.carriedBall = null;
    gl2State.spawnTimer = 1.0;
    gl2State.score = 0;
    gl2State.delivered = 0;
    gl2State.missed = 0;
    gl2State.elapsed = 0;
    gl2State.status = "playing";
  }

  function toggleClaw() {
    gl2State.clawOpen = !gl2State.clawOpen;
  }

  function update(dt, input) {
    if (gl2State.status !== "playing") {
      return gl2State.status;
    }

    gl2State.elapsed += dt;
    gl2State.liftX = 480 + Math.sin(gl2State.elapsed * 0.45) * 40;
    DROP_BIN.x = 480 + Math.sin(gl2State.elapsed * 0.65) * 60;

    const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
    if (dir !== 0) {
      gl2State.liftY = Math.min(
        LIFT_MAX_Y,
        Math.max(LIFT_MIN_Y, gl2State.liftY + dir * LIFT_SPEED * dt)
      );
      gl2State.pinionAngle = (gl2State.liftY - 260) / PINION_RADIUS;
    }

    const target = gl2State.clawOpen ? 1 : 0;
    if (gl2State.clawProgress < target) {
      gl2State.clawProgress = Math.min(target, gl2State.clawProgress + dt * 7);
    } else if (gl2State.clawProgress > target) {
      gl2State.clawProgress = Math.max(target, gl2State.clawProgress - dt * 7);
    }

    // Spawn falling balls above the lift
    gl2State.spawnTimer -= dt;
    if (gl2State.spawnTimer <= 0) {
      gl2State.spawnTimer = 2.4;
      if (gl2State.balls.length < 3) {
        const isBonus = Math.random() < 0.35;
        gl2State.balls.push({
          x: gl2State.liftX + (Math.random() * 18 - 9),
          y: 92,
          radius: 11,
          points: isBonus ? 200 : 100,
          isBonus: isBonus,
          state: "falling",
          wasCaught: false,
          scored: false
        });
      }
    }

    // Release carried ball when claw opens
    if (gl2State.carriedBall && gl2State.clawOpen && gl2State.clawProgress >= 0.65) {
      gl2State.carriedBall.state = "falling";
      gl2State.carriedBall = null;
    }

    const clawY = gl2State.liftY + 34;

    for (let i = gl2State.balls.length - 1; i >= 0; i--) {
      const ball = gl2State.balls[i];
      if (ball.state === "carried") {
        ball.x = gl2State.liftX;
        ball.y = clawY;
        continue;
      }

      ball.y += 75 * dt;

      if (!gl2State.clawOpen && gl2State.clawProgress <= 0.35 && !gl2State.carriedBall) {
        const dx = ball.x - gl2State.liftX;
        const dy = ball.y - clawY;
        if (dx * dx + dy * dy <= 28 * 28) {
          ball.state = "carried";
          ball.wasCaught = true;
          gl2State.carriedBall = ball;
          continue;
        }
      }

      if (
        !ball.scored &&
        ball.wasCaught &&
        Math.abs(ball.x - DROP_BIN.x) <= DROP_BIN.width / 2 - 6 &&
        ball.y >= DROP_BIN.y - 6 &&
        ball.y <= DROP_BIN.y + 24
      ) {
        ball.scored = true;
        gl2State.delivered += 1;
        gl2State.score += ball.points || 100;
        if (global.Sound) global.Sound.play("deliver");
        gl2State.balls.splice(i, 1);
        continue;
      }

      if (ball.y > 505) {
        gl2State.missed += 1;
        gl2State.balls.splice(i, 1);
      }
    }

    if (gl2State.delivered >= DELIVERY_TARGET) {
      gl2State.status = "won";
      gl2State.balls = [];
      gl2State.carriedBall = null;
      return "won";
    }

    if (gl2State.missed >= MAX_MISSED) {
      gl2State.status = "lost";
      gl2State.balls = [];
      gl2State.carriedBall = null;
      return "lost";
    }

    return "playing";
  }

  function drawPinion(ctx) {
    const teeth = 14;
    const outerR = PINION_RADIUS + 5;
    const innerR = PINION_RADIUS - 2;
    const step = (Math.PI * 2) / teeth;

    ctx.save();
    ctx.translate(gl2State.liftX - 120, PINION_Y);
    ctx.rotate(gl2State.pinionAngle);
    ctx.fillStyle = "rgba(38, 54, 74, 0.95)";
    ctx.strokeStyle = "#9ec5eb";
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

  function render(ctx, width) {
    const lx = gl2State.liftX;
    // Guide rails
    ctx.save();
    ctx.strokeStyle = "#334457";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(lx - 48, 130);
    ctx.lineTo(lx - 48, 430);
    ctx.moveTo(lx + 48, 130);
    ctx.lineTo(lx + 48, 430);
    ctx.stroke();

    // Vertical toothed rack attached to lift
    const rackX = lx - 78;
    const rackTop = gl2State.liftY - 70;
    ctx.fillStyle = "#273342";
    ctx.strokeStyle = "#5d7a99";
    ctx.lineWidth = 1.5;
    ctx.fillRect(rackX, rackTop, 14, 140);
    ctx.strokeRect(rackX, rackTop, 14, 140);
    ctx.fillStyle = "#485d75";
    for (let y = rackTop + 6; y < rackTop + 132; y += 14) {
      ctx.fillRect(rackX - 7, y, 7, 7);
    }

    // Horizontal arm from rack to carriage
    ctx.fillStyle = "#1e2733";
    ctx.strokeStyle = "#7ea8d4";
    ctx.lineWidth = 2;
    ctx.fillRect(rackX + 14, gl2State.liftY - 10, 108, 20);
    ctx.strokeRect(rackX + 14, gl2State.liftY - 10, 108, 20);
    ctx.restore();

    drawPinion(ctx);

    // Claw
    const spread = 8 + gl2State.clawProgress * 18;
    const hubY = gl2State.liftY + 12;
    ctx.save();
    ctx.strokeStyle = "#9ec5eb";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(lx, hubY);
    ctx.lineTo(lx - spread, hubY + 20);
    ctx.lineTo(lx - spread * 0.45, hubY + 36);
    ctx.moveTo(lx, hubY);
    ctx.lineTo(lx + spread, hubY + 20);
    ctx.lineTo(lx + spread * 0.45, hubY + 36);
    ctx.stroke();
    ctx.restore();

    // DROP BIN
    const binLeft = DROP_BIN.x - DROP_BIN.width / 2;
    ctx.save();
    ctx.fillStyle = "rgba(24, 38, 52, 0.9)";
    ctx.strokeStyle = "#4cd98c";
    ctx.lineWidth = 2;
    ctx.fillRect(binLeft, DROP_BIN.y, DROP_BIN.width, DROP_BIN.height);
    ctx.strokeRect(binLeft, DROP_BIN.y, DROP_BIN.width, DROP_BIN.height);
    ctx.fillStyle = "#7ef0b2";
    ctx.font = "700 10px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DROP BIN", DROP_BIN.x, DROP_BIN.y + 26);
    ctx.restore();

    // Balls
    for (let i = 0; i < gl2State.balls.length; i++) {
      const b = gl2State.balls[i];
      ctx.save();
      ctx.fillStyle = b.state === "carried" ? "#4cd98c" : b.isBonus ? "#f0b35e" : "#7ea8d4";
      ctx.strokeStyle = "#e6edf5";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // HUD
    ctx.save();
    ctx.fillStyle = "rgba(15, 20, 27, 0.85)";
    ctx.strokeStyle = "#2e3a48";
    ctx.fillRect(92, 92, 360, 24);
    ctx.strokeRect(92, 92, 360, 24);
    ctx.font = "700 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#e6edf5";
    ctx.fillText("SCORE: " + gl2State.score, 102, 108);
    ctx.fillStyle = "#7ef0b2";
    ctx.fillText("DELIVERED: " + gl2State.delivered + "/" + DELIVERY_TARGET, 198, 108);
    ctx.fillStyle = "#e05a5a";
    ctx.fillText("MISSED: " + gl2State.missed + "/" + MAX_MISSED, 336, 108);
    ctx.fillStyle = "#7f93a8";
    ctx.textAlign = "right";
    ctx.fillText("LEVEL 2  //  MECHANICAL LIFT", width - 100, 108);
    ctx.restore();
  }

  function getStats() {
    return {
      score: gl2State.score,
      delivered: gl2State.delivered,
      missed: gl2State.missed,
      status: gl2State.status
    };
  }

  global.GearLevel2 = {
    reset: reset,
    toggleClaw: toggleClaw,
    update: update,
    render: render,
    getStats: getStats
  };
})(window);
