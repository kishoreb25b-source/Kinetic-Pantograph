(function () {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  if (!canvas) {
    return;
  }

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return;
  }

  const screens = {
    menu: document.getElementById("menuScreen"),
    levels: document.getElementById("levelsScreen"),
    howToPlay: document.getElementById("howToPlayScreen"),
    settings: document.getElementById("settingsScreen"),
    paused: document.getElementById("pauseScreen"),
    stalled: document.getElementById("stallScreen"),
    levelComplete: document.getElementById("levelCompleteScreen"),
    collision: document.getElementById("collisionScreen"),
    gcEnd: document.getElementById("gearCatcherEndScreen")
  };
  const gameHud = document.getElementById("gameHud");

  const buttons = {
    play: document.getElementById("playBtn"),
    gearCatcher: document.getElementById("gearCatcherBtn"),
    playGearCatcherLevel: document.getElementById("playGearCatcherLevelBtn"),
    levels: document.getElementById("levelsBtn"),
    levelsBack: document.getElementById("levelsBackBtn"),
    playLevel1: document.getElementById("playLevel1Btn"),
    playLevel2: document.getElementById("playLevel2Btn"),
    playLevel3: document.getElementById("playLevel3Btn"),
    playLevel4: document.getElementById("playLevel4Btn"),
    playLevel5: document.getElementById("playLevel5Btn"),
    howToPlay: document.getElementById("howToPlayBtn"),
    settings: document.getElementById("settingsBtn"),
    howToPlayBack: document.getElementById("howToPlayBackBtn"),
    settingsBack: document.getElementById("settingsBackBtn"),
    pause: document.getElementById("pauseBtn"),
    gearLeft: document.getElementById("gearLeftBtn"),
    gearRight: document.getElementById("gearRightBtn"),
    autoPlay: document.getElementById("autoPlayBtn"),
    gameBack: document.getElementById("gameBackBtn"),
    resume: document.getElementById("resumeBtn"),
    pauseMenu: document.getElementById("pauseMenuBtn"),
    stallRestart: document.getElementById("stallRestartBtn"),
    stallMenu: document.getElementById("stallMenuBtn"),
    nextLevel: document.getElementById("nextLevelBtn"),
    levelReplay: document.getElementById("levelReplayBtn"),
    levelMenu: document.getElementById("levelMenuBtn"),
    collisionRetry: document.getElementById("collisionRetryBtn"),
    collisionMenu: document.getElementById("collisionMenuBtn"),
    gcEndAction: document.getElementById("gcEndActionBtn"),
    gcEndMenu: document.getElementById("gcEndMenuBtn")
  };

  const hudLevelName = document.getElementById("hudLevelName");
  const hudTimer = document.getElementById("hudTimer");
  const hudScoreValue = document.getElementById("hudScoreValue");
  const hudTargetAValue = document.getElementById("hudTargetAValue");
  const levelCompleteTitle = document.getElementById("levelCompleteTitle");
  const levelCompleteStats = document.getElementById("levelCompleteStats");
  const levelCompleteBest = document.getElementById("levelCompleteBest");
  const gcEndEyebrow = document.getElementById("gcEndEyebrow");
  const gcEndTitle = document.getElementById("gcEndTitle");
  const gcEndStats = document.getElementById("gcEndStats");
  const hudTargetBValue = document.getElementById("hudTargetBValue");
  const hudCompletionValue = document.getElementById("hudCompletionValue");
  const hudMomentumFill = document.getElementById("hudMomentumFill");
  const hudMomentumValue = document.getElementById("hudMomentumValue");
  const hudWindPhase = document.getElementById("hudWindPhase");
  const hudWindStrength = document.getElementById("hudWindStrength");
  const tutorialBanner = document.getElementById("tutorialBanner");
  const tutorialStepIndicator = document.getElementById("tutorialStepIndicator");
  const tutorialText = document.getElementById("tutorialText");
  const tutorialSkipBtn = document.getElementById("tutorialSkipBtn");
  const soundToggleBtn = document.getElementById("soundToggleBtn");
  const rulesPanel = document.getElementById("rulesPanel");
  const rulesLevelTitle = document.getElementById("rulesLevelTitle");
  const rulesLevelObjective = document.getElementById("rulesLevelObjective");
  const guidedStepIndicator = document.getElementById("guidedStepIndicator");
  const guidedStepTitle = document.getElementById("guidedStepTitle");
  const guidedStepBody = document.getElementById("guidedStepBody");
  const guidedBackBtn = document.getElementById("guidedBackBtn");
  const guidedReplayBtn = document.getElementById("guidedReplayBtn");
  const guidedNextBtn = document.getElementById("guidedNextBtn");
  const guidedStartBtn = document.getElementById("guidedStartBtn");

  const LEVEL_INSTRUCTIONS = {
    1: {
      title: "Level 1 – Gear Transmission",
      objective: "Rotate the input spur gear (A/D or Left/Right) to reach 100% charge without overheating."
    },
    2: {
      title: "Level 2 – Mechanical Lift",
      objective: "Move the vertical rack-and-pinion lift (A/D) and press Space/Click to catch and deliver 5 balls."
    },
    3: {
      title: "Level 3 – Direction Controller",
      objective: "Use Q/E or Up/Down to switch the bevel diverter and route 3 balls into each bin."
    },
    4: {
      title: "Level 4 – Precision Factory",
      objective: "Use the worm gear (A/D or Q/E) to align the carriage and press Space/Click to drop 5 objects."
    },
    5: {
      title: "Level 5 – Master Mechanical Escape",
      objective: "Complete all 5 mechanical stages including the combined Master Mechanism!"
    }
  };

  const GUIDED_TUTORIAL_STEPS = [
    {
      title: "MEET THE MACHINE",
      body: "The rotating crank drives the pantograph linkage and moves the bottom stylus across the blueprint."
    },
    {
      title: "KEYBOARD CONTROLS",
      body: "Use A / D or Left / Right Arrow keys to rotate the crank clockwise and counterclockwise."
    },
    {
      title: "MOUSE CONTROLS",
      body: "Click and drag around the central hub to rotate the crank manually with precision."
    },
    {
      title: "MOMENTUM",
      body: "Wind gusts boost momentum while lulls reduce it. Keep cranking so momentum never stays at zero or the machine will stall."
    },
    {
      title: "BLUEPRINT TRACING",
      body: "Guide the stylus along Target A and Target B until both reach the required completion percentage."
    },
    {
      title: "HAZARDS",
      body: "Avoid the red rotating mechanical gears. Contacting a hazard causes immediate mechanical collision failure."
    },
    {
      title: "READY TO PLAY",
      body: "You are ready to operate the Kinetic Pantograph. Click START GAME to begin!"
    }
  ];

  const TUTORIAL_STORAGE_KEY = "kineticPantograph.tutorialCompleted";

  const TUTORIAL_STEPS = [
    "Welcome to Drafting Bay! Rotate the crank using A / D or Left / Right Arrow keys.",
    "You can also drag with the mouse around the central hub to rotate the crank.",
    "Watch the WIND indicator—keep cranking during lulls to maintain momentum.",
    "Trace Target A (blue) and Target B (violet) with the pantograph stylus.",
    "Complete both targets before momentum hits zero and the machine stalls!"
  ];

  const TARGET_SAMPLE_COUNT = 24;
  const TARGET_TOLERANCE_SQ = 14 * 14;
  const COMPLETION_THRESHOLD = 85;
  const GEAR_RATIO = -12 / 18;
  const MOMENTUM_GAIN_RATE = 44;
  const MOMENTUM_DECAY_RATE = 14;
  const WIND_GUST_DURATION = 3.5;
  const WIND_LULL_DURATION = 4.5;
  const WIND_GUST_TARGET = 80;
  const WIND_LULL_TARGET = 15;
  const WIND_BOOST_RATE = 10;
  const STALL_GRACE_DURATION = 1.5;
  const STYLUS_RADIUS = 6.5;
  const POINTS_PER_SAMPLE = 25;
  const COMPLETION_BONUS = 500;
  const PROGRESS_STORAGE_KEY = "kineticPantograph.progress";

  const LEVELS = [
    {
      id: 1,
      name: "01 // GEAR TRANSMISSION",
      theme: "workshop",
      targetShape: "ring",
      targetOffsetX: 42,
      targetRadius: 34,
      momentumDecay: MOMENTUM_DECAY_RATE,
      windGustDuration: WIND_GUST_DURATION,
      windLullDuration: WIND_LULL_DURATION,
      windBoostRate: WIND_BOOST_RATE,
      hazards: [
        { x: 260, y: 230, radius: 22, speed: 1.4 }
      ]
    },
    {
      id: 2,
      name: "02 // MECHANICAL LIFT",
      theme: "workshop",
      targetShape: "ring",
      targetOffsetX: 54,
      targetRadius: 28,
      momentumDecay: 24,
      windGustDuration: 2.8,
      windLullDuration: 5.0,
      windBoostRate: 7,
      intro: "Dual Target Challenge: Targets are farther apart and wind lulls last longer. Keep cranking!",
      hazards: [
        { x: 250, y: 225, radius: 22, speed: 1.8 },
        { x: 710, y: 225, radius: 22, speed: -1.8 }
      ]
    },
    {
      id: 3,
      name: "03 // DIRECTION CONTROLLER",
      theme: "furnace",
      targetShape: "zigzag",
      targetOffsetX: 52,
      targetRadius: 26,
      momentumDecay: 25,
      heatPressureRate: 0.35,
      windGustDuration: 2.6,
      windLullDuration: 4.8,
      windBoostRate: 7,
      intro: "Furnace Core: Zigzag blueprint paths and rising heat pressure. Keep cranking!",
      hazards: [
        { x: 245, y: 215, radius: 22, speed: 2.1 },
        { x: 715, y: 215, radius: 22, speed: -2.1 }
      ]
    },
    {
      id: 4,
      name: "04 // PRECISION FACTORY",
      theme: "storm",
      targetShape: "ring",
      targetOffsetX: 50,
      targetRadius: 26,
      movingTargets: true,
      momentumDecay: 27,
      windGustDuration: 3.2,
      windLullDuration: 5.4,
      windBoostRate: 14,
      intro: "Storm Circuit: Moving targets, surging storm gusts, and patrolling hazards!",
      hazards: [
        { x: 250, y: 225, radius: 22, speed: 2.2, moveAmpX: 28, moveSpeed: 1.4 },
        { x: 710, y: 225, radius: 22, speed: -2.2, moveAmpX: 28, moveSpeed: -1.4 }
      ]
    },
    {
      id: 5,
      name: "05 // MASTER GEARWORKS",
      theme: "master",
      intro: "Master Pantograph: Complete all 3 laboratory stages!",
      stages: [
        {
          label: "1/3",
          targetShape: "ring",
          targetOffsetX: 48,
          targetRadius: 27,
          momentumDecay: 24,
          windGustDuration: 3.0,
          windLullDuration: 4.8,
          windBoostRate: 10,
          hazards: [
            { x: 250, y: 225, radius: 22, speed: 1.9, moveAmpX: 20, moveSpeed: 1.2 },
            { x: 710, y: 225, radius: 22, speed: -1.9, moveAmpX: 20, moveSpeed: -1.2 }
          ]
        },
        {
          label: "2/3",
          targetShape: "zigzag",
          targetOffsetX: 52,
          targetRadius: 25,
          momentumDecay: 26,
          windGustDuration: 2.8,
          windLullDuration: 5.0,
          windBoostRate: 11,
          hazards: [
            { x: 245, y: 220, radius: 22, speed: 2.2, moveAmpX: 28, moveSpeed: 1.6 },
            { x: 715, y: 220, radius: 22, speed: -2.2, moveAmpX: 28, moveSpeed: -1.6 }
          ]
        },
        {
          label: "3/3",
          targetShape: "master",
          targetOffsetX: 54,
          targetRadius: 25,
          momentumDecay: 28,
          windGustDuration: 3.2,
          windLullDuration: 5.5,
          windBoostRate: 14,
          hazards: [
            { x: 240, y: 215, radius: 22, speed: 2.4, moveAmpX: 30, moveSpeed: 1.8 },
            { x: 720, y: 215, radius: 22, speed: -2.4, moveAmpX: 30, moveSpeed: -1.8 },
            { x: 480, y: 165, radius: 20, speed: 2.0, moveAmpX: 36, moveSpeed: 1.5 }
          ]
        }
      ]
    }
  ];

  const state = {
    screen: "menu",
    mode: "pantograph",
    currentLevel: 1,
    unlockedLevel: 1,
    level2Unlocked: false,
    bestScores: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    levelTheme: "workshop",
    tutorialCompleted: false,
    guidedStep: 0,
    pendingLevelAfterTutorial: 1,
    stageIndex: 0,
    stageFlashTimer: 0,
    pendingFinalVictory: false,
    finalVictoryTimer: 0,
    crankAngle: 0,
    prevCrankAngle: 0,
    secondaryGearAngle: 0,
    crankSpeed: 2.4,
    autoPlay: false,
    gearShift: -1,
    momentum: 35,
    isStalled: false,
    isCollided: false,
    stallGraceTimer: 0,
    stallFlashTimer: 0,
    wind: {
      phase: "lull",
      timer: 0,
      duration: WIND_LULL_DURATION,
      strength: WIND_LULL_TARGET
    },
    stylus: { x: 0, y: 0 },
    tracePoints: [],
    targets: [],
    hazards: [],
    elapsedTime: 0,
    score: 0,
    completion: 0,
    isBlueprintCompleted: false,
    tutorial: {
      active: true,
      dismissed: false,
      step: 0,
      usedKeyboard: false,
      usedMouse: false,
      initialWindPhase: "lull"
    }
  };

  const input = {
    rotateCW: false,
    rotateCCW: false,
    isDragging: false
  };

  let animationFrameId = null;
  let lastTimestamp = null;

  function clearInputs() {
    input.rotateCW = false;
    input.rotateCCW = false;
    input.isDragging = false;
  }

  function showScreen(target) {
    state.screen = target;

    if (target !== "game") {
      clearInputs();
    } else {
      lastTimestamp = null;
    }

    Object.keys(screens).forEach(function (key) {
      const el = screens[key];
      if (el) {
        el.hidden = key !== target;
      }
    });

    if (gameHud) {
      gameHud.hidden =
        target !== "game" &&
        target !== "paused" &&
        target !== "stalled" &&
        target !== "levelComplete" &&
        target !== "collision";
    }
    if (rulesPanel) {
      rulesPanel.hidden = target !== "game" && target !== "paused";
    }
    updateTutorialBanner();
  }

  function getCanvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY
    };
  }

  function computeStylusPosition(angle) {
    const cx = Math.round(canvas.width * 0.5);
    const cy = Math.round(canvas.height * 0.55);
    const boardX = Math.round(canvas.width * 0.09);
    const boardY = 74;
    const boardW = canvas.width - boardX * 2;
    const boardH = canvas.height - boardY - 38;
    const pad = 12;

    const cfg = getLevelConfig();
    const targetOffsetX = cfg.targetOffsetX || 42;
    const targetRadius = cfg.targetRadius || 34;
    const shiftX = state.gearShift * targetOffsetX;

    const rawX = cx + shiftX + Math.cos(angle) * targetRadius;
    const rawY = cy + 96 + Math.sin(angle) * targetRadius;

    return {
      x: Math.min(Math.max(rawX, boardX + pad), boardX + boardW - pad),
      y: Math.min(Math.max(rawY, boardY + pad), boardY + boardH - pad)
    };
  }

  function buildTargetSamples(ringCx, ringCy, radius, shape) {
    const samples = [];
    for (let i = 0; i < TARGET_SAMPLE_COUNT; i++) {
      const a = (i / TARGET_SAMPLE_COUNT) * Math.PI * 2;
      let rMod = radius;
      if (shape === "zigzag") {
        rMod = radius * (i % 2 === 0 ? 1.15 : 0.78);
      } else if (shape === "master") {
        rMod = radius * (i % 3 === 0 ? 1.2 : 0.76);
      }
      samples.push({
        x: ringCx + Math.cos(a) * rMod,
        y: ringCy + Math.sin(a) * rMod
      });
    }
    return samples;
  }

  function getLevelConfig() {
    const base = LEVELS[state.currentLevel - 1] || LEVELS[0];
    if (base.stages && base.stages.length > 0) {
      const stage = base.stages[state.stageIndex] || base.stages[0];
      return Object.assign({}, base, stage, {
        name: base.name + " (" + stage.label + ")"
      });
    }
    return base;
  }

  function buildDualTargets() {
    const cfg = getLevelConfig();
    const cx = Math.round(canvas.width * 0.5);
    const cy = Math.round(canvas.height * 0.55) + 96;
    const radius = cfg.targetRadius;
    const offsetX = cfg.targetOffsetX;
    const shape = cfg.targetShape || "ring";

    return [
      {
        id: "A",
        shape: shape,
        cx: cx - offsetX,
        cy: cy,
        baseCy: cy,
        radius: radius,
        samples: buildTargetSamples(cx - offsetX, cy, radius, shape),
        covered: new Array(TARGET_SAMPLE_COUNT).fill(false),
        completion: 0,
        completed: false
      },
      {
        id: "B",
        shape: shape,
        cx: cx + offsetX,
        cy: cy,
        baseCy: cy,
        radius: radius,
        samples: buildTargetSamples(cx + offsetX, cy, radius, shape),
        covered: new Array(TARGET_SAMPLE_COUNT).fill(false),
        completion: 0,
        completed: false
      }
    ];
  }

  function loadProgress() {
    try {
      const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
      if (!raw) {
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const unlocked = Number(parsed.unlockedLevel);
        if (Number.isFinite(unlocked) && unlocked >= 1) {
          state.unlockedLevel = Math.min(5, Math.floor(unlocked));
        } else if (parsed.level2Unlocked) {
          state.unlockedLevel = 2;
        }
        state.level2Unlocked = state.unlockedLevel >= 2;
        if (parsed.bestScores && typeof parsed.bestScores === "object") {
          for (let lvl = 1; lvl <= 5; lvl++) {
            const val = Number(parsed.bestScores[lvl]);
            state.bestScores[lvl] = Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
          }
        }
      }
    } catch (e) {
      state.unlockedLevel = 1;
      state.level2Unlocked = false;
      state.bestScores = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    }
  }

  function saveProgress() {
    try {
      window.localStorage.setItem(
        PROGRESS_STORAGE_KEY,
        JSON.stringify({
          unlockedLevel: state.unlockedLevel,
          level2Unlocked: state.unlockedLevel >= 2,
          bestScores: state.bestScores
        })
      );
    } catch (e) {
      // Ignore storage errors in restricted environments.
    }
  }

  function loadTutorialPreference() {
    try {
      state.tutorialCompleted = window.localStorage.getItem(TUTORIAL_STORAGE_KEY) === "true";
    } catch (e) {
      state.tutorialCompleted = false;
    }
  }

  function saveTutorialPreference(completed) {
    state.tutorialCompleted = Boolean(completed);
    try {
      window.localStorage.setItem(
        TUTORIAL_STORAGE_KEY,
        state.tutorialCompleted ? "true" : "false"
      );
    } catch (e) {
      // Ignore storage errors in restricted environments.
    }
  }

  function updateRulesPanelLevelInfo() {
    const info = LEVEL_INSTRUCTIONS[state.currentLevel] || LEVEL_INSTRUCTIONS[1];
    if (rulesLevelTitle) {
      rulesLevelTitle.textContent = info.title.toUpperCase();
    }
    if (rulesLevelObjective) {
      rulesLevelObjective.textContent = info.objective;
    }
  }

  function getTutorialStepsForLevel(lvl) {
    if (lvl === 1) {
      return [
        {
          title: "GEAR POWER PUZZLE",
          body: "Rotate the input spur gear to drive the idler and output gears in opposite directions."
        },
        {
          title: "CONTROLS & HEAT",
          body: "Hold A / D or Left / Right Arrow to transmit power. Release to cool GEAR HEAT—3 overheats causes failure!"
        },
        {
          title: "WIN CONDITION",
          body: "Reach 100% TRANSMISSION CHARGE to complete Level 1. Click START LEVEL to begin!"
        }
      ];
    }
    if (lvl === 2) {
      return [
        {
          title: "MECHANICAL CRANE RESCUE",
          body: "Operate the vertical rack-and-pinion lift and articulated claw to rescue falling balls."
        },
        {
          title: "CONTROLS & DELIVERY",
          body: "Use A / D or Left / Right Arrow to move the lift. Press Space or Click to open/close the claw and drop balls in DROP BIN."
        },
        {
          title: "WIN & FAILURE",
          body: "Deliver 5 balls to win. Missing 5 balls ends the round. Click START LEVEL to begin!"
        }
      ];
    }
    if (lvl === 3) {
      return [
        {
          title: "GEAR ROUTING PUZZLE",
          body: "Perpendicular bevel gears drive the mechanical diverter between LEFT BIN and RIGHT BIN."
        },
        {
          title: "CONTROLS & ROUTING",
          body: "Press Q / E or Up / Down Arrow (or GEAR < / >) to switch the diverter before each ball arrives."
        },
        {
          title: "WIN & FAILURE",
          body: "Route 3 balls into each bin to win. 5 missed or misrouted balls ends the round!"
        }
      ];
    }
    if (lvl === 4) {
      return [
        {
          title: "PRECISION GEAR FACTORY",
          body: "A horizontal worm gear drives the precision carriage at a 4:1 speed reduction."
        },
        {
          title: "CONTROLS & DROP",
          body: "Use A / D or Left / Right Arrow to align over CHUTE, then press Space or Click to drop."
        },
        {
          title: "WIN & FAILURE",
          body: "Deliver 5 objects to win (the chute begins moving after 2 deliveries). 5 misses ends the round!"
        }
      ];
    }
    if (lvl === 5) {
      return [
        {
          title: "MASTER MECHANICAL ESCAPE",
          body: "Complete 5 sequential stages: Spur Power, Crane Rescue, Bevel Routing, Worm Precision, and Master Mechanism."
        },
        {
          title: "STAGE 5 COMBINED CONTROLS",
          body: "In Stage 5, press E / Down to arm the bevel diverter, then use A / D + Space / Click to drop the object."
        },
        {
          title: "CAMPAIGN VICTORY",
          body: "Finish all 5 stages to achieve CAMPAIGN COMPLETE! Click START LEVEL to begin!"
        }
      ];
    }
    return GUIDED_TUTORIAL_STEPS;
  }

  function renderGuidedTutorialStep() {
    const steps = getTutorialStepsForLevel(state.pendingLevelAfterTutorial || 1);
    const total = steps.length;
    const step = steps[state.guidedStep] || steps[0];
    if (guidedStepIndicator) {
      guidedStepIndicator.textContent = "STEP " + (state.guidedStep + 1) + " / " + total;
    }
    if (guidedStepTitle) {
      guidedStepTitle.textContent = step.title;
    }
    if (guidedStepBody) {
      guidedStepBody.textContent = step.body;
    }
    if (guidedReplayBtn) {
      guidedReplayBtn.addEventListener("click", function () {
        playSound("click");
        state.guidedStep = 0;
        renderGuidedTutorialStep();
      });
    }
    if (guidedBackBtn) {
      guidedBackBtn.disabled = state.guidedStep === 0;
    }
    if (guidedNextBtn) {
      guidedNextBtn.hidden = state.guidedStep >= total - 1;
    }
    if (guidedStartBtn) {
      guidedStartBtn.hidden = state.guidedStep < total - 1;
    }
  }

  function openGuidedTutorial(targetLevel) {
    state.pendingLevelAfterTutorial = targetLevel || 1;
    state.guidedStep = 0;
    renderGuidedTutorialStep();
    showScreen("howToPlay");
  }

  function launchLevel(levelNumber) {
    state.mode = "pantograph";
    state.currentLevel = levelNumber;
    if (!state.tutorialCompleted) {
      openGuidedTutorial(levelNumber);
      return;
    }
    resetGameplaySession();
    showScreen("game");
  }

  function launchGearCatcher() {
    state.mode = "gearCatcher";
    state.levelTheme = "workshop";
    state.isStalled = false;
    state.isCollided = false;
    state.isBlueprintCompleted = false;
    if (window.GearCatcher) {
      window.GearCatcher.reset();
    }
    if (hudLevelName) {
      hudLevelName.textContent = "GEAR CATCHER";
    }
    if (rulesLevelTitle) {
      rulesLevelTitle.textContent = "GEAR CATCHER // RACK & PINION";
    }
    if (rulesLevelObjective) {
      rulesLevelObjective.textContent = "Use A / D or Left / Right Arrow keys to move the pinion carriage along the rack.";
    }
    showScreen("game");
  }

  function updateMenuUnlockUi() {
    if (buttons.playLevel2) {
      buttons.playLevel2.hidden = state.unlockedLevel < 2;
    }
    if (buttons.playLevel3) {
      buttons.playLevel3.hidden = state.unlockedLevel < 3;
    }
    if (buttons.playLevel4) {
      buttons.playLevel4.hidden = state.unlockedLevel < 4;
    }
    if (buttons.playLevel5) {
      buttons.playLevel5.hidden = state.unlockedLevel < 5;
    }
  }

  function playSound(effect) {
    if (window.Sound) {
      window.Sound.play(effect);
    }
  }

  function updateSoundToggleUi() {
    if (soundToggleBtn && window.Sound) {
      soundToggleBtn.textContent = window.Sound.isEnabled() ? "ON" : "OFF";
    }
  }

  function formatTimeMMSS(totalSeconds) {
    const whole = Math.max(0, Math.floor(totalSeconds));
    const mins = Math.floor(whole / 60);
    const secs = whole % 60;
    return String(mins).padStart(2, "0") + ":" + String(secs).padStart(2, "0");
  }

  function updateTimerHud() {
    if (hudTimer) {
      hudTimer.textContent = formatTimeMMSS(state.elapsedTime);
    }
  }

  function updateScoreHud() {
    if (hudScoreValue) {
      hudScoreValue.textContent = String(state.score);
    }
  }

  function updateCompletionHud() {
    const targetA = state.targets[0];
    const targetB = state.targets[1];
    if (hudTargetAValue && targetA) {
      hudTargetAValue.textContent = targetA.completion + "%";
    }
    if (hudTargetBValue && targetB) {
      hudTargetBValue.textContent = targetB.completion + "%";
    }
    if (hudCompletionValue) {
      hudCompletionValue.textContent = state.completion + "%";
    }
  }

  function updateTargetCoverage() {
    if (state.screen !== "game" || state.targets.length === 0) {
      return;
    }

    const sx = state.stylus.x;
    const sy = state.stylus.y;
    let totalPct = 0;
    let allCompleted = true;

    for (let t = 0; t < state.targets.length; t++) {
      const target = state.targets[t];
      let coveredCount = 0;

      for (let i = 0; i < target.samples.length; i++) {
        if (!target.covered[i]) {
          const dx = sx - target.samples[i].x;
          const dy = sy - target.samples[i].y;
          if (dx * dx + dy * dy <= TARGET_TOLERANCE_SQ) {
            target.covered[i] = true;
            state.score += POINTS_PER_SAMPLE;
          }
        }
        if (target.covered[i]) {
          coveredCount++;
        }
      }

      const pct = Math.round((coveredCount / target.samples.length) * 100);
      target.completion = Math.min(100, Math.max(0, pct));
      const wasTargetCompleted = target.completed;
      if (target.completion >= COMPLETION_THRESHOLD) {
        target.completed = true;
      }
      if (target.completed && !wasTargetCompleted) {
        playSound("target");
      }
      if (!target.completed) {
        allCompleted = false;
      }
      totalPct += target.completion;
    }

    state.completion = Math.min(100, Math.round(totalPct / state.targets.length));
    const wasCompleted = state.isBlueprintCompleted;
    state.isBlueprintCompleted = allCompleted;
    updateCompletionHud();
    updateScoreHud();

    if (allCompleted && !wasCompleted && !state.isStalled && !state.isCollided) {
      const baseCfg = LEVELS[state.currentLevel - 1] || LEVELS[0];
      if (baseCfg.stages && state.stageIndex < baseCfg.stages.length - 1) {
        state.score += 250;
        updateScoreHud();
        playSound("target");
        state.stageIndex += 1;
        state.stageFlashTimer = 0.8;
        const nextCfg = getLevelConfig();
        state.targets = buildDualTargets();
        state.hazards = buildLevelHazards();
        state.tracePoints = [{ x: state.stylus.x, y: state.stylus.y }];
        state.completion = 0;
        state.isBlueprintCompleted = false;
        if (hudLevelName) {
          hudLevelName.textContent = nextCfg.name;
        }
        updateTargetCoverage();
        return;
      }

      state.score += COMPLETION_BONUS;
      updateScoreHud();
      playSound("levelComplete");
      if (state.currentLevel < 5 && state.unlockedLevel < state.currentLevel + 1) {
        state.unlockedLevel = state.currentLevel + 1;
      }
      state.level2Unlocked = state.unlockedLevel >= 2;
      const lvlKey = state.currentLevel;
      if (state.score > (state.bestScores[lvlKey] || 0)) {
        state.bestScores[lvlKey] = state.score;
      }
      saveProgress();
      updateMenuUnlockUi();
      if (buttons.nextLevel) {
        buttons.nextLevel.hidden = !(state.currentLevel < 5 && state.unlockedLevel >= state.currentLevel + 1);
      }
      if (levelCompleteTitle) {
        levelCompleteTitle.textContent =
          state.currentLevel === 5 ? "ALL LEVELS COMPLETE" : "LEVEL COMPLETE";
      }
      if (levelCompleteStats) {
        levelCompleteStats.textContent =
          "SCORE: " + state.score + "  //  TIME: " + formatTimeMMSS(state.elapsedTime);
      }
      if (levelCompleteBest) {
        levelCompleteBest.textContent =
          "BEST SCORE (LVL " + lvlKey + "): " + (state.bestScores[lvlKey] || 0);
      }
      if (state.currentLevel === 5) {
        state.pendingFinalVictory = true;
        state.finalVictoryTimer = 0.9;
      } else {
        showScreen("levelComplete");
      }
    }
  }

  function recordTracePoint() {
    const pts = state.tracePoints;
    const sx = state.stylus.x;
    const sy = state.stylus.y;

    updateTargetCoverage();

    if (pts.length === 0) {
      pts.push({ x: sx, y: sy });
      return;
    }

    const last = pts[pts.length - 1];
    const dx = sx - last.x;
    const dy = sy - last.y;
    if (dx * dx + dy * dy >= 4) {
      pts.push({ x: sx, y: sy });
      if (pts.length > 1200) {
        pts.shift();
      }
    }
  }

  function updateMomentumHud() {
    const rounded = Math.round(state.momentum);
    if (hudMomentumFill) {
      hudMomentumFill.style.width = rounded + "%";
    }
    if (hudMomentumValue) {
      hudMomentumValue.textContent = rounded + "%";
    }
  }

  function updateWindHud() {
    if (hudWindPhase) {
      hudWindPhase.textContent = state.wind.phase === "gust" ? "GUST" : "LULL";
    }
    if (hudWindStrength) {
      hudWindStrength.textContent = Math.round(state.wind.strength) + "%";
    }
  }

  function updateTutorialBanner() {
    if (tutorialBanner) {
      tutorialBanner.hidden = true;
    }
  }

  function updateTutorialProgress() {
    const tut = state.tutorial;
    if (!tut.active || tut.dismissed || state.screen !== "game") {
      return;
    }

    if (tut.step === 0 && tut.usedKeyboard) {
      tut.step = 1;
    } else if (tut.step === 1 && tut.usedMouse) {
      tut.step = 2;
    } else if (
      tut.step === 2 &&
      (state.wind.phase !== tut.initialWindPhase || state.momentum >= 55)
    ) {
      tut.step = 3;
    } else if (
      tut.step === 3 &&
      state.targets.some(function (t) {
        return t.completed;
      })
    ) {
      tut.step = 4;
    } else if (tut.step === 4 && state.isBlueprintCompleted) {
      tut.active = false;
    }

    updateTutorialBanner();
  }

  function buildLevelHazards() {
    const cfg = getLevelConfig();
    const defs = cfg.hazards || [];
    return defs.map(function (h) {
      return {
        x: h.x,
        baseX: h.x,
        y: h.y,
        radius: h.radius,
        speed: h.speed,
        moveAmpX: h.moveAmpX || 0,
        moveSpeed: h.moveSpeed || 0,
        angle: 0
      };
    });
  }

  function resetGameplaySession() {
    state.stageIndex = 0;
    state.stageFlashTimer = 0;
    state.pendingFinalVictory = false;
    state.finalVictoryTimer = 0;
    const cfg = getLevelConfig();
    state.levelTheme = cfg.theme || "workshop";
    state.crankAngle = 0;
    state.prevCrankAngle = 0;
    state.secondaryGearAngle = 0;
    state.momentum = 35;
    state.isStalled = false;
    state.isCollided = false;
    state.stallGraceTimer = 0;
    state.stallFlashTimer = 0;
    state.wind = {
      phase: "lull",
      timer: 0,
      duration: cfg.windLullDuration,
      strength: WIND_LULL_TARGET
    };
    state.stylus = computeStylusPosition(state.crankAngle);
    state.tracePoints = [{ x: state.stylus.x, y: state.stylus.y }];
    state.targets = buildDualTargets();
    state.hazards = buildLevelHazards();
    state.elapsedTime = 0;
    state.score = 0;
    state.completion = 0;
    state.isBlueprintCompleted = false;
    state.tutorial = {
      active: true,
      dismissed: false,
      step: 0,
      usedKeyboard: false,
      usedMouse: false,
      initialWindPhase: "lull"
    };
    if (hudLevelName) {
      hudLevelName.textContent = cfg.name;
    }
    if (state.currentLevel === 1 && window.GearLevel1) {
      window.GearLevel1.reset();
    } else if (state.currentLevel === 2 && window.GearLevel2) {
      window.GearLevel2.reset();
    } else if (state.currentLevel === 3 && window.GearLevel3) {
      window.GearLevel3.reset();
    } else if (state.currentLevel === 4 && window.GearLevel4) {
      window.GearLevel4.reset();
    } else if (state.currentLevel === 5 && window.GearLevel5) {
      window.GearLevel5.reset();
    }
    updateRulesPanelLevelInfo();
    updateTargetCoverage();
    updateMomentumHud();
    updateWindHud();
    updateTimerHud();
    updateScoreHud();
    updateTutorialBanner();
  }

  function checkHazardCollision() {
    if (
      state.screen !== "game" ||
      state.isStalled ||
      state.isCollided ||
      state.isBlueprintCompleted
    ) {
      return false;
    }

    const sx = state.stylus.x;
    const sy = state.stylus.y;

    for (let i = 0; i < state.hazards.length; i++) {
      const h = state.hazards[i];
      const dx = sx - h.x;
      const dy = sy - h.y;
      const threshold = h.radius + STYLUS_RADIUS;
      if (dx * dx + dy * dy <= threshold * threshold) {
        state.isCollided = true;
        input.isDragging = false;
        input.rotateCW = false;
        input.rotateCCW = false;
        playSound("collision");
        showScreen("collision");
        return true;
      }
    }
    return false;
  }

  function updateCrankFromPointer(event) {
    const pos = getCanvasCoords(event);
    const cx = Math.round(canvas.width * 0.5);
    const cy = Math.round(canvas.height * 0.55);
    state.crankAngle = Math.atan2(pos.y - cy, pos.x - cx);
    state.stylus = computeStylusPosition(state.crankAngle);
    recordTracePoint();
    playSound("crank");
    checkHazardCollision();
  }

  function bindEvents() {
    if (buttons.play) {
      buttons.play.addEventListener("click", function () {
        playSound("click");
        launchLevel(1);
      });
    }
    if (buttons.gearCatcher) {
      buttons.gearCatcher.addEventListener("click", function () {
        playSound("click");
        launchGearCatcher();
      });
    }
    if (buttons.playGearCatcherLevel) {
      buttons.playGearCatcherLevel.addEventListener("click", function () {
        playSound("click");
        launchGearCatcher();
      });
    }
    if (buttons.levels) {
      buttons.levels.addEventListener("click", function () {
        playSound("click");
        showScreen("levels");
      });
    }
    if (buttons.levelsBack) {
      buttons.levelsBack.addEventListener("click", function () {
        playSound("click");
        showScreen("menu");
      });
    }
    if (buttons.playLevel1) {
      buttons.playLevel1.addEventListener("click", function () {
        playSound("click");
        launchLevel(1);
      });
    }
    if (buttons.playLevel2) {
      buttons.playLevel2.addEventListener("click", function () {
        if (state.unlockedLevel < 2) {
          return;
        }
        playSound("click");
        launchLevel(2);
      });
    }
    if (buttons.playLevel3) {
      buttons.playLevel3.addEventListener("click", function () {
        if (state.unlockedLevel < 3) {
          return;
        }
        playSound("click");
        launchLevel(3);
      });
    }
    if (buttons.playLevel4) {
      buttons.playLevel4.addEventListener("click", function () {
        if (state.unlockedLevel < 4) {
          return;
        }
        playSound("click");
        launchLevel(4);
      });
    }
    if (buttons.playLevel5) {
      buttons.playLevel5.addEventListener("click", function () {
        if (state.unlockedLevel < 5) {
          return;
        }
        playSound("click");
        launchLevel(5);
      });
    }
    if (buttons.howToPlay) {
      buttons.howToPlay.addEventListener("click", function () {
        playSound("click");
        openGuidedTutorial(1);
      });
    }
    if (buttons.settings) {
      buttons.settings.addEventListener("click", function () {
        playSound("click");
        showScreen("settings");
      });
    }
    if (guidedReplayBtn) {
      guidedReplayBtn.addEventListener("click", function () {
        playSound("click");
        state.guidedStep = 0;
        renderGuidedTutorialStep();
      });
    }
    if (guidedBackBtn) {
      guidedBackBtn.addEventListener("click", function () {
        if (state.guidedStep > 0) {
          playSound("click");
          state.guidedStep -= 1;
          renderGuidedTutorialStep();
        }
      });
    }
    if (guidedNextBtn) {
      guidedNextBtn.addEventListener("click", function () {
        const steps = getTutorialStepsForLevel(state.pendingLevelAfterTutorial || 1);
        if (state.guidedStep < steps.length - 1) {
          playSound("click");
          state.guidedStep += 1;
          renderGuidedTutorialStep();
        }
      });
    }
    if (guidedStartBtn) {
      guidedStartBtn.addEventListener("click", function () {
        playSound("click");
        saveTutorialPreference(true);
        state.currentLevel = state.pendingLevelAfterTutorial || 1;
        resetGameplaySession();
        showScreen("game");
      });
    }
    if (buttons.howToPlayBack) {
      buttons.howToPlayBack.addEventListener("click", function () {
        playSound("click");
        saveTutorialPreference(true);
        state.currentLevel = state.pendingLevelAfterTutorial || 1;
        resetGameplaySession();
        showScreen("game");
      });
    }
    if (buttons.settingsBack) {
      buttons.settingsBack.addEventListener("click", function () {
        showScreen("menu");
      });
    }
    if (buttons.gearLeft) {
      buttons.gearLeft.addEventListener("click", function () {
        if (state.screen !== "game") {
          return;
        }
        playSound("click");
        if (state.mode === "pantograph" && state.currentLevel === 3 && window.GearLevel3) {
          window.GearLevel3.setDiverter(-1);
          return;
        }
        state.gearShift = -1;
      });
    }
    if (buttons.gearRight) {
      buttons.gearRight.addEventListener("click", function () {
        if (state.screen !== "game") {
          return;
        }
        playSound("click");
        if (state.mode === "pantograph" && state.currentLevel === 3 && window.GearLevel3) {
          window.GearLevel3.setDiverter(1);
          return;
        }
        state.gearShift = 1;
      });
    }
    if (buttons.autoPlay) {
      buttons.autoPlay.addEventListener("click", function () {
        if (state.screen !== "game") {
          return;
        }
        playSound("click");
        state.autoPlay = !state.autoPlay;
        buttons.autoPlay.textContent = state.autoPlay ? "AUTO: ON" : "AUTO: OFF";
      });
    }
    if (buttons.pause) {
      buttons.pause.addEventListener("click", function () {
        if (
          state.screen !== "game" ||
          state.isStalled ||
          state.isCollided ||
          state.isBlueprintCompleted
        ) {
          return;
        }
        playSound("click");
        showScreen("paused");
      });
    }
    if (buttons.gameBack) {
      buttons.gameBack.addEventListener("click", function () {
        playSound("click");
        showScreen("menu");
      });
    }
    if (buttons.resume) {
      buttons.resume.addEventListener("click", function () {
        if (state.screen !== "paused") {
          return;
        }
        playSound("click");
        showScreen("game");
      });
    }
    if (buttons.pauseMenu) {
      buttons.pauseMenu.addEventListener("click", function () {
        showScreen("menu");
      });
    }
    if (buttons.stallRestart) {
      buttons.stallRestart.addEventListener("click", function () {
        resetGameplaySession();
        showScreen("game");
      });
    }
    if (buttons.stallMenu) {
      buttons.stallMenu.addEventListener("click", function () {
        showScreen("menu");
      });
    }
    if (buttons.nextLevel) {
      buttons.nextLevel.addEventListener("click", function () {
        if (state.currentLevel >= 5 || state.unlockedLevel < state.currentLevel + 1) {
          return;
        }
        playSound("click");
        state.currentLevel += 1;
        resetGameplaySession();
        showScreen("game");
      });
    }
    if (buttons.levelReplay) {
      buttons.levelReplay.addEventListener("click", function () {
        resetGameplaySession();
        showScreen("game");
      });
    }
    if (buttons.levelMenu) {
      buttons.levelMenu.addEventListener("click", function () {
        showScreen("menu");
      });
    }
    if (buttons.collisionRetry) {
      buttons.collisionRetry.addEventListener("click", function () {
        resetGameplaySession();
        showScreen("game");
      });
    }
    if (buttons.collisionMenu) {
      buttons.collisionMenu.addEventListener("click", function () {
        showScreen("menu");
      });
    }
    if (buttons.gcEndAction) {
      buttons.gcEndAction.addEventListener("click", function () {
        playSound("click");
        if (state.mode === "gearCatcher") {
          launchGearCatcher();
        } else {
          resetGameplaySession();
          showScreen("game");
        }
      });
    }
    if (buttons.gcEndMenu) {
      buttons.gcEndMenu.addEventListener("click", function () {
        playSound("click");
        showScreen("menu");
      });
    }
    if (tutorialSkipBtn) {
      tutorialSkipBtn.addEventListener("click", function () {
        playSound("click");
        state.tutorial.dismissed = true;
        updateTutorialBanner();
      });
    }
    if (soundToggleBtn) {
      soundToggleBtn.addEventListener("click", function () {
        if (window.Sound) {
          window.Sound.toggle();
          updateSoundToggleUi();
          playSound("click");
        }
      });
    }

    window.addEventListener("keydown", function (event) {
      if (state.screen !== "game" || state.isStalled || state.isCollided) {
        return;
      }
      if (state.mode === "gearCatcher" && event.code === "Space") {
        event.preventDefault();
        if (!event.repeat && window.GearCatcher) {
          window.GearCatcher.toggleClaw();
          playSound("click");
        }
        return;
      }
      if (state.mode === "pantograph" && state.currentLevel === 2 && event.code === "Space") {
        event.preventDefault();
        if (!event.repeat && window.GearLevel2) {
          window.GearLevel2.toggleClaw();
          playSound("click");
        }
        return;
      }
      if (state.mode === "pantograph" && state.currentLevel === 5 && window.GearLevel5) {
        if (event.code === "Space") {
          event.preventDefault();
          if (!event.repeat) {
            window.GearLevel5.handleAction();
            playSound("click");
          }
          return;
        }
        if (event.code === "KeyQ" || event.code === "ArrowUp") {
          window.GearLevel5.setDiverter(-1);
          playSound("click");
          return;
        }
        if (event.code === "KeyE" || event.code === "ArrowDown") {
          window.GearLevel5.setDiverter(1);
          playSound("click");
          return;
        }
      }
      if (state.mode === "pantograph" && state.currentLevel === 4 && event.code === "Space") {
        event.preventDefault();
        if (!event.repeat && window.GearLevel4) {
          window.GearLevel4.releaseObject();
          playSound("click");
        }
        return;
      }
      if (state.mode === "pantograph" && state.currentLevel === 3 && window.GearLevel3) {
        if (event.code === "KeyQ" || event.code === "ArrowUp") {
          window.GearLevel3.setDiverter(-1);
          playSound("click");
          return;
        }
        if (event.code === "KeyE" || event.code === "ArrowDown") {
          window.GearLevel3.setDiverter(1);
          playSound("click");
          return;
        }
      }
      if (event.code === "KeyQ" || event.code === "ArrowUp") {
        state.gearShift = -1;
        playSound("click");
      } else if (event.code === "KeyE" || event.code === "ArrowDown") {
        state.gearShift = 1;
        playSound("click");
      } else if (event.code === "ArrowRight" || event.code === "KeyD") {
        input.rotateCW = true;
        state.tutorial.usedKeyboard = true;
      } else if (event.code === "ArrowLeft" || event.code === "KeyA") {
        input.rotateCCW = true;
        state.tutorial.usedKeyboard = true;
      }
    });

    window.addEventListener("keyup", function (event) {
      if (state.mode === "pantograph" && state.currentLevel === 5 && window.GearLevel5) {
        if (event.code === "Space") {
          event.preventDefault();
          if (!event.repeat) {
            window.GearLevel5.handleAction();
            playSound("click");
          }
          return;
        }
        if (event.code === "KeyQ" || event.code === "ArrowUp") {
          window.GearLevel5.setDiverter(-1);
          playSound("click");
          return;
        }
        if (event.code === "KeyE" || event.code === "ArrowDown") {
          window.GearLevel5.setDiverter(1);
          playSound("click");
          return;
        }
      }
      if (state.mode === "pantograph" && state.currentLevel === 4 && event.code === "Space") {
        event.preventDefault();
        if (!event.repeat && window.GearLevel4) {
          window.GearLevel4.releaseObject();
          playSound("click");
        }
        return;
      }
      if (state.mode === "pantograph" && state.currentLevel === 3 && window.GearLevel3) {
        if (event.code === "KeyQ" || event.code === "ArrowUp") {
          window.GearLevel3.setDiverter(-1);
          playSound("click");
          return;
        }
        if (event.code === "KeyE" || event.code === "ArrowDown") {
          window.GearLevel3.setDiverter(1);
          playSound("click");
          return;
        }
      }
      if (event.code === "KeyQ" || event.code === "ArrowUp") {
        state.gearShift = -1;
        playSound("click");
      } else if (event.code === "KeyE" || event.code === "ArrowDown") {
        state.gearShift = 1;
        playSound("click");
      } else if (event.code === "ArrowRight" || event.code === "KeyD") {
        input.rotateCW = false;
      } else if (event.code === "ArrowLeft" || event.code === "KeyA") {
        input.rotateCCW = false;
      }
    });

    window.addEventListener("blur", function () {
      input.rotateCW = false;
      input.rotateCCW = false;
      input.isDragging = false;
    });

    canvas.addEventListener("mousedown", function (event) {
      if (state.screen !== "game" || state.isStalled || state.isCollided) {
        return;
      }
      if (state.mode === "gearCatcher") {
        if (window.GearCatcher) {
          window.GearCatcher.toggleClaw();
          playSound("click");
        }
        return;
      }
      if (state.mode === "pantograph" && state.currentLevel === 5) {
        if (window.GearLevel5) {
          window.GearLevel5.handleAction();
          playSound("click");
        }
        return;
      }
      if (state.mode === "pantograph" && state.currentLevel === 4) {
        if (window.GearLevel4) {
          window.GearLevel4.releaseObject();
          playSound("click");
        }
        return;
      }
      if (state.mode === "pantograph" && state.currentLevel === 2) {
        if (window.GearLevel2) {
          window.GearLevel2.toggleClaw();
          playSound("click");
        }
        return;
      }
      input.isDragging = true;
      state.tutorial.usedMouse = true;
      updateCrankFromPointer(event);
    });

    window.addEventListener("mousemove", function (event) {
      if (!input.isDragging || state.screen !== "game" || state.isStalled || state.isCollided) {
        return;
      }
      updateCrankFromPointer(event);
    });

    window.addEventListener("mouseup", function () {
      input.isDragging = false;
    });
  }

  function update(dt) {
    if (state.screen === "stalled") {
      state.stallFlashTimer += dt;
      return;
    }

    if (state.screen !== "game" || state.isStalled || state.isCollided) {
      return;
    }

    if (state.mode === "gearCatcher") {
      if (window.GearCatcher) {
        const result = window.GearCatcher.update(dt, input);
        if (result === "won" || result === "lost") {
          const stats = window.GearCatcher.getStats();
          if (result === "won") {
            if (gcEndEyebrow) gcEndEyebrow.textContent = "OBJECTIVE COMPLETE";
            if (gcEndTitle) gcEndTitle.textContent = "GEAR CATCHER COMPLETED";
            if (gcEndStats) {
              gcEndStats.textContent =
                "SCORE: " + stats.score + "  //  DELIVERED: " + stats.delivered + "/5";
            }
            if (buttons.gcEndAction) buttons.gcEndAction.textContent = "PLAY AGAIN";
            playSound("levelComplete");
          } else {
            if (gcEndEyebrow) gcEndEyebrow.textContent = "MISS LIMIT REACHED";
            if (gcEndTitle) gcEndTitle.textContent = "GAME OVER";
            if (gcEndStats) {
              gcEndStats.textContent =
                "SCORE: " +
                stats.score +
                "  //  DELIVERED: " +
                stats.delivered +
                "/5  //  MISSED: " +
                stats.missed +
                "/5";
            }
            if (buttons.gcEndAction) buttons.gcEndAction.textContent = "TRY AGAIN";
            playSound("stall");
          }
          showScreen("gcEnd");
        }
      }
      return;
    }

    if (state.mode === "pantograph" && state.currentLevel === 1 && window.GearLevel1) {
      state.elapsedTime += dt;
      updateTimerHud();
      const res = window.GearLevel1.update(dt, input);
      state.score = window.GearLevel1.getScore();
      updateScoreHud();
      if (res === "won") {
        playSound("levelComplete");
        if (state.unlockedLevel < 2) {
          state.unlockedLevel = 2;
        }
        state.level2Unlocked = true;
        if (state.score > (state.bestScores[1] || 0)) {
          state.bestScores[1] = state.score;
        }
        saveProgress();
        updateMenuUnlockUi();
        if (buttons.nextLevel) buttons.nextLevel.hidden = false;
        if (levelCompleteTitle) levelCompleteTitle.textContent = "LEVEL COMPLETE";
        if (levelCompleteStats) {
          levelCompleteStats.textContent =
            "SCORE: " + state.score + "  //  TIME: " + formatTimeMMSS(state.elapsedTime);
        }
        if (levelCompleteBest) {
          levelCompleteBest.textContent = "BEST SCORE (LVL 1): " + (state.bestScores[1] || 0);
        }
        showScreen("levelComplete");
      } else if (res === "lost") {
        playSound("stall");
        if (gcEndEyebrow) gcEndEyebrow.textContent = "OVERHEAT LIMIT REACHED";
        if (gcEndTitle) gcEndTitle.textContent = "GEAR FAILURE";
        if (gcEndStats) {
          gcEndStats.textContent = "SCORE: " + state.score + "  //  OVERHEATS: 1/1";
        }
        if (buttons.gcEndAction) {
          buttons.gcEndAction.textContent = "TRY AGAIN";
          buttons.gcEndAction.onclick = function () {
            playSound("click");
            resetGameplaySession();
            showScreen("game");
          };
        }
        showScreen("gcEnd");
      }
      return;
    }

    if (state.mode === "pantograph" && state.currentLevel === 2 && window.GearLevel2) {
      state.elapsedTime += dt;
      updateTimerHud();
      const res = window.GearLevel2.update(dt, input);
      const stats = window.GearLevel2.getStats();
      state.score = stats.score;
      updateScoreHud();
      if (res === "won") {
        playSound("levelComplete");
        if (state.unlockedLevel < 3) {
          state.unlockedLevel = 3;
        }
        if (state.score > (state.bestScores[2] || 0)) {
          state.bestScores[2] = state.score;
        }
        saveProgress();
        updateMenuUnlockUi();
        if (buttons.nextLevel) buttons.nextLevel.hidden = false;
        if (levelCompleteTitle) levelCompleteTitle.textContent = "LEVEL COMPLETE";
        if (levelCompleteStats) {
          levelCompleteStats.textContent =
            "SCORE: " + state.score + "  //  DELIVERED: " + stats.delivered + "/5";
        }
        if (levelCompleteBest) {
          levelCompleteBest.textContent = "BEST SCORE (LVL 2): " + (state.bestScores[2] || 0);
        }
        showScreen("levelComplete");
      } else if (res === "lost") {
        playSound("stall");
        if (gcEndEyebrow) gcEndEyebrow.textContent = "MISS LIMIT REACHED";
        if (gcEndTitle) gcEndTitle.textContent = "GAME OVER";
        if (gcEndStats) {
          gcEndStats.textContent =
            "SCORE: " + stats.score + "  //  DELIVERED: " + stats.delivered + "/5  //  MISSED: " + stats.missed + "/5";
        }
        if (buttons.gcEndAction) buttons.gcEndAction.textContent = "TRY AGAIN";
        showScreen("gcEnd");
      }
      return;
    }

    if (state.mode === "pantograph" && state.currentLevel === 3 && window.GearLevel3) {
      state.elapsedTime += dt;
      updateTimerHud();
      const res = window.GearLevel3.update(dt, input);
      const stats = window.GearLevel3.getStats();
      state.score = stats.score;
      updateScoreHud();
      if (res === "won") {
        playSound("levelComplete");
        if (state.unlockedLevel < 4) {
          state.unlockedLevel = 4;
        }
        if (state.score > (state.bestScores[3] || 0)) {
          state.bestScores[3] = state.score;
        }
        saveProgress();
        updateMenuUnlockUi();
        if (buttons.nextLevel) buttons.nextLevel.hidden = false;
        if (levelCompleteTitle) levelCompleteTitle.textContent = "LEVEL COMPLETE";
        if (levelCompleteStats) {
          levelCompleteStats.textContent =
            "SCORE: " + state.score + "  //  TIME: " + formatTimeMMSS(state.elapsedTime);
        }
        if (levelCompleteBest) {
          levelCompleteBest.textContent = "BEST SCORE (LVL 3): " + (state.bestScores[3] || 0);
        }
        showScreen("levelComplete");
      } else if (res === "lost") {
        playSound("stall");
        if (gcEndEyebrow) gcEndEyebrow.textContent = "MISS LIMIT REACHED";
        if (gcEndTitle) gcEndTitle.textContent = "GAME OVER";
        if (gcEndStats) {
          gcEndStats.textContent =
            "SCORE: " + stats.score + "  //  MISSED: " + stats.missed + "/5";
        }
        if (buttons.gcEndAction) buttons.gcEndAction.textContent = "TRY AGAIN";
        showScreen("gcEnd");
      }
      return;
    }

    if (state.mode === "pantograph" && state.currentLevel === 4 && window.GearLevel4) {
      state.elapsedTime += dt;
      updateTimerHud();
      const res = window.GearLevel4.update(dt, input);
      const stats = window.GearLevel4.getStats();
      state.score = stats.score;
      updateScoreHud();
      if (res === "won") {
        playSound("levelComplete");
        if (state.unlockedLevel < 5) {
          state.unlockedLevel = 5;
        }
        if (state.score > (state.bestScores[4] || 0)) {
          state.bestScores[4] = state.score;
        }
        saveProgress();
        updateMenuUnlockUi();
        if (buttons.nextLevel) buttons.nextLevel.hidden = false;
        if (levelCompleteTitle) levelCompleteTitle.textContent = "LEVEL COMPLETE";
        if (levelCompleteStats) {
          levelCompleteStats.textContent =
            "SCORE: " + state.score + "  //  TIME: " + formatTimeMMSS(state.elapsedTime);
        }
        if (levelCompleteBest) {
          levelCompleteBest.textContent = "BEST SCORE (LVL 4): " + (state.bestScores[4] || 0);
        }
        showScreen("levelComplete");
      } else if (res === "lost") {
        playSound("stall");
        if (gcEndEyebrow) gcEndEyebrow.textContent = "FAILURE LIMIT REACHED";
        if (gcEndTitle) gcEndTitle.textContent = "GAME OVER";
        if (gcEndStats) {
          gcEndStats.textContent =
            "SCORE: " + stats.score + "  //  FAILED: " + stats.failed + "/5";
        }
        if (buttons.gcEndAction) buttons.gcEndAction.textContent = "TRY AGAIN";
        showScreen("gcEnd");
      }
      return;
    }

    if (state.mode === "pantograph" && state.currentLevel === 5 && window.GearLevel5) {
      state.elapsedTime += dt;
      updateTimerHud();
      const res = window.GearLevel5.update(dt, input);
      const stats = window.GearLevel5.getStats();
      state.score = stats.score;
      updateScoreHud();
      if (res === "stage") {
        playSound("target");
      } else if (res === "won") {
        playSound("levelComplete");
        if (state.score > (state.bestScores[5] || 0)) {
          state.bestScores[5] = state.score;
        }
        saveProgress();
        updateMenuUnlockUi();
        if (buttons.nextLevel) buttons.nextLevel.hidden = true;
        if (levelCompleteTitle) levelCompleteTitle.textContent = "CAMPAIGN COMPLETE";
        if (levelCompleteStats) {
          levelCompleteStats.textContent =
            "SCORE: " + state.score + "  //  TIME: " + formatTimeMMSS(state.elapsedTime);
        }
        if (levelCompleteBest) {
          levelCompleteBest.textContent = "BEST SCORE (LVL 5): " + (state.bestScores[5] || 0);
        }
        showScreen("levelComplete");
      } else if (res === "lost") {
        playSound("stall");
        if (gcEndEyebrow) gcEndEyebrow.textContent = "STAGE FAILED";
        if (gcEndTitle) gcEndTitle.textContent = "GAME OVER";
        if (gcEndStats) {
          gcEndStats.textContent = "SCORE: " + stats.score + "  //  STAGE: " + (stats.stageIndex + 1) + "/4";
        }
        if (buttons.gcEndAction) buttons.gcEndAction.textContent = "TRY AGAIN";
        showScreen("gcEnd");
      }
      return;
    }

    if (state.stageFlashTimer > 0) {
      state.stageFlashTimer = Math.max(0, state.stageFlashTimer - dt);
    }

    if (state.pendingFinalVictory) {
      state.finalVictoryTimer -= dt;
      if (state.finalVictoryTimer <= 0) {
        state.pendingFinalVictory = false;
        showScreen("levelComplete");
      }
      return;
    }

    if (!state.isBlueprintCompleted) {
      state.elapsedTime += dt;
      updateTimerHud();
    }

    if (state.autoPlay) {
      if (state.targets[0] && state.targets[0].completed && state.targets[1] && !state.targets[1].completed) {
        state.gearShift = 1;
      } else if (state.targets[1] && state.targets[1].completed && state.targets[0] && !state.targets[0].completed) {
        state.gearShift = -1;
      }
      state.crankAngle = (state.crankAngle + state.crankSpeed * dt) % (Math.PI * 2);
      state.stylus = computeStylusPosition(state.crankAngle);
      recordTracePoint();
    } else if (!input.isDragging) {
      const dir = (input.rotateCW ? 1 : 0) - (input.rotateCCW ? 1 : 0);
      if (dir !== 0) {
        state.crankAngle = (state.crankAngle + dir * state.crankSpeed * dt) % (Math.PI * 2);
        state.stylus = computeStylusPosition(state.crankAngle);
        recordTracePoint();
      }
    }

    const cfg = getLevelConfig();
    state.wind.timer += dt;
    if (state.wind.timer >= state.wind.duration) {
      state.wind.timer = 0;
      if (state.wind.phase === "lull") {
        state.wind.phase = "gust";
        state.wind.duration = cfg.windGustDuration;
      } else {
        state.wind.phase = "lull";
        state.wind.duration = cfg.windLullDuration;
      }
    }

    const windTarget = state.wind.phase === "gust" ? WIND_GUST_TARGET : WIND_LULL_TARGET;
    state.wind.strength += (windTarget - state.wind.strength) * Math.min(1, dt * 2.5);
    state.wind.strength = Math.min(100, Math.max(0, state.wind.strength));

    const angleDelta = Math.abs(state.crankAngle - state.prevCrankAngle);
    state.prevCrankAngle = state.crankAngle;
    state.secondaryGearAngle = state.crankAngle * GEAR_RATIO;

    const windBoost =
      state.wind.phase === "gust" ? cfg.windBoostRate * (state.wind.strength / 100) * dt : 0;

    const heatPenalty = cfg.heatPressureRate
      ? Math.min(8, state.elapsedTime * cfg.heatPressureRate)
      : 0;
    const effectiveDecay = cfg.momentumDecay + heatPenalty;

    if (angleDelta > 0.0005) {
      state.momentum = Math.min(100, state.momentum + MOMENTUM_GAIN_RATE * dt + windBoost);
      if (state.autoPlay) {
      if (state.targets[0] && state.targets[0].completed && state.targets[1] && !state.targets[1].completed) {
        state.gearShift = 1;
      } else if (state.targets[1] && state.targets[1].completed && state.targets[0] && !state.targets[0].completed) {
        state.gearShift = -1;
      }
      state.crankAngle = (state.crankAngle + state.crankSpeed * dt) % (Math.PI * 2);
      state.stylus = computeStylusPosition(state.crankAngle);
      recordTracePoint();
    } else if (!input.isDragging) {
        playSound("crank");
      }
    } else {
      state.momentum = Math.max(0, Math.min(100, state.momentum - effectiveDecay * dt + windBoost));
    }

    if (state.momentum <= 0) {
      state.stallGraceTimer += dt;
      if (
        state.stallGraceTimer >= STALL_GRACE_DURATION &&
        !state.isStalled &&
        !state.isCollided &&
        !state.isBlueprintCompleted
      ) {
        state.isStalled = true;
        state.stallFlashTimer = 0;
        clearInputs();
        playSound("stall");
        showScreen("stalled");
      }
    } else {
      state.stallGraceTimer = 0;
    }

    if (cfg.movingTargets && !state.isBlueprintCompleted) {
      const offsetY = Math.sin(state.elapsedTime * 1.6) * 14;
      for (let t = 0; t < state.targets.length; t++) {
        const target = state.targets[t];
        const dir = t === 0 ? 1 : -1;
        target.cy = target.baseCy + offsetY * dir;
        target.samples = buildTargetSamples(target.cx, target.cy, target.radius, target.shape);
      }
    }

    for (let i = 0; i < state.hazards.length; i++) {
      const h = state.hazards[i];
      h.angle = (h.angle + h.speed * dt) % (Math.PI * 2);
      if (h.moveAmpX) {
        h.x = h.baseX + Math.sin(state.elapsedTime * h.moveSpeed) * h.moveAmpX;
      }
    }

    if (checkHazardCollision()) {
      return;
    }

    updateMomentumHud();
    updateWindHud();
    updateTutorialProgress();
  }

  function loop(timestamp) {
    if (lastTimestamp === null) {
      lastTimestamp = timestamp;
    }
    const rawDt = (timestamp - lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), 0.05);
    lastTimestamp = timestamp;

    update(dt);
    window.Renderer.renderFrame(ctx, canvas.width, canvas.height, state);
    animationFrameId = window.requestAnimationFrame(loop);
  }

  function start() {
    loadProgress();
    loadTutorialPreference();
    bindEvents();
    updateMenuUnlockUi();
    updateSoundToggleUi();
    showScreen("menu");
    lastTimestamp = null;

    if (animationFrameId !== null) {
      window.cancelAnimationFrame(animationFrameId);
    }
    animationFrameId = window.requestAnimationFrame(loop);
  }

  start();
})();
