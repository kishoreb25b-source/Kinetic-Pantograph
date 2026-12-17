(function (global) {
  "use strict";

  const STAGE_NAMES = [
    "STAGE 1/4 // POWER TRANSMISSION",
    "STAGE 2/4 // MECHANICAL LIFT",
    "STAGE 3/4 // DIRECTION CONTROLLER",
    "STAGE 4/4 // PRECISION DELIVERY"
  ];

  const gl5State = {
    stageIndex: 0,
    score: 0,
    stageFlashTimer: 0,
    lastCompletedStage: 0,
    status: "playing"
  };

  function resetStageModule(idx) {
    if (idx === 0 && global.GearLevel1) global.GearLevel1.reset();
    else if (idx === 1 && global.GearLevel2) global.GearLevel2.reset();
    else if (idx === 2 && global.GearLevel3) global.GearLevel3.reset();
    else if (idx === 3 && global.GearLevel4) global.GearLevel4.reset();
  }

  function reset() {
    gl5State.stageIndex = 0;
    gl5State.score = 0;
    gl5State.stageFlashTimer = 0;
    gl5State.lastCompletedStage = 0;
    gl5State.status = "playing";
    resetStageModule(0);
  }

  function handleAction() {
    if (gl5State.status !== "playing") return;
    if (gl5State.stageIndex === 1 && global.GearLevel2) {
      global.GearLevel2.toggleClaw();
    } else if (gl5State.stageIndex === 3 && global.GearLevel4) {
      global.GearLevel4.releaseObject();
    }
  }

  function setDiverter(dir) {
    if (gl5State.status === "playing" && gl5State.stageIndex === 2 && global.GearLevel3) {
      global.GearLevel3.setDiverter(dir);
    }
  }

  function advanceStage() {
    gl5State.score += 250;
    gl5State.lastCompletedStage = gl5State.stageIndex + 1;
    gl5State.stageFlashTimer = 0.9;
    if (gl5State.stageIndex < 3) {
      gl5State.stageIndex += 1;
      resetStageModule(gl5State.stageIndex);
      return "stage";
    }
    gl5State.status = "won";
    return "won";
  }

  function update(dt, input) {
    if (gl5State.status !== "playing") {
      return gl5State.status;
    }

    if (gl5State.stageFlashTimer > 0) {
      gl5State.stageFlashTimer = Math.max(0, gl5State.stageFlashTimer - dt);
    }

    const idx = gl5State.stageIndex;
    if (idx === 0 && global.GearLevel1) {
      const res = global.GearLevel1.update(dt, input);
      if (res === "won") return advanceStage();
    } else if (idx === 1 && global.GearLevel2) {
      const res = global.GearLevel2.update(dt, input);
      const st = global.GearLevel2.getStats();
      if (st.delivered >= 1 || res === "won") return advanceStage();
      if (res === "lost") {
        gl5State.status = "lost";
        return "lost";
      }
    } else if (idx === 2 && global.GearLevel3) {
      const res = global.GearLevel3.update(dt, input);
      const st = global.GearLevel3.getStats();
      if ((st.leftCount >= 1 && st.rightCount >= 1) || res === "won") return advanceStage();
      if (res === "lost") {
        gl5State.status = "lost";
        return "lost";
      }
    } else if (idx === 3 && global.GearLevel4) {
      const res = global.GearLevel4.update(dt, input);
      const st = global.GearLevel4.getStats();
      if (st.delivered >= 1 || res === "won") return advanceStage();
      if (res === "lost") {
        gl5State.status = "lost";
        return "lost";
      }
    }

    return "playing";
  }

  function render(ctx, width, height) {
    const idx = gl5State.stageIndex;
    if (idx === 0 && global.GearLevel1) global.GearLevel1.render(ctx, width, height);
    else if (idx === 1 && global.GearLevel2) global.GearLevel2.render(ctx, width, height);
    else if (idx === 2 && global.GearLevel3) global.GearLevel3.render(ctx, width, height);
    else if (idx === 3 && global.GearLevel4) global.GearLevel4.render(ctx, width, height);

    // Master Gearworks stage banner
    ctx.save();
    ctx.fillStyle = "rgba(26, 21, 10, 0.9)";
    ctx.strokeStyle = "#f0b35e";
    ctx.lineWidth = 1.5;
    ctx.fillRect(width / 2 - 170, 56, 340, 24);
    ctx.strokeRect(width / 2 - 170, 56, 340, 24);
    ctx.fillStyle = "#ffe4b5";
    ctx.font = "700 11px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(STAGE_NAMES[idx], width / 2, 72);
    ctx.restore();

    if (gl5State.stageFlashTimer > 0) {
      ctx.save();
      ctx.fillStyle = "rgba(76, 217, 140, 0.18)";
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#7ef0b2";
      ctx.font = "700 18px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("STAGE " + gl5State.lastCompletedStage + " COMPLETE!", width / 2, height / 2 - 90);
      ctx.restore();
    }
  }

  function getStats() {
    return {
      stageIndex: gl5State.stageIndex,
      score: gl5State.score,
      status: gl5State.status
    };
  }

  global.GearLevel5 = {
    reset: reset,
    handleAction: handleAction,
    setDiverter: setDiverter,
    update: update,
    render: render,
    getStats: getStats
  };
})(window);
