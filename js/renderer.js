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

  function drawGear(ctx, cx, cy, outerRadius, innerRadius, teeth, angle, strokeColor, fillColor) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle || 0);
    ctx.strokeStyle = strokeColor || "rgba(110, 140, 170, 0.16)";
    ctx.fillStyle = fillColor || "rgba(18, 25, 34, 0.65)";
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.75;
      if (i === 0) {
        ctx.moveTo(Math.cos(a0) * innerRadius, Math.sin(a0) * innerRadius);
      } else {
        ctx.lineTo(Math.cos(a0) * innerRadius, Math.sin(a0) * innerRadius);
      }
      ctx.lineTo(Math.cos(a1) * outerRadius, Math.sin(a1) * outerRadius);
      ctx.lineTo(Math.cos(a2) * outerRadius, Math.sin(a2) * outerRadius);
      ctx.lineTo(Math.cos(a3) * innerRadius, Math.sin(a3) * innerRadius);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, innerRadius * 0.45, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawStaticGear(ctx, cx, cy, outerRadius, innerRadius, teeth) {
    drawGear(ctx, cx, cy, outerRadius, innerRadius, teeth, 0);
  }

  function drawWorkshopBackground(ctx, width, height, state) {
    const floorY = Math.round(height * 0.82);
    const theme = state && state.levelTheme ? state.levelTheme : "workshop";

    // Workshop wall & floor
    const wallGrad = ctx.createLinearGradient(0, 0, 0, floorY);
    if (theme === "furnace") {
      wallGrad.addColorStop(0, "#1c110d");
      wallGrad.addColorStop(1, "#2a1711");
    } else if (theme === "storm") {
      wallGrad.addColorStop(0, "#0b111c");
      wallGrad.addColorStop(1, "#121f33");
    } else if (theme === "master") {
      wallGrad.addColorStop(0, "#1a150a");
      wallGrad.addColorStop(1, "#261e0d");
    } else {
      wallGrad.addColorStop(0, "#10161d");
      wallGrad.addColorStop(1, "#161f29");
    }
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, width, floorY);

    ctx.fillStyle = "#0d1218";
    ctx.fillRect(0, floorY, width, height - floorY);

    // Floor trim line
    ctx.strokeStyle = "#2b3847";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, floorY);
    ctx.lineTo(width, floorY);
    ctx.stroke();

    // Subtle overhead & side pipes
    ctx.strokeStyle = "rgba(86, 110, 136, 0.22)";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(width, 62);
    ctx.moveTo(46, 62);
    ctx.lineTo(46, floorY);
    ctx.moveTo(width - 46, 62);
    ctx.lineTo(width - 46, floorY);
    ctx.stroke();

    // Static background gears
    drawStaticGear(ctx, 72, 118, 38, 30, 12);
    drawStaticGear(ctx, width - 74, floorY - 46, 46, 37, 14);

    // Centered drafting board / blueprint area
    const boardX = Math.round(width * 0.09);
    const boardY = 74;
    const boardW = width - boardX * 2;
    const boardH = height - boardY - 38;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.55)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = "#131c26";
    ctx.fillRect(boardX, boardY, boardW, boardH);
    ctx.restore();

    ctx.strokeStyle = "#334457";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boardX, boardY, boardW, boardH);

    // Blueprint grid inside drafting board
    ctx.save();
    ctx.beginPath();
    ctx.rect(boardX, boardY, boardW, boardH);
    ctx.clip();

    ctx.strokeStyle = "rgba(108, 152, 196, 0.08)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = boardX + 24; x < boardX + boardW; x += 24) {
      ctx.moveTo(x + 0.5, boardY);
      ctx.lineTo(x + 0.5, boardY + boardH);
    }
    for (let y = boardY + 24; y < boardY + boardH; y += 24) {
      ctx.moveTo(boardX, y + 0.5);
      ctx.lineTo(boardX + boardW, y + 0.5);
    }
    ctx.stroke();
    ctx.restore();

    // Soft overhead workshop lighting
    const lightGrad = ctx.createRadialGradient(
      width * 0.5,
      height * 0.32,
      40,
      width * 0.5,
      height * 0.48,
      width * 0.62
    );
    lightGrad.addColorStop(
      0,
      theme === "furnace"
        ? "rgba(240, 120, 48, 0.14)"
        : theme === "storm"
          ? "rgba(80, 165, 255, 0.14)"
          : theme === "master"
            ? "rgba(245, 195, 75, 0.16)"
            : "rgba(126, 168, 212, 0.09)"
    );
    lightGrad.addColorStop(1, "rgba(0, 0, 0, 0.28)");
    ctx.fillStyle = lightGrad;
    ctx.fillRect(0, 0, width, height);
  }

  function drawBolt(ctx, x, y, radius) {
    ctx.fillStyle = "#8ea6bf";
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#1b242f";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  function drawMechanicalOperator(ctx, width, height) {
    const cx = Math.round(width * 0.5);
    const cy = Math.round(height * 0.55);

    // Mounting platform
    const baseW = 136;
    const baseH = 92;
    const baseX = cx - baseW / 2;
    const baseY = cy - baseH / 2;

    ctx.save();
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 5;
    ctx.fillStyle = "#1e2733";
    ctx.fillRect(baseX, baseY, baseW, baseH);
    ctx.restore();

    ctx.strokeStyle = "#4b617a";
    ctx.lineWidth = 2;
    ctx.strokeRect(baseX, baseY, baseW, baseH);

    // Corner mounting bolts
    const boltOffset = 10;
    drawBolt(ctx, baseX + boltOffset, baseY + boltOffset, 3.5);
    drawBolt(ctx, baseX + baseW - boltOffset, baseY + boltOffset, 3.5);
    drawBolt(ctx, baseX + boltOffset, baseY + baseH - boltOffset, 3.5);
    drawBolt(ctx, baseX + baseW - boltOffset, baseY + baseH - boltOffset, 3.5);

    // Static metal arms extending from central hub
    const leftElbow = { x: cx - 88, y: cy - 36 };
    const rightElbow = { x: cx + 88, y: cy - 36 };
    const leftEnd = { x: cx - 126, y: cy + 28 };
    const rightEnd = { x: cx + 126, y: cy + 28 };

    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    // Arm shadows/outlines
    ctx.strokeStyle = "#10161d";
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(leftElbow.x, leftElbow.y);
    ctx.lineTo(leftEnd.x, leftEnd.y);
    ctx.moveTo(cx, cy);
    ctx.lineTo(rightElbow.x, rightElbow.y);
    ctx.lineTo(rightEnd.x, rightEnd.y);
    ctx.stroke();

    // Arm metallic bodies
    ctx.strokeStyle = "#3a4c61";
    ctx.lineWidth = 9;
    ctx.stroke();

    // Joint pins
    drawBolt(ctx, leftElbow.x, leftElbow.y, 6);
    drawBolt(ctx, rightElbow.x, rightElbow.y, 6);
    drawBolt(ctx, leftEnd.x, leftEnd.y, 5);
    drawBolt(ctx, rightEnd.x, rightEnd.y, 5);

    // Central hub
    ctx.fillStyle = "#293544";
    ctx.strokeStyle = "#7ea8d4";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#161d26";
    ctx.strokeStyle = "#4b617a";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    drawBolt(ctx, cx, cy, 4.5);
  }

  function drawLinkageBar(ctx, p1, p2) {
    ctx.lineCap = "round";

    // Outer dark outline
    ctx.strokeStyle = "#0e131a";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();

    // Industrial steel body
    ctx.strokeStyle = "#485d75";
    ctx.lineWidth = 6;
    ctx.stroke();

    // Subtle metallic highlight
    ctx.strokeStyle = "rgba(180, 210, 240, 0.25)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function drawBlueprintTargetAndTrace(ctx, width, height, state) {
    const cx = Math.round(width * 0.5);
    const cy = Math.round(height * 0.55);
    const isCompleted = Boolean(state && state.isBlueprintCompleted);
    const targets = state && state.targets ? state.targets : [];

    // Draw dual target rings
    for (let i = 0; i < targets.length; i++) {
      const target = targets[i];
      const baseColor = target.id === "A" ? "rgba(110, 180, 240, 0.55)" : "rgba(196, 130, 232, 0.55)";

      ctx.save();
      ctx.strokeStyle = target.completed ? "#4cd98c" : baseColor;
      ctx.lineWidth = target.completed ? 2.5 : 2;
      ctx.setLineDash(target.completed ? [] : [6, 5]);
      ctx.beginPath();
      if ((target.shape === "zigzag" || target.shape === "master") && target.samples && target.samples.length > 0) {
        ctx.moveTo(target.samples[0].x, target.samples[0].y);
        for (let s = 1; s < target.samples.length; s++) {
          ctx.lineTo(target.samples[s].x, target.samples[s].y);
        }
        ctx.closePath();
      } else {
        ctx.arc(target.cx, target.cy, target.radius, 0, Math.PI * 2);
      }
      ctx.stroke();

      ctx.fillStyle = target.completed ? "#7ef0b2" : baseColor;
      ctx.font = "700 11px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(target.id, target.cx, target.cy);
      ctx.restore();
    }

    // Player trace line
    const pts = state && state.tracePoints ? state.tracePoints : [];
    if (pts.length > 1) {
      ctx.save();
      ctx.strokeStyle = isCompleted ? "#7ef0b2" : "#f0b35e";
      ctx.lineWidth = 2.5;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i].x, pts[i].y);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (isCompleted) {
      ctx.save();
      ctx.fillStyle = "rgba(20, 42, 32, 0.85)";
      ctx.strokeStyle = "#4cd98c";
      ctx.lineWidth = 1.5;
      const badgeW = 200;
      const badgeH = 26;
      const badgeX = cx - badgeW / 2;
      const badgeY = height - 72;
      ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
      ctx.strokeRect(badgeX, badgeY, badgeW, badgeH);

      ctx.fillStyle = "#7ef0b2";
      ctx.font = "700 11px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("DUAL TARGETS COMPLETE", cx, badgeY + badgeH / 2);
      ctx.restore();
    }
  }

  function drawPantographLinkage(ctx, width, height, state) {
    const cx = Math.round(width * 0.5);
    const cy = Math.round(height * 0.55);

    const leftElbow = { x: cx - 88, y: cy - 36 };
    const rightElbow = { x: cx + 88, y: cy - 36 };
    const leftEnd = { x: cx - 126, y: cy + 28 };
    const rightEnd = { x: cx + 126, y: cy + 28 };

    const topApex = { x: cx, y: cy - 118 };
    const bottomStylus =
      state && state.stylus && (state.stylus.x !== 0 || state.stylus.y !== 0)
        ? state.stylus
        : { x: cx, y: cy + 96 };

    // Upper and lower pantograph parallelogram bars
    drawLinkageBar(ctx, leftElbow, topApex);
    drawLinkageBar(ctx, rightElbow, topApex);
    drawLinkageBar(ctx, leftEnd, bottomStylus);
    drawLinkageBar(ctx, rightEnd, bottomStylus);

    // Pivot pins at all linkage connections
    drawBolt(ctx, topApex.x, topApex.y, 5.5);
    drawBolt(ctx, bottomStylus.x, bottomStylus.y, 6.5);
    drawBolt(ctx, leftElbow.x, leftElbow.y, 5.5);
    drawBolt(ctx, rightElbow.x, rightElbow.y, 5.5);
    drawBolt(ctx, leftEnd.x, leftEnd.y, 5);
    drawBolt(ctx, rightEnd.x, rightEnd.y, 5);
  }

  function drawCoupledGears(ctx, width, height, state) {
    const cx = Math.round(width * 0.5);
    const cy = Math.round(height * 0.55);
    const crankAngle = state && typeof state.crankAngle === "number" ? state.crankAngle : 0;
    const secondaryAngle =
      state && typeof state.secondaryGearAngle === "number" ? state.secondaryGearAngle : 0;

    // Primary drive gear on central hub
    drawGear(ctx, cx, cy, 34, 27, 12, crankAngle, "#9ec5eb", "rgba(42, 60, 80, 0.92)");

    // Secondary coupled gear shifts left (-1) or right (+1)
    const shift = state && typeof state.gearShift === "number" ? state.gearShift : -1;
    const secX = cx + shift * 70;
    const secY = cy - 4;
    drawGear(ctx, secX, secY, 40, 32, 18, secondaryAngle, "#b8d8f8", "rgba(38, 54, 74, 0.95)");
    drawBolt(ctx, secX, secY, 4);
  }

  function drawCrank(ctx, width, height, state) {
    const cx = Math.round(width * 0.5);
    const cy = Math.round(height * 0.55);
    const angle = state && typeof state.crankAngle === "number" ? state.crankAngle : 0;
    const crankRadius = 52;

    const handleX = cx + Math.cos(angle) * crankRadius;
    const handleY = cy + Math.sin(angle) * crankRadius;

    ctx.lineCap = "round";

    // Crank arm outline
    ctx.strokeStyle = "#0e131a";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(handleX, handleY);
    ctx.stroke();

    // Crank arm body
    ctx.strokeStyle = "#6b93bd";
    ctx.lineWidth = 5;
    ctx.stroke();

    // Crank handle grip
    ctx.fillStyle = "#e6edf5";
    ctx.strokeStyle = "#1b242f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(handleX, handleY, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Center hub cap
    drawBolt(ctx, cx, cy, 4.5);
  }

  function drawWindIndicators(ctx, width, height, state) {
    const wind = state && state.wind ? state.wind : null;
    if (!wind) {
      return;
    }

    const strengthRatio = Math.min(1, Math.max(0, wind.strength / 100));
    const alpha = 0.08 + strengthRatio * 0.28;
    const streakLen = 28 + strengthRatio * 64;
    const phaseOffset = (wind.timer || 0) * (wind.phase === "gust" ? 140 : 40);

    ctx.save();
    ctx.strokeStyle = "rgba(155, 205, 245, " + alpha.toFixed(2) + ")";
    ctx.lineWidth = wind.phase === "gust" ? 2 : 1;
    ctx.lineCap = "round";

    const rows = [98, 134, 172];
    for (let i = 0; i < rows.length; i++) {
      const y = rows[i];
      const x = ((120 + i * 240 + phaseOffset) % (width - 160)) + 80;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + streakLen, y);
      ctx.stroke();
    }
    ctx.restore();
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

  function drawHazards(ctx, state) {
    const hazards = state && state.hazards ? state.hazards : [];
    for (let i = 0; i < hazards.length; i++) {
      const h = hazards[i];
      drawGear(
        ctx,
        h.x,
        h.y,
        h.radius,
        h.radius * 0.76,
        10,
        h.angle,
        "#e05a5a",
        "rgba(68, 22, 26, 0.85)"
      );
      ctx.save();
      ctx.fillStyle = "#e05a5a";
      ctx.beginPath();
      ctx.arc(h.x, h.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawStallEffect(ctx, width, height, state) {
    if (!state) {
      return;
    }
    if (state.stageFlashTimer > 0 || state.pendingFinalVictory) {
      ctx.save();
      ctx.fillStyle = state.pendingFinalVictory
        ? "rgba(245, 195, 75, 0.22)"
        : "rgba(76, 217, 140, 0.16)";
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    }
    if (!state.isStalled) {
      return;
    }
    const flash = Math.max(0, 1 - (state.stallFlashTimer || 0) / 0.6);
    const alpha = 0.14 + flash * 0.25;
    ctx.save();
    ctx.fillStyle = "rgba(210, 65, 65, " + alpha.toFixed(2) + ")";
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  function renderFrame(ctx, width, height, state) {
    const isGameplay =
      state &&
      (state.screen === "game" ||
        state.screen === "paused" ||
        state.screen === "stalled" ||
        state.screen === "levelComplete" ||
        state.screen === "collision");

    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, width, height);

    if (isGameplay) {
      drawWorkshopBackground(ctx, width, height, state);
      drawFrame(ctx, width, height);
      drawWorkshopMarks(ctx, width, height);
      if (state.mode === "gearCatcher" && global.GearCatcher) {
        global.GearCatcher.render(ctx, width, height, state);
      } else if (state.mode === "pantograph" && state.currentLevel === 1 && global.GearLevel1) {
        global.GearLevel1.render(ctx, width, height, state);
      } else if (state.mode === "pantograph" && state.currentLevel === 2 && global.GearLevel2) {
        global.GearLevel2.render(ctx, width, height, state);
      } else if (state.mode === "pantograph" && state.currentLevel === 3 && global.GearLevel3) {
        global.GearLevel3.render(ctx, width, height, state);
      } else if (state.mode === "pantograph" && state.currentLevel === 4 && global.GearLevel4) {
        global.GearLevel4.render(ctx, width, height, state);
      } else if (state.mode === "pantograph" && state.currentLevel === 5 && global.GearLevel5) {
        global.GearLevel5.render(ctx, width, height, state);
      } else {
        drawWindIndicators(ctx, width, height, state);
        drawBlueprintTargetAndTrace(ctx, width, height, state);
        drawHazards(ctx, state);
        drawMechanicalOperator(ctx, width, height);
        drawCoupledGears(ctx, width, height, state);
        drawPantographLinkage(ctx, width, height, state);
        drawCrank(ctx, width, height, state);
        drawStallEffect(ctx, width, height, state);
      }
    } else {
      drawGrid(ctx, width, height);
      drawFrame(ctx, width, height);
      drawTitle(ctx, width, height, state);
    }
  }

  global.Renderer = {
    renderFrame: renderFrame
  };
})(window);
