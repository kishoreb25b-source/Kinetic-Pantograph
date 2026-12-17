(function (global) {
  "use strict";

  const BRIDGE_MIN_Y = 230;
  const BRIDGE_MAX_Y = 400;
  const DECK_Y = 320;
  const CARGO_TARGET = 4;
  const MAX_LOST = 4;

  const gl5State = {
    sprocketAngle: 0,
    bridgeY: 360,
    counterweightY: 220,
    cargo: null,
    spawnTimer: 0.8,
    hazardY: 240,
    delivered: 0,
    lost: 0,
    score: 0,
    elapsed: 0,
    status: "playing"
  };

  function reset() {
    gl5State.sprocketAngle = 0;
    gl5State.bridgeY = 360;
    gl5State.counterweightY = 220;
    gl5State.cargo = null;
    gl5State.spawnTimer = 0.8;
    gl5State.hazardY = 240;
    gl5State.delivered = 0;
    gl5State.lost = 0;
    gl5State.score = 0;
    gl5State.elapsed = 0;
    gl5State.status = "playing";
  }

  function update(dt, input) {
    if (gl5State.status !== "playing") {
      return gl5State.status;
    }

    gl5State.elapsed += dt;
    gl5State.hazardY = 250 + Math.sin(gl5State.elapsed * 1.8) * 65;

    const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
    if (dir !== 0) {
      gl5State.sprocketAngle = (gl5State.sprocketAngle + dir * 2.8 * dt) % (Math.PI * 2);
      gl5State.bridgeY = Math.min(
        BRIDGE_MAX_Y,
        Math.max(BRIDGE_MIN_Y, gl5State.bridgeY + dir * 130 * dt)
      );
      gl5State.counterweightY = BRIDGE_MIN_Y + (BRIDGE_MAX_Y - gl5State.bridgeY);
    }

    if (!gl5State.cargo) {
      gl5State.spawnTimer -= dt;
      if (gl5State.spawnTimer <= 0) {
        gl5State.cargo = { x: 140, y: DECK_Y - 14, speed: 95 };
      }
    } else {
      const c = gl5State.cargo;
      c.x += c.speed * dt;

      if (c.x >= 310 && c.x <= 650) {
        const bridgeAligned = Math.abs(gl5State.bridgeY - DECK_Y) <= 18;
        if (!bridgeAligned) {
          gl5State.lost += 1;
          gl5State.cargo = null;
          gl5State.spawnTimer = 1.0;
        } else {
          c.y = gl5State.bridgeY - 14;
          if (Math.abs(c.x - 480) <= 22 && Math.abs(c.y - gl5State.hazardY) <= 24) {
            gl5State.lost += 1;
            gl5State.cargo = null;
            gl5State.spawnTimer = 1.0;
          }
        }
      } else if (c.x > 650) {
        c.y = DECK_Y - 14;
        if (c.x >= 760) {
          gl5State.delivered += 1;
          gl5State.score += 250;
          if (global.Sound) global.Sound.play("deliver");
          gl5State.cargo = null;
          gl5State.spawnTimer = 1.0;
        }
      }
    }

    if (gl5State.delivered >= CARGO_TARGET) {
      gl5State.status = "won";
      return "won";
    }
    if (gl5State.lost >= MAX_LOST) {
      gl5State.status = "lost";
      return "lost";
    }
    return "playing";
  }

  function render(ctx, width) {
    ctx.save();
    ctx.fillStyle = "#1e2733";
    ctx.strokeStyle = "#5d7a99";
    ctx.lineWidth = 2;
    ctx.fillRect(90, DECK_Y, 220, 160);
    ctx.strokeRect(90, DECK_Y, 220, 160);
    ctx.fillRect(650, DECK_Y, 220, 160);
    ctx.strokeRect(650, DECK_Y, 220, 160);

    ctx.strokeStyle = "#7f93a8";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(230, gl5State.counterweightY);
    ctx.lineTo(230, 140);
    ctx.lineTo(480, 140);
    ctx.lineTo(480, gl5State.bridgeY);
    ctx.stroke();

    ctx.translate(230, 140);
    ctx.rotate(gl5State.sprocketAngle);
    ctx.fillStyle = "#2b3b4e";
    ctx.strokeStyle = "#9ec5eb";
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-16, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "#2b3b4e";
    ctx.strokeStyle = "#9ec5eb";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(480, 140, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#485d75";
    ctx.strokeStyle = "#f0b35e";
    ctx.fillRect(208, gl5State.counterweightY, 44, 34);
    ctx.strokeRect(208, gl5State.counterweightY, 44, 34);

    const aligned = Math.abs(gl5State.bridgeY - DECK_Y) <= 18;
    ctx.fillStyle = aligned ? "#284838" : "#273342";
    ctx.strokeStyle = aligned ? "#4cd98c" : "#7ea8d4";
    ctx.lineWidth = 2.5;
    ctx.fillRect(310, gl5State.bridgeY, 340, 16);
    ctx.strokeRect(310, gl5State.bridgeY, 340, 16);

    ctx.fillStyle = "rgba(224, 90, 90, 0.85)";
    ctx.strokeStyle = "#ffb4b4";
    ctx.beginPath();
    ctx.arc(480, gl5State.hazardY, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (gl5State.cargo) {
      ctx.fillStyle = "#f0b35e";
      ctx.strokeStyle = "#ffe4b5";
      ctx.fillRect(gl5State.cargo.x - 14, gl5State.cargo.y - 14, 28, 28);
      ctx.strokeRect(gl5State.cargo.x - 14, gl5State.cargo.y - 14, 28, 28);
    }

    ctx.strokeStyle = "#4cd98c";
    ctx.strokeRect(740, DECK_Y - 36, 60, 36);
    ctx.fillStyle = "#7ef0b2";
    ctx.font = "700 10px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("RESCUE", 770, DECK_Y - 14);

    ctx.fillStyle = "rgba(15, 20, 27, 0.85)";
    ctx.strokeStyle = "#2e3a48";
    ctx.fillRect(92, 92, 360, 24);
    ctx.strokeRect(92, 92, 360, 24);
    ctx.font = "700 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = "#e6edf5";
    ctx.fillText("SCORE: " + gl5State.score, 102, 108);
    ctx.fillStyle = "#7ef0b2";
    ctx.fillText("RESCUED: " + gl5State.delivered + "/" + CARGO_TARGET, 198, 108);
    ctx.fillStyle = "#e05a5a";
    ctx.fillText("LOST: " + gl5State.lost + "/" + MAX_LOST, 336, 108);
    ctx.fillStyle = "#7f93a8";
    ctx.textAlign = "right";
    ctx.fillText("LEVEL 5  //  COUNTERWEIGHT BRIDGE (A / D)", width - 100, 108);
    ctx.restore();
  }

  function getStats() {
    return {
      score: gl5State.score,
      delivered: gl5State.delivered,
      lost: gl5State.lost,
      status: gl5State.status
    };
  }

  global.GearLevel5 = {
    reset: reset,
    handleAction: function () {},
    setDiverter: function () {},
    update: update,
    render: render,
    getStats: getStats
  };
})(window);
