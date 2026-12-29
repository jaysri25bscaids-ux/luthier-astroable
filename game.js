/* Luthier's Bench — 2D HTML5 Canvas Acoustic Workshop Game */
(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const workshop = new window.WorkshopBackground();
  const audio = new window.AcousticAudio();

  // DOM Elements
  const hud = document.getElementById("hud");
  const freeplayBar = document.getElementById("freeplayBar");
  const titleOverlay = document.getElementById("titleOverlay");
  const resultsOverlay = document.getElementById("resultsOverlay");

  const scoreVal = document.getElementById("scoreVal");
  const comboVal = document.getElementById("comboVal");
  const accVal = document.getElementById("accVal");
  const songTitle = document.getElementById("songTitle");
  const progressFill = document.getElementById("progressFill");

  const muteBtn = document.getElementById("muteBtn");
  const freeplayMuteBtn = document.getElementById("freeplayMuteBtn");

  // String metadata: E2, A2, D3, G3, B3, E4
  const STRINGS = [
    { key: "A", alt: "1", note: "E2", thickness: 3.8, color: "#e5c08b" },
    { key: "S", alt: "2", note: "A2", thickness: 3.2, color: "#e9c998" },
    { key: "D", alt: "3", note: "D3", thickness: 2.6, color: "#edd3a8" },
    { key: "J", alt: "4", note: "G3", thickness: 2.1, color: "#f0ddbe" },
    { key: "K", alt: "5", note: "B3", thickness: 1.7, color: "#f4e7d0" },
    { key: "L", alt: "6", note: "E4", thickness: 1.35, color: "#faf1e2" },
  ];

  const KEY_TO_STRING = {
    a: 0, "1": 0,
    s: 1, "2": 1,
    d: 2, "3": 2,
    j: 3, "4": 3,
    k: 4, "5": 4,
    l: 5, "6": 5,
  };

  // Musical acoustic pieces (arpeggiated chord progressions)
  const SONGS = {
    waltz: {
      title: "Spruce Waltz",
      bpm: 88,
      leadIn: 1.6,
      travelTime: 2.1,
      pattern: [
        // Warm Em -> C -> G -> D acoustic waltz (3/4 feel)
        [0, 3, 4], [5, 4, 3],
        [1, 3, 4], [5, 4, 3],
        [0, 2, 3], [4, 3, 2],
        [2, 3, 4], [5, 4, 3],
        [0, 3, 5], [4, 3, 2],
        [1, 2, 4], [5, 4, 2],
        [0, 3, 4], [5, 3, 1],
        [0, 2, 3, 4, 5],
      ],
      semitones: [0, 0, 0, 0, 0, 0, 2, 2, 0, 0, 0, 0, 0, 0, 0],
    },
    morning: {
      title: "Cedar Morning",
      bpm: 112,
      leadIn: 1.4,
      travelTime: 1.75,
      pattern: [
        [0, 2, 3, 4], [5, 4, 3, 2],
        [1, 2, 3, 5], [4, 3, 2, 3],
        [0, 2, 4, 5], [4, 2, 3, 4],
        [2, 3, 4, 5], [4, 3, 2, 0],
        [1, 3, 4, 5], [3, 2, 1, 2],
        [0, 2, 3, 5], [4, 3, 5, 4],
        [1, 2, 4, 5], [3, 4, 2, 0],
        [0, 1, 2, 3, 4, 5],
      ],
      semitones: [0, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    master: {
      title: "Master Luthier",
      bpm: 138,
      leadIn: 1.2,
      travelTime: 1.45,
      pattern: [
        [0, 2, 3, 5, 4, 3], [1, 3, 4, 5, 3, 2],
        [0, 1, 2, 4, 5, 4], [2, 3, 5, 4, 3, 2],
        [0, 3, 2, 4, 3, 5], [1, 2, 4, 3, 5, 4],
        [0, 2, 5, 3, 4, 2], [2, 4, 3, 5, 4, 1],
        [0, 2, 3, 4, 5, 4], [1, 3, 5, 4, 2, 3],
        [0, 3, 4, 5, 3, 2], [2, 3, 4, 5, 4, 3],
        [0, 1, 2, 3, 4, 5],
      ],
      semitones: [0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0],
    },
    grand: {
      title: "Grand Observatory",
      bpm: 152,
      leadIn: 1.0,
      travelTime: 1.28,
      pattern: [
        [0, 2, 4, 5, 3, 1], [1, 3, 5, 4, 2, 0],
        [0, 3, 5, 2, 4, 1], [2, 5, 4, 3, 1, 0],
        [0, 2, 3, 5, 4, 3], [1, 4, 5, 3, 2, 4],
        [0, 3, 2, 5, 4, 1], [2, 4, 3, 5, 4, 2],
        [0, 1, 2, 3, 4, 5],
      ],
      semitones: [0, 2, 0, 3, 0, 2, 0, 0, 0],
    },
    ultimate: {
      title: "Ultimate Precision",
      bpm: 162,
      leadIn: 0.9,
      travelTime: 1.15,
      pattern: [
        [0, 3, 5, 2, 4, 1], [1, 4, 2, 5, 3, 0],
        [0, 2, 4, 5, 3, 1], [2, 5, 1, 4, 0, 3],
        [0, 3, 2, 5, 4, 1], [1, 5, 4, 2, 3, 0],
        [0, 1, 2, 3, 4, 5],
      ],
      semitones: [0, 2, 3, 0, 2, 0, 0],
    },
  };

  // Game state
  let mode = "title"; // "title" | "playing" | "freeplay" | "results"
  let activeSongKey = "waltz";
  let songNotes = [];
  let songDuration = 1;
  let songStartTime = 0;

  let score = 0;
  let combo = 0;
  let bestCombo = 0;
  let perfectCount = 0;
  let goodCount = 0;
  let missCount = 0;

  // Visual state
  let dpr = 1;
  let width = 1;
  let height = 1;
  let stringVib = [0, 0, 0, 0, 0, 0];
  let stringFlash = [0, 0, 0, 0, 0, 0];
  let particles = [];
  let popups = [];
  let isPointerDown = false;
  let lastHoveredString = -1;

  // Player animation state (P1: Luthier / A S D, P2: Apprentice / J K L)
  let playerPulse = [0, 0];
  let playerScore = [0, 0];

  // Realistic brass astrolabe soundbars state
  const BAR_COUNT = 24;
  let soundbarLevels = new Float32Array(BAR_COUNT);
  let soundbarPeaks = new Float32Array(BAR_COUNT);

  // Rotating astrolabe altitude rings with smooth alignment controls
  const altitudeRings = [
    { name: "ALTITUDE", angle: 0.42, target: 0.42, vel: 0, autoSpeed: 0.08, radiusOffset: 42, width: 6 },
    { name: "AZIMUTH", angle: -0.68, target: -0.68, vel: 0, autoSpeed: -0.11, radiusOffset: 56, width: 4.5 },
    { name: "HORIZON", angle: 1.05, target: 1.05, vel: 0, autoSpeed: 0.05, radiusOffset: 69, width: 3.5 },
  ];
  let activeRingIdx = 0;
  let heldRotate = 0; // -1 left (Q/ArrowLeft), +1 right (E/ArrowRight)
  let ringAlignment = 0;

  // Star targets & basic triangulation mechanics
  const LEVEL_STAR_GOAL = 5;
  const LEVEL2_STAR_GOAL = 8;
  const LEVEL2_TIME_LIMIT = 60; // seconds
  const LEVEL3_STAR_GOAL = 10;
  const LEVEL3_TIME_LIMIT = 90; // seconds
  const LEVEL4_STAR_GOAL = 12;
  const LEVEL4_TIME_LIMIT = 75; // seconds
  const ULTIMATE_TIME_LIMIT = 45; // seconds
  let levelTimer = 0;
  let stars = [];
  let lockedStars = 0;
  let triangulateFlash = 0;
  let lastLockedStar = null;

  // Temperature expansion & contraction system (ideal: 21°C)
  let workshopTemp = 21.0; // °C (range 10°C - 36°C)
  let heldTemp = 0; // -1 cooler ([ / -), +1 warmer (] / +)
  let thermalScale = 1.0; // smooth expansion/contraction factor around 1.0

  // Dissonant string-tension obstacles (time remaining per string)
  let dissonantTimers = [0, 0, 0, 0, 0, 0];
  let nextDissonantSpawn = 4.5;

  // Moving brass string barrier / collision obstacle
  let barrier = {
    xNorm: 0.5, // 0..1 across fretboard width
    width: 64,
    dir: 1,
    speed: 0.34,
  };

  function spawnStarTarget() {
    stars.push({
      nx: 0.24 + Math.random() * 0.52, // normalized X across upper workshop sky
      ny: 0.14 + Math.random() * 0.22, // normalized Y in upper workshop dome
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.012 + Math.random() * 0.016),
      vy: (Math.random() > 0.5 ? 1 : -1) * (0.005 + Math.random() * 0.009),
      r: 7 + Math.random() * 3,
      phase: Math.random() * Math.PI * 2,
      name: ["VEGA", "ALTAIR", "DENEB", "POLARIS", "RIGEL", "CAPELLA"][Math.floor(Math.random() * 6)],
    });
  }

  function getBearingLabel(deg) {
    const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
    return dirs[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
  }

  function initStars() {
    stars = [];
    const count = activeSongKey === "grand" ? 5 : activeSongKey === "master" ? 4 : 3;
    for (let i = 0; i < count; i++) spawnStarTarget();
  }

  // Layout cache
  let layout = {};

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const benchY = height * 0.68;
    const laneTop = Math.max(82, height * 0.16);
    const strikeY = Math.min(height - 110, benchY + (height - benchY) * 0.42);
    const bridgeY = strikeY + Math.min(72, height * 0.085);
    const neckWidthTop = Math.min(340, width * 0.56);
    const neckWidthBottom = Math.min(440, width * 0.68);

    layout = {
      benchY,
      centerX: width * 0.5,
      laneTop,
      strikeY,
      bridgeY,
      neckWidthTop,
      neckWidthBottom,
      stringTopXs: [],
      stringStrikeXs: [],
    };

    for (let i = 0; i < 6; i++) {
      const t = i / 5 - 0.5;
      layout.stringTopXs.push(layout.centerX + t * (neckWidthTop * 0.82));
      layout.stringStrikeXs.push(layout.centerX + t * (neckWidthBottom * 0.74));
    }
  }

  function getStringXAtY(index, y) {
    const progress = (y - layout.laneTop) / Math.max(1, layout.strikeY - layout.laneTop);
    const clamped = Math.max(0, Math.min(1.25, progress));
    return (
      layout.stringTopXs[index] +
      (layout.stringStrikeXs[index] - layout.stringTopXs[index]) * clamped
    );
  }

  function buildSongChart(songKey) {
    const song = SONGS[songKey];
    const beatSec = 60 / song.bpm;
    const notes = [];
    let t = song.leadIn;

    song.pattern.forEach((group, gIdx) => {
      const semitone = song.semitones[gIdx % song.semitones.length] || 0;
      const isFinalChord = gIdx === song.pattern.length - 1;
      if (isFinalChord) {
        group.forEach((sIdx, i) => {
          notes.push({
            string: sIdx,
            time: t + i * 0.045,
            semitone,
            hit: false,
            missed: false,
          });
        });
        t += beatSec * 3.0;
      } else {
        group.forEach((sIdx) => {
          notes.push({
            string: sIdx,
            time: t,
            semitone,
            hit: false,
            missed: false,
          });
          t += beatSec * 0.5;
        });
        t += beatSec * 0.25;
      }
    });

    return {
      notes,
      duration: t + 1.4,
      travelTime: song.travelTime,
      title: song.title,
    };
  }

  function updateMuteIcons() {
    const icon = audio.muted ? "🔇" : "🔊";
    muteBtn.textContent = icon;
    freeplayMuteBtn.textContent = icon;
  }

  function startSong(songKey) {
    audio.ensureContext();
    activeSongKey = songKey;
    const chart = buildSongChart(songKey);
    songNotes = chart.notes;
    songDuration = chart.duration;
    songTitle.textContent = chart.title;

    score = 0;
    combo = 0;
    bestCombo = 0;
    perfectCount = 0;
    goodCount = 0;
    missCount = 0;
    lockedStars = 0;
    levelTimer = songKey === "morning" ? LEVEL2_TIME_LIMIT : songKey === "master" ? LEVEL3_TIME_LIMIT : songKey === "grand" ? LEVEL4_TIME_LIMIT : songKey === "ultimate" ? ULTIMATE_TIME_LIMIT : 0;
    initStars();
    particles = [];
    popups = [];
    stringVib = [0, 0, 0, 0, 0, 0];
    stringFlash = [0, 0, 0, 0, 0, 0];
    dissonantTimers = [0, 0, 0, 0, 0, 0];
    nextDissonantSpawn = 4.5;
    playerPulse = [0, 0];
    playerScore = [0, 0];

    songStartTime = performance.now() / 1000;
    mode = "playing";

    titleOverlay.classList.add("hidden");
    resultsOverlay.classList.add("hidden");
    freeplayBar.classList.add("hidden");
    hud.classList.remove("hidden");
    updateHud();
  }

  function startFreePlay() {
    audio.ensureContext();
    mode = "freeplay";
    songNotes = [];
    particles = [];
    popups = [];
    titleOverlay.classList.add("hidden");
    resultsOverlay.classList.add("hidden");
    hud.classList.add("hidden");
    freeplayBar.classList.remove("hidden");
  }

  function showMenu() {
    mode = "title";
    hud.classList.add("hidden");
    freeplayBar.classList.add("hidden");
    resultsOverlay.classList.add("hidden");
    titleOverlay.classList.remove("hidden");
  }

  function finishSong(victory = false, reason = "") {
    mode = "results";
    hud.classList.add("hidden");
    resultsOverlay.classList.remove("hidden");

    const total = Math.max(1, perfectCount + goodCount + missCount);
    const acc = Math.round(((perfectCount + goodCount * 0.65) / total) * 100);
    const isLevel2 = activeSongKey === "morning";
    const isLevel3 = activeSongKey === "master";
    const isLevel4 = activeSongKey === "grand";
    const isUltimate = activeSongKey === "ultimate";
    const starGoal = (isLevel4 || isUltimate) ? LEVEL4_STAR_GOAL : isLevel3 ? LEVEL3_STAR_GOAL : isLevel2 ? LEVEL2_STAR_GOAL : LEVEL_STAR_GOAL;
    const isWin = victory || lockedStars >= starGoal;

    let rank = "Apprentice";
    let sub = reason === "timeout"
      ? "Time expired before all star targets were locked."
      : `Keep practicing — align the brass rings and lock ${starGoal} stars.`;
    if (isWin) {
      rank = acc >= 85 ? "★★★ Grand Astronomer" : "★★☆ Astrolabe Tuner";
      sub = isUltimate
        ? `Ultimate Precision Complete! Finished with ${Math.ceil(levelTimer)}s left.`
        : isLevel4
        ? `Level 4 Complete! Grand Observatory mastered with ${Math.ceil(levelTimer)}s left.`
        : isLevel3
        ? `Level 3 Complete! Interconnected constellation solved with ${Math.ceil(levelTimer)}s left.`
        : isLevel2
        ? `Level 2 Complete! All ${starGoal} stars locked with ${Math.ceil(levelTimer)}s left.`
        : `Level 1 Complete! All ${starGoal} star targets triangulated.`;
    } else if (acc >= 90) {
      rank = "★★★ Master Luthier";
      sub = "Pure, singing resonance fills the sunlit workshop.";
    } else if (acc >= 75) {
      rank = "★★☆ Journeyman";
      sub = "Warm tone and steady hands across every string.";
    }

    const badgeEl = document.getElementById("resultBadge");
    if (badgeEl) {
      badgeEl.textContent = isWin
        ? (isUltimate ? "ULTIMATE PRECISION VICTORY" : isLevel4 ? "LEVEL 4 GRAND VICTORY" : isLevel3 ? "LEVEL 3 GRAND VICTORY" : isLevel2 ? "LEVEL 2 VICTORY" : "LEVEL 1 VICTORY")
        : (reason === "timeout" ? "TIME UP" : "SESSION COMPLETE");
    }
    document.getElementById("rankTitle").textContent = rank;
    document.getElementById("resultSubtitle").textContent = sub;
    document.getElementById("finalScore").textContent = score.toLocaleString();
    const starsEl = document.getElementById("finalStars");
    if (starsEl) starsEl.textContent = `${lockedStars}/${starGoal}`;
    document.getElementById("finalAcc").textContent = `${acc}%`;
    document.getElementById("finalPerfect").textContent = `${perfectCount}/${total}`;
  }

  function updateHud() {
    scoreVal.textContent = score.toLocaleString();
    comboVal.textContent = `${combo}×`;
    const total = perfectCount + goodCount + missCount;
    const acc = total === 0 ? 100 : Math.round(((perfectCount + goodCount * 0.65) / total) * 100);
    accVal.textContent = `${acc}%`;
  }

  function spawnParticles(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 45 + Math.random() * 140;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        r: 1.8 + Math.random() * 3.2,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color,
      });
    }
  }

  function spawnPopup(x, y, text, color) {
    popups.push({ x, y, text, color, life: 0.72, maxLife: 0.72 });
  }

  function triggerString(stringIndex) {
    if (stringIndex < 0 || stringIndex > 5) return;

    stringVib[stringIndex] = 1.0;
    stringFlash[stringIndex] = 1.0;
    const pIdx = stringIndex < 3 ? 0 : 1;
    playerPulse[pIdx] = 1.0;
    const x = layout.stringStrikeXs[stringIndex];
    const y = layout.strikeY;

    if (mode === "freeplay") {
      audio.pluck(stringIndex, 0.88, 0);
      spawnParticles(x, y, "#f7cf7d", 10);
      return;
    }

    if (mode !== "playing") return;

    // Moving brass barrier collision check
    const barrierCenterX = layout.centerX + (barrier.xNorm - 0.5) * layout.neckWidthBottom * 0.78;
    if (Math.abs(x - barrierCenterX) < barrier.width * 0.55) {
      audio.playMissThud();
      combo = 0;
      missCount += 1;
      score = Math.max(0, score - 100);
      spawnParticles(x, y, "#e8a848", 12);
      spawnPopup(x, y - 36, "BARRIER! -100", "#f5be62");
      updateHud();
      return;
    }

    // Dissonant string-tension obstacle penalty
    if (dissonantTimers[stringIndex] > 0) {
      dissonantTimers[stringIndex] = 0;
      audio.playMissThud();
      combo = 0;
      missCount += 1;
      score = Math.max(0, score - 150);
      spawnParticles(x, y, "#e05a47", 16);
      spawnPopup(x, y - 36, "DISSONANT! -150", "#ff7a66");
      updateHud();
      return;
    }

    const songTime = performance.now() / 1000 - songStartTime;
    const perfectWindow = 0.135;
    const goodWindow = 0.255;

    let bestNote = null;
    let bestDiff = Infinity;
    for (const n of songNotes) {
      if (n.hit || n.missed || n.string !== stringIndex) continue;
      const diff = Math.abs(n.time - songTime);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestNote = n;
      }
    }

    if (bestNote && bestDiff <= goodWindow) {
      bestNote.hit = true;
      audio.pluck(stringIndex, bestDiff <= perfectWindow ? 0.95 : 0.78, bestNote.semitone);

      combo += 1;
      bestCombo = Math.max(bestCombo, combo);
      const mult = Math.min(4, 1 + Math.floor(combo / 8));

      if (bestDiff <= perfectWindow) {
        perfectCount += 1;
        const resBonus = ringAlignment >= 85 ? 100 : 0;
        score += 300 * mult + resBonus;
        playerScore[pIdx] += 300 * mult + resBonus;
        spawnParticles(x, y, "#ffe08c", 18);
        spawnPopup(x, y - 34, resBonus > 0 ? "RESONANT!" : "PERFECT", "#ffe394");
      } else {
        goodCount += 1;
        score += 150 * mult;
        playerScore[pIdx] += 150 * mult;
        spawnParticles(x, y, "#d9a252", 11);
        spawnPopup(x, y - 34, "GOOD", "#f0be6f");
      }
      updateHud();
    } else {
      // Soft pluck even on stray press so it feels responsive
      audio.pluck(stringIndex, 0.42, 0);
      spawnParticles(x, y, "rgba(218, 175, 110, 0.6)", 4);
    }
  }

  function findClosestString(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    if (y < layout.laneTop - 20 || y > layout.bridgeY + 45) return -1;

    let best = -1;
    let bestDist = 42;
    for (let i = 0; i < 6; i++) {
      const sx = getStringXAtY(i, y);
      const d = Math.abs(x - sx);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  // Input listeners
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (k === "q" || e.key === "ArrowLeft") {
      heldRotate = -1;
      return;
    }
    if (k === "e" || e.key === "ArrowRight") {
      heldRotate = 1;
      return;
    }
    if (k === "[" || k === "-") {
      heldTemp = -1;
      return;
    }
    if (k === "]" || k === "=" || k === "+") {
      heldTemp = 1;
      return;
    }
    if (e.key === "Tab") {
      e.preventDefault();
      activeRingIdx = (activeRingIdx + 1) % altitudeRings.length;
      return;
    }
    if (e.code === "Space" && mode !== "title") {
      e.preventDefault();
      // Smoothly snap all altitude rings toward 0° zenith alignment
      altitudeRings.forEach((r) => { r.target = 0; });
      return;
    }
    if (k === "t" && mode !== "title") {
      e.preventDefault();
      if (e.shiftKey) {
        attemptSimultaneousTriangulation();
      } else {
        attemptTriangulation();
      }
      return;
    }
    if (k === "m" && mode !== "title") {
      e.preventDefault();
      attemptSimultaneousTriangulation();
      return;
    }
    if (e.repeat) return;
    const sIdx = KEY_TO_STRING[k];
    if (sIdx !== undefined) {
      e.preventDefault();
      triggerString(sIdx);
    }
  });

  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if ((k === "q" || e.key === "ArrowLeft") && heldRotate === -1) heldRotate = 0;
    if ((k === "e" || e.key === "ArrowRight") && heldRotate === 1) heldRotate = 0;
    if ((k === "[" || k === "-") && heldTemp === -1) heldTemp = 0;
    if ((k === "]" || k === "=" || k === "+") && heldTemp === 1) heldTemp = 0;
  });

  canvas.addEventListener("pointerdown", (e) => {
    isPointerDown = true;
    audio.ensureContext();
    const rect = canvas.getBoundingClientRect();
    const px = e.clientX - rect.left;
    const py = e.clientY - rect.top;

    // Click directly on a star target to triangulate & lock it
    if (mode !== "title") {
      for (let i = 0; i < stars.length; i++) {
        const sx = stars[i].nx * width;
        const sy = stars[i].ny * height;
        if (Math.hypot(px - sx, py - sy) < 28) {
          attemptTriangulation(i);
          return;
        }
      }
    }

    const sIdx = findClosestString(e.clientX, e.clientY);
    if (sIdx !== -1) {
      lastHoveredString = sIdx;
      triggerString(sIdx);
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!isPointerDown) return;
    const sIdx = findClosestString(e.clientX, e.clientY);
    if (sIdx !== -1 && sIdx !== lastHoveredString) {
      lastHoveredString = sIdx;
      triggerString(sIdx);
    }
  });

  window.addEventListener("pointerup", () => {
    isPointerDown = false;
    lastHoveredString = -1;
  });

  // UI Buttons
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => startSong(btn.dataset.mode));
  });
  document.getElementById("freeplayBtn").addEventListener("click", startFreePlay);
  document.getElementById("menuBtn").addEventListener("click", showMenu);
  document.getElementById("freeplayMenuBtn").addEventListener("click", showMenu);
  document.getElementById("resultsMenuBtn").addEventListener("click", showMenu);
  document.getElementById("replayBtn").addEventListener("click", () => startSong(activeSongKey));

  function handleMute() {
    audio.toggleMute();
    updateMuteIcons();
  }
  muteBtn.addEventListener("click", handleMute);
  freeplayMuteBtn.addEventListener("click", handleMute);

  window.addEventListener("resize", resize);
  resize();

  // Drawing the foreground acoustic guitar neck, spruce body, rosette & strings
  function drawGuitarInstrument(timeSec) {
    const { centerX, laneTop, strikeY, bridgeY, neckWidthTop, neckWidthBottom } = layout;

    ctx.save();

    // Spruce acoustic guitar lower body resting on the workbench
    const bodyGrad = ctx.createRadialGradient(
      centerX, strikeY - 12, 36,
      centerX, strikeY + 45, Math.max(width * 0.34, 290)
    );
    bodyGrad.addColorStop(0, "#e7be7c");
    bodyGrad.addColorStop(0.52, "#c68b44");
    bodyGrad.addColorStop(0.86, "#885020");
    bodyGrad.addColorStop(1, "#4e280e");

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.ellipse(centerX, strikeY + 38, Math.min(width * 0.36, 360), Math.min(height * 0.25, 195), 0, 0, Math.PI * 2);
    ctx.fill();

    // Body cream binding edge
    ctx.strokeStyle = "rgba(252, 232, 194, 0.52)";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Ornate acoustic soundhole & inlaid brass/abalone rosette
    const holeR = Math.min(68, width * 0.068);
    ctx.beginPath();
    ctx.arc(centerX, strikeY, holeR + 14, 0, Math.PI * 2);
    ctx.strokeStyle = "#5a3216";
    ctx.lineWidth = 10;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, strikeY, holeR + 10, 0, Math.PI * 2);
    ctx.strokeStyle = "#e6bc6e";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(centerX, strikeY, holeR, 0, Math.PI * 2);
    const holeGrad = ctx.createRadialGradient(centerX, strikeY + 12, 6, centerX, strikeY, holeR);
    holeGrad.addColorStop(0, "#0b0502");
    holeGrad.addColorStop(0.8, "#1b0e07");
    holeGrad.addColorStop(1, "#2f190c");
    ctx.fillStyle = holeGrad;
    ctx.fill();

    // Fretboard lane (rosewood trapezoid leading down to rosette)
    const fbGrad = ctx.createLinearGradient(0, laneTop, 0, strikeY);
    fbGrad.addColorStop(0, "rgba(38, 21, 13, 0.92)");
    fbGrad.addColorStop(0.85, "rgba(56, 31, 19, 0.95)");
    fbGrad.addColorStop(1, "rgba(34, 18, 10, 0.6)");

    ctx.fillStyle = fbGrad;
    ctx.beginPath();
    ctx.moveTo(centerX - neckWidthTop * 0.5, laneTop);
    ctx.lineTo(centerX + neckWidthTop * 0.5, laneTop);
    ctx.lineTo(centerX + neckWidthBottom * 0.44, strikeY - holeR * 0.15);
    ctx.lineTo(centerX - neckWidthBottom * 0.44, strikeY - holeR * 0.15);
    ctx.closePath();
    ctx.fill();

    // Subtle neck binding lines
    ctx.strokeStyle = "rgba(232, 198, 146, 0.32)";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Nickel fret bars in perspective
    ctx.strokeStyle = "rgba(230, 212, 184, 0.25)";
    ctx.lineWidth = 1.6;
    for (let f = 1; f <= 7; f++) {
      const t = Math.pow(f / 8, 1.18);
      const y = laneTop + (strikeY - holeR * 0.2 - laneTop) * t;
      const halfW = (neckWidthTop + (neckWidthBottom * 0.88 - neckWidthTop) * t) * 0.5;
      ctx.beginPath();
      ctx.moveTo(centerX - halfW, y);
      ctx.lineTo(centerX + halfW, y);
      ctx.stroke();
    }

    // Golden Strike Zone Line across the rosette
    ctx.save();
    const glowGrad = ctx.createLinearGradient(0, strikeY - 12, 0, strikeY + 12);
    glowGrad.addColorStop(0, "rgba(244, 196, 108, 0)");
    glowGrad.addColorStop(0.5, "rgba(244, 196, 108, 0.38)");
    glowGrad.addColorStop(1, "rgba(244, 196, 108, 0)");
    ctx.fillStyle = glowGrad;
    ctx.fillRect(centerX - neckWidthBottom * 0.48, strikeY - 12, neckWidthBottom * 0.96, 24);

    ctx.strokeStyle = "rgba(255, 224, 146, 0.72)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - neckWidthBottom * 0.44, strikeY);
    ctx.lineTo(centerX + neckWidthBottom * 0.44, strikeY);
    ctx.stroke();
    ctx.restore();

    // Rosewood Bridge with Ivory Pins
    const bridgeW = neckWidthBottom * 0.92;
    ctx.fillStyle = "#2d180c";
    ctx.beginPath();
    ctx.roundRect(centerX - bridgeW * 0.5, bridgeY - 10, bridgeW, 24, 6);
    ctx.fill();
    ctx.strokeStyle = "rgba(242, 214, 170, 0.22)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Ivory saddle bar
    ctx.fillStyle = "#f2e5cb";
    ctx.fillRect(centerX - neckWidthBottom * 0.4, bridgeY - 7, neckWidthBottom * 0.8, 3.5);

    // 6 Acoustic Strings with vibrating wave physics
    for (let i = 0; i < 6; i++) {
      const topX = layout.stringTopXs[i];
      const strikeX = layout.stringStrikeXs[i];
      const vib = stringVib[i];
      const flash = stringFlash[i];
      const sInfo = STRINGS[i];

      // Vibration wave glow when struck
      if (flash > 0.04) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 222, 142, ${(flash * 0.55).toFixed(3)})`;
        ctx.lineWidth = sInfo.thickness + 6 * flash;
        ctx.beginPath();
        ctx.moveTo(topX, laneTop);
        const amp = Math.sin(timeSec * 68 + i * 1.4) * vib * 9;
        ctx.quadraticCurveTo((topX + strikeX) * 0.5 + amp, (laneTop + bridgeY) * 0.5, strikeX, bridgeY);
        ctx.stroke();
        ctx.restore();
      }

      // Main metallic string (crimson/amber warning if dissonant tension obstacle)
      const isDiss = dissonantTimers[i] > 0;
      ctx.strokeStyle = isDiss ? "#ff6854" : sInfo.color;
      ctx.lineWidth = isDiss ? sInfo.thickness + 1.8 : sInfo.thickness;
      ctx.beginPath();
      ctx.moveTo(topX, laneTop);
      const dissJagged = isDiss ? Math.sin(timeSec * 52 + i * 3) * 5.5 : 0;
      const amp = Math.sin(timeSec * 72 + i * 2.1) * vib * 7.5 + dissJagged;
      ctx.quadraticCurveTo((topX + strikeX) * 0.5 + amp, (laneTop + bridgeY) * 0.5, strikeX, bridgeY);
      ctx.stroke();

      if (isDiss) {
        // Animated disturbance ripple ring traveling down the over-tensioned string
        const waveT = (timeSec * 1.4 + i * 0.37) % 1;
        const wy = laneTop + (bridgeY - laneTop) * waveT;
        const wx = topX + (strikeX - topX) * waveT;
        ctx.save();
        ctx.strokeStyle = `rgba(255, 110, 88, ${(1 - waveT) * 0.78})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(wx, wy, 6 + waveT * 14, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = "#ff8570";
        ctx.font = "bold 9px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText("TENSION!", strikeX, strikeY - 22);
      }

      // Bridge pin
      ctx.fillStyle = "#f5e8ce";
      ctx.beginPath();
      ctx.arc(strikeX, bridgeY + 6, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#2b160a";
      ctx.beginPath();
      ctx.arc(strikeX, bridgeY + 6, 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Key badge below bridge
      const badgeY = bridgeY + 34;
      ctx.fillStyle = flash > 0.2 ? "rgba(244, 196, 108, 0.92)" : "rgba(28, 17, 10, 0.78)";
      ctx.strokeStyle = flash > 0.2 ? "#fff0c4" : "rgba(218, 171, 102, 0.48)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(strikeX - 15, badgeY - 13, 30, 26, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = flash > 0.2 ? "#1e1107" : "#f6e3c2";
      ctx.font = "bold 13px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(sInfo.key, strikeX, badgeY);
    }

    ctx.restore();
  }

  function drawFallingNotes(songTime, travelTime) {
    for (const n of songNotes) {
      if (n.hit) continue;
      const dt = n.time - songTime;
      if (dt > travelTime || dt < -0.3) continue;

      const progress = 1 - dt / travelTime; // 0 at top, 1 at strike line
      const y = layout.laneTop + (layout.strikeY - layout.laneTop) * progress;
      const x = getStringXAtY(n.string, y);
      const r = 10 + progress * 9;

      const alpha = dt < 0 ? Math.max(0, 1 + dt / 0.3) : Math.min(1, progress * 3);

      ctx.save();
      ctx.globalAlpha = alpha;

      // Amber harmonic ring
      const grad = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 1.45);
      grad.addColorStop(0, "rgba(255, 240, 188, 0.95)");
      grad.addColorStop(0.55, "rgba(235, 168, 66, 0.92)");
      grad.addColorStop(1, "rgba(180, 102, 24, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r * 1.45, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#fff2cc";
      ctx.strokeStyle = "#5c300f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.72, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.restore();
    }
  }

  function drawEffects(dt) {
    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 180 * dt;
      const a = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.globalAlpha = a;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Popups
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      if (pop.life <= 0) {
        popups.splice(i, 1);
        continue;
      }
      pop.y -= 36 * dt;
      const a = Math.max(0, pop.life / pop.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.font = "bold 14px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = pop.color;
      ctx.shadowColor = "rgba(0,0,0,0.8)";
      ctx.shadowBlur = 6;
      ctx.fillText(pop.text, pop.x, pop.y);
      ctx.restore();
    }
  }

  function updateSoundbars(dt) {
    const spec = audio.getSpectrumLevels(BAR_COUNT);
    for (let i = 0; i < BAR_COUNT; i++) {
      // Blend live Web Audio spectrum with physical string vibration energy
      const sIdx = Math.min(5, Math.floor((i / BAR_COUNT) * 6));
      const vibEnergy = stringVib[sIdx] * (0.65 + 0.35 * Math.sin(i * 1.7 + performance.now() * 0.015));
      const target = Math.min(1, Math.max(spec[i] * 1.15, vibEnergy * 0.92));

      if (target > soundbarLevels[i]) {
        soundbarLevels[i] += (target - soundbarLevels[i]) * Math.min(1, dt * 18);
      } else {
        soundbarLevels[i] = Math.max(0, soundbarLevels[i] - dt * 1.65);
      }

      if (soundbarLevels[i] > soundbarPeaks[i]) {
        soundbarPeaks[i] = soundbarLevels[i];
      } else {
        soundbarPeaks[i] = Math.max(0, soundbarPeaks[i] - dt * 0.48);
      }
    }
  }

  function drawPlayers(timeSec) {
    const { benchY } = layout;
    const isNarrow = width < 680;
    if (isNarrow) return;

    const specs = [
      {
        idx: 0,
        x: Math.max(76, width * 0.13),
        flip: 1,
        name: "P1 · LUTHIER",
        keys: "A  S  D",
        shirt: "#d8c4a3",
        apron: "#6a3c22",
        hair: "#3c2618",
      },
      {
        idx: 1,
        x: Math.min(width - 76, width * 0.87),
        flip: -1,
        name: "P2 · APPRENTICE",
        keys: "J  K  L",
        shirt: "#b9c3b2",
        apron: "#4d2f1e",
        hair: "#241913",
      },
    ];

    for (const p of specs) {
      const pulse = playerPulse[p.idx];
      const breathe = Math.sin(timeSec * 2.1 + p.idx * 1.7) * 3;
      const lean = pulse * 6 * p.flip;
      const y = benchY + 6 + breathe;

      ctx.save();
      ctx.translate(p.x + lean, y);

      // Soft warm shadow behind player
      ctx.fillStyle = "rgba(0, 0, 0, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, 6, 46, 16, 0, 0, Math.PI * 2);
      ctx.fill();

      // Shoulders / torso
      ctx.fillStyle = p.shirt;
      ctx.beginPath();
      ctx.roundRect(-36, -68, 72, 74, [24, 24, 8, 8]);
      ctx.fill();

      // Leather luthier apron
      ctx.fillStyle = p.apron;
      ctx.beginPath();
      ctx.roundRect(-24, -56, 48, 62, 6);
      ctx.fill();
      ctx.strokeStyle = "#c9964e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-18, -56);
      ctx.lineTo(-14, -70);
      ctx.moveTo(18, -56);
      ctx.lineTo(14, -70);
      ctx.stroke();

      // Plucking forearm animated on hit
      const armLift = pulse * 14;
      ctx.strokeStyle = p.shirt;
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(28 * p.flip, -42);
      ctx.lineTo((52 + pulse * 10) * p.flip, -16 - armLift);
      ctx.stroke();

      // Hand
      ctx.fillStyle = "#dfb088";
      ctx.beginPath();
      ctx.arc((56 + pulse * 10) * p.flip, -15 - armLift, 7.5, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.fillStyle = "#e0b38a";
      ctx.beginPath();
      ctx.arc(0, -96 - pulse * 3, 22, 0, Math.PI * 2);
      ctx.fill();

      // Hair cap
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(0, -101 - pulse * 3, 22.5, Math.PI, Math.PI * 2);
      ctx.fill();

      // Active golden aura ring when player hits a note
      if (pulse > 0.08) {
        ctx.strokeStyle = `rgba(247, 200, 108, ${(pulse * 0.65).toFixed(3)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, -96 - pulse * 3, 26 + pulse * 5, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Brass nameplate badge below player
      ctx.fillStyle = "rgba(26, 15, 9, 0.86)";
      ctx.strokeStyle = pulse > 0.2 ? "#f6c96c" : "rgba(218, 171, 102, 0.45)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-62, 16, 124, 34, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#f7dfab";
      ctx.font = "bold 10px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.name, 0, 29);
      ctx.fillStyle = "#d9b77a";
      ctx.font = "bold 11px Georgia, serif";
      ctx.fillText(mode === "playing" ? `${p.keys} · ${playerScore[p.idx]}` : p.keys, 0, 43);

      ctx.restore();
    }
  }

  function drawBrassAstrolabeSoundbars() {
    const { centerX, strikeY, benchY } = layout;
    const holeR = Math.min(68, width * 0.068);

    // 1. Astrolabe Radial Brass Soundbars around the soundhole rosette
    ctx.save();
    ctx.translate(centerX, strikeY);

    // Outer engraved brass astrolabe ring
    const ringR = holeR + 24;
    const ringGrad = ctx.createLinearGradient(-ringR, -ringR, ringR, ringR);
    ringGrad.addColorStop(0, "#7c531b");
    ringGrad.addColorStop(0.35, "#f0c975");
    ringGrad.addColorStop(0.65, "#b78132");
    ringGrad.addColorStop(1, "#5c3b12");
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, ringR, 0, Math.PI * 2);
    ctx.stroke();

    // Fine degree tick marks around astrolabe ring
    ctx.strokeStyle = "rgba(255, 224, 152, 0.35)";
    ctx.lineWidth = 1;
    for (let d = 0; d < 36; d++) {
      const a = (d / 36) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (ringR - 4), Math.sin(a) * (ringR - 4));
      ctx.lineTo(Math.cos(a) * (ringR + 3), Math.sin(a) * (ringR + 3));
      ctx.stroke();
    }

    // Radial brushed-brass soundbars (left & right astrolabe wings)
    for (let i = 0; i < BAR_COUNT; i++) {
      const level = soundbarLevels[i];
      const peak = soundbarPeaks[i];
      const barLen = 6 + level * 32;
      const peakLen = 6 + peak * 32;

      // Upper semicircle arc framing the soundhole
      const angle = Math.PI + (i / (BAR_COUNT - 1)) * Math.PI;
      const inner = ringR + 5;
      const outer = inner + barLen;

      const x1 = Math.cos(angle) * inner;
      const y1 = Math.sin(angle) * inner;
      const x2 = Math.cos(angle) * outer;
      const y2 = Math.sin(angle) * outer;

      const bg = ctx.createLinearGradient(x1, y1, x2, y2);
      bg.addColorStop(0, "#8f6222");
      bg.addColorStop(0.55, "#f3c76e");
      bg.addColorStop(1, "#fff0bd");
      ctx.strokeStyle = bg;
      ctx.lineWidth = 4.5;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Peak-hold brass pin dot
      if (peak > 0.08) {
        ctx.fillStyle = "#ffe8a6";
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * (inner + peakLen + 4), Math.sin(angle) * (inner + peakLen + 4), 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // 2. Twin Vertical Brushed-Brass Soundbar Towers on the workbench
    if (width < 760) return;
    const towerW = 86;
    const towerH = Math.min(180, height - benchY + 52);
    const towerY = benchY - 78;
    const towers = [
      { x: Math.max(158, width * 0.215), sliceStart: 0 },
      { x: Math.min(width - 158 - towerW, width * 0.785 - towerW), sliceStart: 12 },
    ];

    for (const tw of towers) {
      ctx.save();
      // Heavy walnut & brass frame
      ctx.fillStyle = "rgba(22, 12, 6, 0.88)";
      ctx.beginPath();
      ctx.roundRect(tw.x, towerY, towerW, towerH, 10);
      ctx.fill();

      const borderGrad = ctx.createLinearGradient(tw.x, towerY, tw.x + towerW, towerY + towerH);
      borderGrad.addColorStop(0, "#f1c874");
      borderGrad.addColorStop(0.5, "#9c6a27");
      borderGrad.addColorStop(1, "#e6b860");
      ctx.strokeStyle = borderGrad;
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Corner brass rivets
      ctx.fillStyle = "#f2c975";
      [[6, 6], [towerW - 6, 6], [6, towerH - 6], [towerW - 6, towerH - 6]].forEach(([rx, ry]) => {
        ctx.beginPath();
        ctx.arc(tw.x + rx, towerY + ry, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      // 6 vertical brass soundbars inside each tower
      const barsPerTower = 6;
      const padX = 11;
      const gap = 4;
      const barW = (towerW - padX * 2 - gap * (barsPerTower - 1)) / barsPerTower;
      const maxH = towerH - 28;

      for (let i = 0; i < barsPerTower; i++) {
        const idx = tw.sliceStart + i * 2;
        const lv = soundbarLevels[idx] || 0;
        const pk = soundbarPeaks[idx] || 0;
        const bx = tw.x + padX + i * (barW + gap);
        const byBase = towerY + towerH - 12;

        // Slotted dark backing track
        ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
        ctx.fillRect(bx, byBase - maxH, barW, maxH);

        // Brushed-brass active bar
        const bh = Math.max(4, lv * maxH);
        const barGrad = ctx.createLinearGradient(bx, byBase - bh, bx + barW, byBase);
        barGrad.addColorStop(0, "#fff0bd");
        barGrad.addColorStop(0.35, "#f0bf62");
        barGrad.addColorStop(1, "#8d5d1e");
        ctx.fillStyle = barGrad;
        ctx.fillRect(bx, byBase - bh, barW, bh);

        // Glowing peak-hold brass cap
        if (pk > 0.05) {
          const py = byBase - pk * maxH;
          ctx.fillStyle = "#ffe69c";
          ctx.fillRect(bx, py - 2.5, barW, 2.5);
        }
      }
      ctx.restore();
    }
  }

  function updateAltitudeRings(dt) {
    const t = performance.now() / 1000;
    const tempInstability = Math.abs(workshopTemp - 21) / 15; // 0 at 21°C, 1 at extremes
    let errSum = 0;
    for (let i = 0; i < altitudeRings.length; i++) {
      const r = altitudeRings[i];
      if (i === activeRingIdx && heldRotate !== 0) {
        r.target += heldRotate * dt * 1.85;
      } else {
        // Unstable celestial astrolabe drift amplified by thermal swings
        const wobble = Math.sin(t * (1.8 + i * 0.7) + i * 2.1) * tempInstability * 0.55;
        r.target += (r.autoSpeed * 0.35 + wobble) * dt;
      }

      // Smooth spring-damper interpolation
      const diff = r.target - r.angle;
      r.vel += diff * 12.0 * dt;
      r.vel *= Math.exp(-6.5 * dt);
      r.angle += r.vel * dt;

      // Normalize error toward 0° zenith
      const norm = Math.atan2(Math.sin(r.angle), Math.cos(r.angle));
      // Resonance zone magnetic damping when near harmonic sweet-spot (±16°)
      if (Math.abs(norm) < 0.28 && heldRotate === 0) {
        r.vel *= Math.exp(-5.0 * dt);
        r.target += (-norm) * dt * 0.55;
      }
      errSum += Math.abs(norm) / Math.PI;
    }
    ringAlignment = Math.max(0, Math.round((1 - errSum / altitudeRings.length) * 100));
  }

  function updateTemperature(dt) {
    const t = performance.now() / 1000;
    if (heldTemp !== 0) {
      workshopTemp = Math.max(10, Math.min(36, workshopTemp + heldTemp * dt * 14));
    } else {
      // Faster ambient thermal cycling (stronger in Levels 2 & 3)
      const cycleSpeed = activeSongKey === "master" ? 1.35 : activeSongKey === "morning" ? 0.95 : 0.45;
      const cycleAmp = activeSongKey === "master" ? 9.5 : activeSongKey === "morning" ? 6.5 : 2.5;
      const targetTemp = 21 + Math.sin(t * cycleSpeed) * cycleAmp;
      workshopTemp += (targetTemp - workshopTemp) * Math.min(1, dt * 1.4);
    }
    // Expansion factor: ~0.92 (cold 10°C) to ~1.12 (warm 36°C)
    const targetScale = 1 + (workshopTemp - 21) * 0.008;
    thermalScale += (targetScale - thermalScale) * Math.min(1, dt * 5.2);
  }

  function drawTemperatureGauge() {
    const gw = 166;
    const gh = 48;
    const gx = width - gw - 18;
    const gy = height - gh - 18;
    const pct = (workshopTemp - 10) / 26;
    const expPct = (thermalScale - 1) * 100;
    const isWarm = workshopTemp > 23;
    const isCold = workshopTemp < 19;

    ctx.save();
    ctx.fillStyle = "rgba(22, 13, 7, 0.84)";
    ctx.strokeStyle = isWarm
      ? "rgba(242, 138, 76, 0.72)"
      : isCold
      ? "rgba(130, 192, 232, 0.72)"
      : "rgba(218, 171, 102, 0.48)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(gx, gy, gw, gh, 10);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillStyle = isWarm ? "#ffb27a" : isCold ? "#9cd4f5" : "#f3d9a8";
    const stateLabel = isWarm ? "EXPAND" : isCold ? "CONTRACT" : "NOMINAL";
    ctx.fillText(`${workshopTemp.toFixed(1)}°C · ${stateLabel}`, gx + 10, gy + 16);

    ctx.textAlign = "right";
    ctx.fillStyle = "#c9b088";
    ctx.fillText(`${expPct >= 0 ? "+" : ""}${expPct.toFixed(1)}%`, gx + gw - 10, gy + 16);

    // Thermal bar track
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.beginPath();
    ctx.roundRect(gx + 10, gy + 24, gw - 20, 7, 4);
    ctx.fill();

    // Active thermal gradient fill
    const barGrad = ctx.createLinearGradient(gx + 10, 0, gx + gw - 10, 0);
    barGrad.addColorStop(0, "#6fb5e8");
    barGrad.addColorStop(0.5, "#e9be69");
    barGrad.addColorStop(1, "#e87846");
    ctx.fillStyle = barGrad;
    ctx.beginPath();
    ctx.roundRect(gx + 10, gy + 24, Math.max(8, (gw - 20) * pct), 7, 4);
    ctx.fill();

    ctx.textAlign = "center";
    ctx.font = "9px system-ui, sans-serif";
    ctx.fillStyle = "rgba(220, 194, 152, 0.72)";
    ctx.fillText("KEYS: [ / ]  or  - / +", gx + gw * 0.5, gy + 42);
    ctx.restore();
  }

  function drawAltitudeRings() {
    const { centerX, strikeY } = layout;
    const holeR = Math.min(68, width * 0.068);

    ctx.save();
    ctx.translate(centerX, strikeY);
    ctx.scale(thermalScale, thermalScale);

    // Harmonic resonance zone arc at zenith sweet-spot (±18°)
    const resR = holeR + altitudeRings[altitudeRings.length - 1].radiusOffset + 6;
    ctx.save();
    ctx.strokeStyle = ringAlignment >= 85 ? "rgba(255, 232, 148, 0.55)" : "rgba(242, 194, 98, 0.24)";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, 0, resR, -Math.PI / 2 - 0.32, -Math.PI / 2 + 0.32);
    ctx.stroke();
    ctx.restore();

    // Fixed zenith alignment pointer at 12 o'clock
    const outerR = holeR + altitudeRings[altitudeRings.length - 1].radiusOffset + 10;
    ctx.fillStyle = ringAlignment >= 92 ? "#fff0b3" : "#e6b85c";
    ctx.beginPath();
    ctx.moveTo(0, -outerR - 6);
    ctx.lineTo(-6, -outerR - 17);
    ctx.lineTo(6, -outerR - 17);
    ctx.closePath();
    ctx.fill();

    // Draw each concentric rotating brass altitude ring
    altitudeRings.forEach((r, idx) => {
      const rad = holeR + r.radiusOffset;
      const isSelected = idx === activeRingIdx;

      ctx.save();
      ctx.rotate(r.angle);

      // Ring brass body
      ctx.strokeStyle = isSelected
        ? "rgba(255, 224, 148, 0.92)"
        : "rgba(198, 148, 68, 0.58)";
      ctx.lineWidth = r.width;
      ctx.setLineDash(idx === 1 ? [14, 7] : idx === 2 ? [6, 6] : []);
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Engraved degree ticks on the rotating ring
      const tickCount = idx === 0 ? 24 : 16;
      ctx.strokeStyle = isSelected ? "rgba(255, 240, 196, 0.72)" : "rgba(232, 192, 118, 0.36)";
      ctx.lineWidth = 1.2;
      for (let t = 0; t < tickCount; t++) {
        const a = (t / tickCount) * Math.PI * 2;
        const inner = rad - (t % 4 === 0 ? 6 : 3);
        const outer = rad + 3;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
        ctx.lineTo(Math.cos(a) * outer, Math.sin(a) * outer);
        ctx.stroke();
      }

      // Bright alignment notch marker at ring's 0° point (-PI/2)
      ctx.fillStyle = ringAlignment >= 92 ? "#fff4c7" : "#f2be5c";
      ctx.beginPath();
      ctx.arc(0, -rad, isSelected ? 4.5 : 3.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });

    ctx.restore();

    // Compact brass alignment indicator pill above rosette
    const pillY = Math.max(76, strikeY - outerR - 42);
    ctx.save();
    ctx.fillStyle = "rgba(22, 13, 7, 0.78)";
    ctx.strokeStyle = ringAlignment >= 92 ? "#ffe08c" : "rgba(218, 171, 102, 0.42)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(centerX - 118, pillY - 12, 236, 24, 999);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 10px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = ringAlignment >= 92 ? "#ffe69e" : "#e8caa0";
    const activeName = altitudeRings[activeRingIdx].name;
    const goal = (activeSongKey === "grand" || activeSongKey === "ultimate") ? LEVEL4_STAR_GOAL : activeSongKey === "master" ? LEVEL3_STAR_GOAL : activeSongKey === "morning" ? LEVEL2_STAR_GOAL : LEVEL_STAR_GOAL;
    const timerTxt = (mode === "playing" && activeSongKey !== "waltz") ? `  |  ⏱ ${Math.ceil(levelTimer)}s` : "";
    const starHud = mode === "playing" ? `  |  ★ ${lockedStars}/${goal}${timerTxt}` : "";
    ctx.fillText(`${activeName} · ${ringAlignment}%${starHud}  |  Q/E · SPACE · T · M`, centerX, pillY);
    ctx.restore();
  }

  function attemptTriangulation(targetIndex = 0) {
    if (stars.length === 0) initStars();
    const idx = Math.max(0, Math.min(stars.length - 1, targetIndex));
    const star = stars[idx];
    const sx = star.nx * width;
    const sy = star.ny * height;

    lastLockedStar = { x: sx, y: sy, name: star.name };
    triangulateFlash = 1.0;
    lockedStars += 1;

    // Higher bonus when the rotating altitude rings are well aligned
    const bonus = ringAlignment >= 85 ? 500 : 250;
    if (mode === "playing") {
      score += bonus;
      if (activeSongKey === "ultimate" && ringAlignment >= 85) {
        levelTimer += 2;
      }
      updateHud();
    }

    audio.pluck(5, 0.82, 12);
    spawnParticles(sx, sy, "#fff0a8", 16);
    spawnPopup(sx, sy - 18, `LOCKED ${star.name} +${bonus}`, "#ffe89e");

    stars.splice(idx, 1);
    spawnStarTarget();

    // Multi-node repositioning challenge: gently shift remaining star nodes
    for (const st of stars) {
      st.nx = Math.max(0.20, Math.min(0.80, st.nx + (Math.random() - 0.5) * 0.14));
      st.ny = Math.max(0.12, Math.min(0.36, st.ny + (Math.random() - 0.5) * 0.08));
    }

    // Completing the Level 1, 2, or 3 star goal triggers the Victory screen
    const goal = activeSongKey === "master" ? LEVEL3_STAR_GOAL : activeSongKey === "morning" ? LEVEL2_STAR_GOAL : LEVEL_STAR_GOAL;
    if (mode === "playing" && lockedStars >= goal) {
      setTimeout(() => {
        if (mode === "playing") finishSong(true);
      }, 650);
    }
  }

  function attemptSimultaneousTriangulation() {
    if (stars.length === 0) initStars();
    const count = stars.length;
    const perStar = ringAlignment >= 85 ? 450 : 220;
    const totalBonus = count * perStar;

    lockedStars += count;
    triangulateFlash = 1.25;
    if (mode === "playing") {
      score += totalBonus;
      updateHud();
    }

    // Play a resonant acoustic triad chord
    audio.pluck(0, 0.72, 0);
    audio.pluck(2, 0.75, 0);
    audio.pluck(4, 0.78, 0);
    audio.pluck(5, 0.85, 12);

    stars.forEach((s) => {
      spawnParticles(s.nx * width, s.ny * height, "#fff0a8", 12);
    });
    spawnPopup(layout.centerX, height * 0.22, `MULTI-LOCK ×${count} +${totalBonus}`, "#ffe89e");

    // Respawn fresh repositioned star constellation
    initStars();

    const goal = activeSongKey === "master" ? LEVEL3_STAR_GOAL : activeSongKey === "morning" ? LEVEL2_STAR_GOAL : LEVEL_STAR_GOAL;
    if (mode === "playing" && lockedStars >= goal) {
      setTimeout(() => {
        if (mode === "playing") finishSong(true);
      }, 650);
    }
  }

  function drawStarTargetsAndTriangulation(timeSec) {
    if (stars.length === 0) initStars();

    // Base stations for triangulation: P1 (left) and P2 (right)
    const p1x = Math.max(76, width * 0.13);
    const p2x = Math.min(width - 76, width * 0.87);
    const py = layout.benchY - 82;

    // Draw multi-node triangulation mesh connecting all active star targets
    const primary = stars[0];
    const tx = primary.nx * width;
    const ty = primary.ny * height;
    let cxSum = 0;
    let cySum = 0;
    for (const s of stars) { cxSum += s.nx * width; cySum += s.ny * height; }
    const meshCx = cxSum / stars.length;
    const meshCy = cySum / stars.length;

    ctx.save();
    ctx.setLineDash([6, 6]);
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = "rgba(247, 208, 122, 0.30)";
    ctx.beginPath();
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      const b = stars[(i + 1) % stars.length];
      ctx.moveTo(a.nx * width, a.ny * height);
      ctx.lineTo(b.nx * width, b.ny * height);
      // Radial spoke from constellation centroid
      ctx.moveTo(meshCx, meshCy);
      ctx.lineTo(a.nx * width, a.ny * height);
    }
    ctx.moveTo(p1x, py);
    ctx.lineTo(tx, ty);
    ctx.moveTo(p2x, py);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.setLineDash([]);

    // Glowing brass centroid node
    ctx.fillStyle = "rgba(255, 224, 140, 0.72)";
    ctx.beginPath();
    ctx.arc(meshCx, meshCy, 3.6, 0, Math.PI * 2);
    ctx.fill();

    // Active triangulation lock triangle flash
    if (triangulateFlash > 0.04 && lastLockedStar) {
      ctx.fillStyle = `rgba(255, 224, 138, ${(triangulateFlash * 0.16).toFixed(3)})`;
      ctx.strokeStyle = `rgba(255, 232, 156, ${(triangulateFlash * 0.85).toFixed(3)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p1x, py);
      ctx.lineTo(p2x, py);
      ctx.lineTo(lastLockedStar.x, lastLockedStar.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Draw each glowing celestial star target
    for (let i = 0; i < stars.length; i++) {
      const s = stars[i];
      const sx = s.nx * width;
      const sy = s.ny * height;
      const pulse = 0.82 + Math.sin(timeSec * 3.2 + s.phase) * 0.18;
      const isPrimary = i === 0;

      // Halo glow
      const glow = ctx.createRadialGradient(sx, sy, 1, sx, sy, s.r * 3.2);
      glow.addColorStop(0, "rgba(255, 244, 198, 0.9)");
      glow.addColorStop(0.5, isPrimary ? "rgba(245, 190, 82, 0.42)" : "rgba(218, 174, 96, 0.22)");
      glow.addColorStop(1, "rgba(218, 174, 96, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r * 3.2, 0, Math.PI * 2);
      ctx.fill();

      // Target reticle ring on primary star
      if (isPrimary) {
        ctx.strokeStyle = "rgba(255, 224, 140, 0.72)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r + 8 * pulse, 0, Math.PI * 2);
        ctx.stroke();
      }

      // 4-point brass star core
      ctx.fillStyle = "#fff6d6";
      ctx.beginPath();
      ctx.moveTo(sx, sy - s.r * pulse);
      ctx.lineTo(sx + s.r * 0.35, sy - s.r * 0.35);
      ctx.lineTo(sx + s.r * pulse, sy);
      ctx.lineTo(sx + s.r * 0.35, sy + s.r * 0.35);
      ctx.lineTo(sx, sy + s.r * pulse);
      ctx.lineTo(sx - s.r * 0.35, sy + s.r * 0.35);
      ctx.lineTo(sx - s.r * pulse, sy);
      ctx.lineTo(sx - s.r * 0.35, sy - s.r * 0.35);
      ctx.closePath();
      ctx.fill();

      // Label with live changing bearing direction
      const angleDeg = ((Math.atan2(sx - layout.centerX, layout.strikeY - sy) * 180 / Math.PI) + 360) % 360;
      const bearing = `${Math.round(angleDeg)}° ${getBearingLabel(angleDeg)}`;
      ctx.font = "bold 9px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillStyle = isPrimary ? "#ffe59e" : "rgba(235, 206, 152, 0.78)";
      ctx.fillText(isPrimary ? `${s.name} · ${bearing} [T]` : `${s.name} · ${bearing}`, sx, sy + s.r + 16);
    }

    ctx.restore();
  }

  function drawMovingBarrier() {
    if (mode !== "playing") return;
    const { centerX, strikeY, neckWidthBottom } = layout;
    const bx = centerX + (barrier.xNorm - 0.5) * neckWidthBottom * 0.78;
    const by = strikeY - 26;
    const bw = barrier.width;
    const bh = 16;

    ctx.save();
    const bg = ctx.createLinearGradient(bx - bw * 0.5, by, bx + bw * 0.5, by + bh);
    bg.addColorStop(0, "#7c4a1d");
    bg.addColorStop(0.5, "#e6b45c");
    bg.addColorStop(1, "#5c3012");
    ctx.fillStyle = bg;
    ctx.strokeStyle = "#ffe5a3";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(bx - bw * 0.5, by, bw, bh, 5);
    ctx.fill();
    ctx.stroke();

    // Diagonal hazard chevrons
    ctx.strokeStyle = "rgba(40, 18, 6, 0.55)";
    ctx.lineWidth = 2;
    for (let cx = -bw * 0.35; cx <= bw * 0.35; cx += 12) {
      ctx.beginPath();
      ctx.moveTo(bx + cx - 3, by + bh - 2);
      ctx.lineTo(bx + cx + 3, by + 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Main animation loop
  let lastFrame = performance.now() / 1000;
  function frame() {
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, Math.max(0.001, now - lastFrame));
    lastFrame = now;

    // Decay string vibrations, flashes, player animations & dissonant tension obstacles
    const heatTensionFactor = workshopTemp > 24 ? 0.65 : workshopTemp < 18 ? 1.8 : 1.0;
    const resonanceCalmFactor = ringAlignment >= 85 ? 1.35 : 1.0;
    for (let i = 0; i < 6; i++) {
      stringVib[i] = Math.max(0, stringVib[i] - dt * 1.45);
      stringFlash[i] = Math.max(0, stringFlash[i] - dt * 2.8);
      if (dissonantTimers[i] > 0) {
        // Cooling with [ / - and high ring resonance both release dissonant string tension faster
        const coolBoost = heldTemp < 0 ? 2.4 : 1.0;
        dissonantTimers[i] = Math.max(0, dissonantTimers[i] - dt * coolBoost * heatTensionFactor * resonanceCalmFactor);
      }
    }
    if (mode === "playing") {
      // Slide brass barrier back and forth across fretboard
      const bSpeed = activeSongKey === "master" ? 0.52 : activeSongKey === "morning" ? 0.42 : 0.28;
      barrier.xNorm += barrier.dir * bSpeed * dt;
      if (barrier.xNorm > 0.92) { barrier.xNorm = 0.92; barrier.dir = -1; }
      if (barrier.xNorm < 0.08) { barrier.xNorm = 0.08; barrier.dir = 1; }

      if (activeSongKey === "morning" || activeSongKey === "master" || activeSongKey === "grand" || activeSongKey === "ultimate") {
        levelTimer = Math.max(0, levelTimer - dt);
        if (levelTimer <= 0) {
          finishSong(false, "timeout");
          return;
        }
      }
      nextDissonantSpawn -= dt;
      if (nextDissonantSpawn <= 0) {
        const sIdx = Math.floor(Math.random() * 6);
        dissonantTimers[sIdx] = activeSongKey === "morning" ? 3.8 : 3.2;
        // Occasional dual-string tension surge in Level 2
        if (activeSongKey === "morning" && Math.random() < 0.4) {
          dissonantTimers[(sIdx + 2) % 6] = 3.2;
        }
        nextDissonantSpawn = (activeSongKey === "morning" ? 3.5 : 4.8) + Math.random() * 2.2;
      }
    }
    playerPulse[0] = Math.max(0, playerPulse[0] - dt * 3.0);
    playerPulse[1] = Math.max(0, playerPulse[1] - dt * 3.0);
    triangulateFlash = Math.max(0, triangulateFlash - dt * 1.4);
    updateSoundbars(dt);
    updateAltitudeRings(dt);
    updateTemperature(dt);

    // Move celestial star targets smoothly across the workshop dome
    for (const s of stars) {
      s.nx += (s.vx || 0.012) * dt;
      s.ny += (s.vy || 0.006) * dt;
      if (s.nx < 0.18 || s.nx > 0.82) s.vx = -(s.vx || 0.012);
      if (s.ny < 0.11 || s.ny > 0.36) s.vy = -(s.vy || 0.006);
    }

    // 1. Render realistic acoustic workshop background
    workshop.render(ctx, width, height, now);

    // 2. Render celestial star targets & triangulation rays
    drawStarTargetsAndTriangulation(now);

    // 3. Render Luthier (P1) & Apprentice (P2) players at the bench
    drawPlayers(now);

    // 3. Render close-up acoustic guitar & strings
    drawGuitarInstrument(now);
    drawMovingBarrier();

    // 4. Render realistic brushed-brass astrolabe soundbars & rotating altitude rings
    drawBrassAstrolabeSoundbars();
    drawAltitudeRings();

    // 3. Active rhythm game logic & notes
    if (mode === "playing") {
      const songTime = now - songStartTime;
      const song = SONGS[activeSongKey];
      progressFill.style.width = `${Math.min(100, (songTime / songDuration) * 100)}%`;

      // Detect missed notes
      for (const n of songNotes) {
        if (!n.hit && !n.missed && songTime - n.time > 0.27) {
          n.missed = true;
          missCount += 1;
          combo = 0;
          audio.playMissThud();
          spawnPopup(layout.stringStrikeXs[n.string], layout.strikeY - 34, "MISS", "#d46a57");
          updateHud();
        }
      }

      drawFallingNotes(songTime, song.travelTime);

      if (songTime >= songDuration) {
        finishSong();
      }
    }

    // 4. Particles, floating feedback & brass thermometer gauge
    drawEffects(dt);
    drawTemperatureGauge();

    requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
})();
