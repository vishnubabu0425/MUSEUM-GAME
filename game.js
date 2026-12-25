(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  // UI Elements
  const hudTime = document.getElementById("hud-time");
  const hudCash = document.getElementById("hud-cash");
  const hudVisitors = document.getElementById("hud-visitors");
  const hudSatisfaction = document.getElementById("hud-satisfaction");
  const hudScore = document.getElementById("hud-score");
  const levelBadge = document.getElementById("level-badge");
  const objectivesList = document.getElementById("objectives-list");
  const alertsList = document.getElementById("alerts-list");
  const inspectorContent = document.getElementById("inspector-content");
  const toolbarItems = document.getElementById("toolbar-items");
  const selectedIndicator = document.getElementById("selected-indicator");
  const ticketSlider = document.getElementById("ticket-slider");
  const ticketPriceLabel = document.getElementById("ticket-price-label");
  const eventBanner = document.getElementById("event-banner");
  const modalOverlay = document.getElementById("modal-overlay");
  const mainMenu = document.getElementById("main-menu");
  const menuPlayBtn = document.getElementById("menu-play-btn");
  const menuLevelsBtn = document.getElementById("menu-levels-btn");
  const menuInstructionsBtn = document.getElementById("menu-instructions-btn");
  const menuExitBtn = document.getElementById("menu-exit-btn");
  const modalTitle = document.getElementById("modal-title");
  const modalSubtitle = document.getElementById("modal-subtitle");
  const modalBody = document.getElementById("modal-body");
  const modalActions = document.getElementById("modal-actions");

  const btnPause = document.getElementById("btn-pause");
  const btn1x = document.getElementById("btn-1x");
  const btn2x = document.getElementById("btn-2x");
  const btnRestart = document.getElementById("btn-restart");
  const btnMute = document.getElementById("btn-mute");
  const btnMenu = document.getElementById("btn-menu");

  // Web Audio API Sound & Ambient Music System
  let audioCtx = null;
  let isMuted = false;
  let musicInterval = null;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    if (audioCtx && !musicInterval) {
      const notes = [261.63, 329.63, 392.0, 493.88, 392.0, 329.63]; // gentle Cmaj7 arpeggio
      let idx = 0;
      musicInterval = setInterval(() => {
        if (isMuted || !audioCtx || state.speed === 0) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[idx % notes.length];
        idx++;
        gain.gain.setValueAtTime(0.025, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + 1.4);
      }, 1500);
    }
  }

  function playSfx(type) {
    if (isMuted) return;
    ensureAudio();
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "click") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "place") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(660, now + 0.12);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === "bonus") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(587.33, now);
      osc.frequency.setValueAtTime(880, now + 0.08);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.start(now);
      osc.stop(now + 0.25);
    } else if (type === "error") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.start(now);
      osc.stop(now + 0.15);
    }
  }

  // Catalog Definitions
  const CATALOG = {
    exhibits: [
      { id: "fossil", name: "Fossil Display", icon: "🦴", cost: 180, appeal: 18, theme: "History", category: "historical", minLevel: 1, color: "#c9a66b", fact: "Prehistoric ammonite & bone specimen from the Jurassic era." },
      { id: "pottery", name: "Local Pottery", icon: "🏺", cost: 140, appeal: 15, theme: "History", category: "artifact", minLevel: 1, color: "#d4845a", fact: "Hand-painted terracotta vessel dating back 2,400 years." },
      { id: "painting", name: "Classic Painting", icon: "🖼️", cost: 220, appeal: 22, theme: "Art", category: "painting", minLevel: 1, color: "#7a9e9f", fact: "Oil-on-canvas landscape celebrated for its dramatic lighting." },
      { id: "geology", name: "Geology Showcase", icon: "💎", cost: 200, appeal: 20, theme: "Science", category: "historical", minLevel: 1, color: "#6c8cd5", fact: "Rare crystalline quartz formed deep underground over millennia." },
      { id: "bust", name: "Marble Bust", icon: "🗿", cost: 240, appeal: 24, theme: "Art", category: "sculpture", minLevel: 1, color: "#b0b8c4", fact: "Carved from a single block of white Carrara marble." },
      { id: "scroll", name: "Ancient Scroll", icon: "📜", cost: 210, appeal: 21, theme: "History", category: "artifact", minLevel: 1, color: "#d6b87c", fact: "Preserved parchment detailing early civic laws and astronomy." },
      { id: "dino", name: "T-Rex Skeleton", icon: "🦖", cost: 360, appeal: 34, theme: "History", category: "historical", minLevel: 2, color: "#b58d52", fact: "A towering apex predator fossilized 66 million years ago." },
      { id: "rocket", name: "Space Capsule", icon: "🚀", cost: 340, appeal: 32, theme: "Science", category: "historical", minLevel: 2, color: "#5c7cfa", fact: "Flown orbital command module with heat-shielded hull." },
      { id: "sculpture", name: "Modern Sculpture", icon: "🗽", cost: 300, appeal: 28, theme: "Art", category: "sculpture", minLevel: 2, color: "#e06c75", fact: "Abstract bronze-and-steel centerpiece symbolizing progress." },
      { id: "pharaoh", name: "Pharaoh Mask", icon: "👑", cost: 380, appeal: 36, theme: "History", category: "artifact", minLevel: 2, color: "#e6b800", fact: "Inlaid gold funerary mask from an ancient royal tomb." },
      { id: "portrait", name: "Renaissance Art", icon: "🎨", cost: 320, appeal: 30, theme: "Art", category: "painting", minLevel: 2, color: "#8e7cc3", fact: "Masterwork portrait famed for its lifelike expression." }
    ],
    amenities: [
      { id: "bench", name: "Bench", icon: "🪑", cost: 60, minLevel: 1, color: "#8d6e63", desc: "Restores visitor energy" },
      { id: "bin", name: "Trash Bin", icon: "🗑️", cost: 40, minLevel: 1, color: "#607d8b", desc: "Reduces litter nearby" },
      { id: "restroom", name: "Restroom", icon: "🚻", cost: 160, minLevel: 1, color: "#4db6ac", desc: "Essential comfort facility" },
      { id: "info", name: "Info Kiosk", icon: "ℹ️", cost: 120, minLevel: 2, color: "#4fc3f7", desc: "Boosts wayfinding & value" },
      { id: "cafe", name: "Cafe & Gift Shop", icon: "☕", cost: 260, minLevel: 2, color: "#ffb74d", desc: "Comfort + extra income" }
    ],
    staff: [
      { id: "janitor", name: "Janitor", icon: "🧹", cost: 100, wage: 40, minLevel: 1, color: "#26a69a", desc: "Cleans litter & exhibits" },
      { id: "docent", name: "Docent / Guide", icon: "🎓", cost: 140, wage: 55, minLevel: 2, color: "#ab47bc", desc: "Boosts exhibit excitement" },
      { id: "security", name: "Security Guard", icon: "🛡️", cost: 130, wage: 50, minLevel: 2, color: "#5c6bc0", desc: "Calms crowds & protects art" }
    ],
    tools: [
      { id: "inspect", name: "Inspect / Select", icon: "🔍", cost: 0, minLevel: 1, desc: "Click any object or visitor" },
      { id: "move", name: "Move Exhibit", icon: "✋", cost: 0, minLevel: 1, desc: "Pick up & reposition" },
      { id: "remove", name: "Sell / Remove", icon: "💸", cost: 0, minLevel: 1, desc: "Refund 50% of item cost" }
    ]
  };

  // Level Definitions
  const LEVELS = {
    1: {
      id: 1,
      name: "Level 1: The Local Wing (Training)",
      subtitle: "Take your time! Arrange exhibits, add basic amenities, and reach 75% satisfaction.",
      startCash: 1200,
      untimed: true,
      shiftDuration: 150,
      targetExhibits: 4,
      targetSatisfaction: 75,
      targetVisitors: 15,
      requireProfit: false,
      requireVip: false,
      spawnInterval: 5.5,
      entrance: { x: 480, y: 555 },
      rooms: [
        { name: "MAIN GALLERY", x: 40, y: 40, w: 880, h: 520, floor: "#e9e2d0", tile: "#dfd6c0" }
      ],
      displayAreas: [
        { x: 180, y: 150, w: 160, h: 110, label: "Fossil & History Zone", capacity: 2 },
        { x: 600, y: 150, w: 160, h: 110, label: "Art & Culture Zone", capacity: 2 },
        { x: 390, y: 260, w: 180, h: 110, label: "Centerpiece Pad", capacity: 2 }
      ],
      walls: [
        { x: 40, y: 40, w: 880, h: 520, isOuter: true }
      ],
      starterItems: [
        { kind: "exhibit", typeId: "fossil", x: 260, y: 200 },
        { kind: "exhibit", typeId: "painting", x: 680, y: 200 },
        { kind: "amenity", typeId: "bin", x: 480, y: 460 }
      ],
      events: [
        { time: 65, triggered: false, title: "🚌 School Group Arriving!", type: "school_group" }
      ],
      obstacles: [
        { x1: 180, y1: 390, x2: 780, y2: 390, speed: 55, label: "Cleaning Cart" }
      ]
    },
    2: {
      id: 2,
      name: "Level 2: The Grand Exhibition Hall",
      subtitle: "Manage 3 themed wings, traffic choke points, full staff, and a VIP Critic inspection.",
      startCash: 2200,
      shiftDuration: 180,
      targetExhibits: 7,
      targetSatisfaction: 85,
      targetVisitors: 45,
      maxVisitors: 45,
      requireProfit: true,
      requireVip: true,
      spawnInterval: 2.8,
      entrance: { x: 480, y: 555 },
      rooms: [
        { name: "ANCIENT HISTORY WING", x: 40, y: 40, w: 270, h: 520, floor: "#ebd9c3", tile: "#dec8ad" },
        { name: "GRAND ATRIUM", x: 310, y: 40, w: 326, h: 520, floor: "#ece8e1", tile: "#ddd7cc" },
        { name: "SCIENCE & ART WING", x: 636, y: 40, w: 284, h: 520, floor: "#dde6ef", tile: "#ccd8e6" }
      ],
      displayAreas: [
        { x: 95, y: 130, w: 160, h: 130, label: "History Pedestals", capacity: 2, requiredTheme: "History" },
        { x: 95, y: 330, w: 160, h: 130, label: "Relic Showcase", capacity: 2, requiredTheme: "History" },
        { x: 393, y: 130, w: 160, h: 110, label: "Atrium Feature", capacity: 2 },
        { x: 393, y: 330, w: 160, h: 110, label: "Atrium Sculpture Plaza", capacity: 2 },
        { x: 700, y: 130, w: 160, h: 130, label: "Space & Tech", capacity: 2, requiredTheme: "Science" },
        { x: 700, y: 330, w: 160, h: 130, label: "Modern Art", capacity: 2, requiredTheme: "Art" }
      ],
      walls: [
        { x: 40, y: 40, w: 880, h: 520, isOuter: true },
        // Left wing divider (History) with doorway gap
        { x: 310, y: 40, w: 14, h: 170 },
        { x: 310, y: 290, w: 14, h: 270 },
        // Right wing divider (Science/Art) with doorway gap
        { x: 636, y: 40, w: 14, h: 170 },
        { x: 636, y: 290, w: 14, h: 270 }
      ],
      wingLabels: [
        { text: "ANCIENT HISTORY WING", x: 175, y: 72 },
        { text: "GRAND ATRIUM", x: 480, y: 72 },
        { text: "SCIENCE & ART WING", x: 785, y: 72 }
      ],
      starterItems: [
        { kind: "exhibit", typeId: "fossil", x: 160, y: 180 },
        { kind: "exhibit", typeId: "rocket", x: 780, y: 180 },
        { kind: "amenity", typeId: "bench", x: 480, y: 310 },
        { kind: "amenity", typeId: "bin", x: 430, y: 480 }
      ],
      events: [
        { time: 50, triggered: false, title: "⚡ Afternoon Rush Hour!", type: "rush_hour" },
        { time: 95, triggered: false, title: "💧 Exhibit Spill Incident!", type: "spill" },
        { time: 120, triggered: false, title: "🧐 VIP Art Critic Arrived!", type: "vip" }
      ],
      obstacles: [
        { x1: 350, y1: 270, x2: 600, y2: 270, speed: 68, label: "Atrium Cart" },
        { x1: 175, y1: 285, x2: 785, y2: 285, speed: 75, label: "Wing Drone" }
      ]
    }
  };

  // Game State
  let state = {
    levelId: 1,
    speed: 1,
    elapsed: 0,
    cash: 1200,
    score: 0,
    revenue: 0,
    expenses: 0,
    ticketPrice: 12,
    activeTab: "exhibits",
    selectedTool: { kind: "tool", id: "inspect" },
    items: [], // exhibits & amenities
    staff: [],
    visitors: [],
    obstacles: [],
    effects: [],
    litter: [],
    totalVisitorsServed: 0,
    satisfactionHistory: [],
    vipScore: null,
    alerts: [],
    inspectedEntity: null,
    movingItem: null,
    spawnTimer: 1.5,
    gameOver: false,
    mouse: { x: 0, y: 0, inside: false },
    keys: {},
    player: {
      x: 480,
      y: 480,
      speed: 175,
      vx: 0,
      vy: 0,
      facing: "down",
      walkCycle: 0,
      isMoving: false
    }
  };

  let lastFrameTime = performance.now();

  // Helpers
  function addAlert(msg) {
    state.alerts.unshift(msg);
    if (state.alerts.length > 5) state.alerts.pop();
    renderAlerts();
  }

  function showBanner(text) {
    eventBanner.textContent = text;
    eventBanner.classList.remove("hidden");
    setTimeout(() => {
      eventBanner.classList.add("hidden");
    }, 4000);
  }

  function formatCountdown(remainingSeconds) {
    const secs = Math.max(0, Math.ceil(remainingSeconds));
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function snapToGrid(val) {
    return Math.round(val / 20) * 20;
  }

  function getDisplayAreaAt(x, y, lvl) {
    return (lvl.displayAreas || []).find(
      a => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h
    );
  }

  function isValidPlacement(x, y, lvl, ignoreUid = null) {
    if (x < 68 || x > 892 || y < 68 || y > 532) return false;
    if (collidesWithWalls(x, y, 22, lvl)) return false;
    if (state.obstacles.some(o => dist(o, { x, y }) < 42)) return false;
    const area = getDisplayAreaAt(x, y, lvl);
    if (area && area.capacity) {
      const countInArea = state.items.filter(
        it => it.uid !== ignoreUid && it.kind === "exhibit" &&
              it.x >= area.x && it.x <= area.x + area.w &&
              it.y >= area.y && it.y <= area.y + area.h
      ).length;
      if (countInArea >= area.capacity) return false;
    }
    return !state.items.some(it => it.uid !== ignoreUid && dist(it, { x, y }) < 46);
  }

  function getCatalogItem(kind, typeId) {
    if (kind === "exhibit") return CATALOG.exhibits.find(e => e.id === typeId);
    if (kind === "amenity") return CATALOG.amenities.find(a => a.id === typeId);
    if (kind === "staff") return CATALOG.staff.find(s => s.id === typeId);
    return null;
  }

  // Level Setup
  function startLevel(levelId) {
    const lvl = LEVELS[levelId];
    lvl.events.forEach(e => (e.triggered = false));

    state = {
      levelId,
      speed: 1,
      elapsed: 0,
      cash: lvl.startCash,
      score: 0,
      revenue: 0,
      expenses: 0,
      ticketPrice: levelId === 1 ? 12 : 16,
      activeTab: "exhibits",
      selectedTool: { kind: "tool", id: "inspect" },
      items: [],
      staff: [],
      visitors: [],
      obstacles: (lvl.obstacles || []).map(o => ({
        ...o,
        x: o.x1,
        y: o.y1,
        dir: 1
      })),
      effects: [],
      litter: [],
      totalVisitorsServed: 0,
      satisfactionHistory: [],
      vipScore: null,
      alerts: [
        `Opened ${lvl.name}`,
        ...(lvl.untimed ? ["🎓 Training: Place 4+ exhibits in display areas & reach 75% satisfaction!"] : [])
      ],
      inspectedEntity: null,
      movingItem: null,
      spawnTimer: 1.5,
      gameOver: false,
      mouse: { x: 0, y: 0, inside: false },
      keys: state.keys || {},
      player: {
        x: 480,
        y: 480,
        speed: 175,
        vx: 0,
        vy: 0,
        facing: "down",
        walkCycle: 0,
        isMoving: false
      }
    };

    lvl.starterItems.forEach(s => {
      const def = getCatalogItem(s.kind, s.typeId);
      state.items.push({
        uid: Math.random().toString(36).slice(2),
        kind: s.kind,
        typeId: s.typeId,
        x: s.x,
        y: s.y,
        condition: 100,
        def
      });
    });

    ticketSlider.value = state.ticketPrice;
    ticketPriceLabel.textContent = `$${state.ticketPrice}`;
    levelBadge.textContent = lvl.name;
    setSpeed(1);
    renderToolbar();
    renderObjectives();
    renderAlerts();
    updateInspector(null);
    modalOverlay.classList.add("hidden");
  }

  function setSpeed(spd) {
    state.speed = spd;
    btnPause.classList.toggle("active", spd === 0);
    btn1x.classList.toggle("active", spd === 1);
    btn2x.classList.toggle("active", spd === 2);
  }

  // Theme Synergy: count matching theme exhibits within 170px
  function getSynergyBonus(exhibit) {
    if (exhibit.kind !== "exhibit") return 0;
    const nearbySame = state.items.filter(
      other =>
        other !== exhibit &&
        other.kind === "exhibit" &&
        other.def.theme === exhibit.def.theme &&
        dist(exhibit, other) < 170
    );
    return nearbySame.length >= 2 ? 10 : nearbySame.length === 1 ? 5 : 0;
  }

  function isInsideDisplayArea(item, lvl) {
    return (lvl.displayAreas || []).some(
      a => item.x >= a.x && item.x <= a.x + a.w && item.y >= a.y && item.y <= a.y + a.h
    );
  }

  function getArrangementScore(exhibit, lvl) {
    let bonus = getSynergyBonus(exhibit);
    let reason = bonus > 0 ? "Nice synergy!" : "";
    const area = getDisplayAreaAt(exhibit.x, exhibit.y, lvl);
    if (area) {
      if (area.requiredTheme && area.requiredTheme !== exhibit.def.theme) {
        bonus -= 5;
        reason = "Wrong wing theme!";
      } else {
        bonus += area.requiredTheme ? 8 : 5;
        if (!reason) reason = area.requiredTheme ? "Perfect theme match!" : "Great display spot!";
      }
    }
    const cramped = state.items.some(
      other => other !== exhibit && dist(exhibit, other) < 58
    );
    if (cramped) {
      bonus -= 8;
      reason = "Too cramped!";
    }
    if (exhibit.condition < 50) {
      bonus -= 6;
      reason = "Needs cleaning!";
    }
    return { bonus, reason };
  }

  // Spawn Visitor
  function spawnVisitor(forcedType = null) {
    const lvl = LEVELS[state.levelId];
    let type = forcedType;
    if (!type) {
      const r = Math.random();
      if (state.levelId === 1) {
        if (r < 0.45) type = "Tourist";
        else if (r < 0.75) type = "Family";
        else type = "Senior";
      } else {
        if (r < 0.28) type = "Tourist";
        else if (r < 0.48) type = "Family";
        else if (r < 0.68) type = "Student";
        else if (r < 0.84) type = "Photographer";
        else if (r < 0.94) type = "Senior";
        else type = "Critic";
      }
    }

    const icons = {
      Tourist: "🧑",
      Family: "👨‍👩‍👧",
      Student: "🎒",
      Senior: "👴",
      Photographer: "📸",
      Critic: "🧐"
    };

    // Ticket purchase
    const ticketVal = state.ticketPrice;
    state.cash += ticketVal;
    state.revenue += ticketVal;

    const v = {
      uid: Math.random().toString(36).slice(2),
      type,
      icon: icons[type] || "🧑",
      x: lvl.entrance.x + (Math.random() * 30 - 15),
      y: lvl.entrance.y - 10,
      target: null,
      state: "wandering", // wandering | viewing | resting | leaving
      timer: 0,
      energy: 100,
      satisfaction: 85,
      visitedExhibits: new Set(),
      visitDuration: 0,
      maxStay: 26 + Math.random() * 14,
      walkCycle: Math.random() * Math.PI * 2,
      isMoving: false
    };

    // Value penalty if ticket is overpriced
    const fairPrice = state.levelId === 1 ? 14 : 20;
    if (ticketVal > fairPrice) {
      v.satisfaction -= (ticketVal - fairPrice) * 1.6;
    }

    state.visitors.push(v);
    state.totalVisitorsServed++;
  }

  // Update Simulation
  function update(dt) {
    if (state.speed === 0 || state.gameOver) return;
    const simDt = dt * state.speed;
    const lvl = LEVELS[state.levelId];

    updatePlayer(dt, lvl);
    state.elapsed += simDt;

    // Update placement effects
    for (let i = state.effects.length - 1; i >= 0; i--) {
      state.effects[i].life -= dt;
      state.effects[i].radius += dt * 75;
      if (state.effects[i].life <= 0) state.effects.splice(i, 1);
    }

    // Update Moving Obstacles
    state.obstacles.forEach(o => {
      const target = o.dir === 1 ? { x: o.x2, y: o.y2 } : { x: o.x1, y: o.y1 };
      moveTowards(o, target, o.speed * simDt);
      if (dist(o, target) < 4) {
        o.dir *= -1;
      }
    });

    // Check scripted events
    lvl.events.forEach(ev => {
      if (!ev.triggered && state.elapsed >= ev.time) {
        ev.triggered = true;
        showBanner(ev.title);
        addAlert(ev.title);
        if (ev.type === "school_group") {
          for (let i = 0; i < 5; i++) spawnVisitor("Student");
        } else if (ev.type === "rush_hour") {
          for (let i = 0; i < 6; i++) spawnVisitor();
        } else if (ev.type === "spill") {
          for (let i = 0; i < 4; i++) {
            state.litter.push({
              x: 200 + Math.random() * 560,
              y: 140 + Math.random() * 340
            });
          }
        } else if (ev.type === "vip") {
          spawnVisitor("Critic");
        }
      }
    });

    // Spawn visitors
    state.spawnTimer -= simDt;
    const maxVis = lvl.maxVisitors || 32;
    if (state.spawnTimer <= 0 && state.visitors.length < maxVis) {
      spawnVisitor();
      state.spawnTimer = lvl.spawnInterval * (0.8 + Math.random() * 0.4);
    }

    // Exhibits wear down slowly
    state.items.forEach(item => {
      if (item.kind === "exhibit") {
        item.condition = Math.max(20, item.condition - simDt * 0.35);
      }
    });

    // Update Staff
    state.staff.forEach(s => {
      if (s.typeId === "janitor") {
        // Seek nearest litter or dirty exhibit
        let target = state.litter[0];
        if (!target) {
          target = state.items.find(i => i.kind === "exhibit" && i.condition < 80);
        }
        if (target) {
          moveTowards(s, target, 75 * simDt);
          if (dist(s, target) < 18) {
            if (state.litter.includes(target)) {
              state.litter = state.litter.filter(l => l !== target);
            } else if (target.condition !== undefined) {
              target.condition = 100;
            }
          }
        } else {
          patrol(s, simDt);
        }
      } else {
        patrol(s, simDt);
      }
    });

    // Update Visitors
    for (let i = state.visitors.length - 1; i >= 0; i--) {
      const v = state.visitors[i];
      v.visitDuration += simDt;
      v.energy = Math.max(0, v.energy - simDt * 2.2);

      // Random litter drop
      if (Math.random() < 0.004 * simDt * 10) {
        const nearBin = state.items.some(it => it.typeId === "bin" && dist(it, v) < 120);
        if (!nearBin) {
          state.litter.push({ x: v.x, y: v.y });
        }
      }

      // Cleanliness penalty from nearby litter
      const nearbyLitter = state.litter.filter(l => dist(l, v) < 90).length;
      if (nearbyLitter > 0) {
        v.satisfaction -= nearbyLitter * 1.2 * simDt;
      }

      // Docent & Info Kiosk bonus
      const nearDocent = state.staff.some(s => s.typeId === "docent" && dist(s, v) < 110);
      if (nearDocent) v.satisfaction += 0.8 * simDt;

      // Leave if time is up
      if (v.visitDuration >= v.maxStay && v.state !== "leaving") {
        v.state = "leaving";
        v.target = { x: lvl.entrance.x, y: lvl.entrance.y + 10 };
      }

      if (v.state === "leaving") {
        v.isMoving = true;
        v.walkCycle += simDt * 10;
        moveTowards(v, v.target, 68 * simDt, lvl);
        if (dist(v, v.target) < 16) {
          const finalSat = Math.max(0, Math.min(100, v.satisfaction));
          state.satisfactionHistory.push(finalSat);
          if (finalSat >= 85) state.score += 50;
          else if (finalSat >= 70) state.score += 25;
          if (v.type === "Critic") {
            state.vipScore = Math.round(finalSat);
          }
          state.visitors.splice(i, 1);
          continue;
        }
      } else if (v.state === "viewing" || v.state === "resting") {
        v.isMoving = false;
        v.walkCycle += simDt * 3;
        v.timer -= simDt;
        if (v.timer <= 0) {
          v.state = "wandering";
          v.target = null;
        }
      } else {
        v.isMoving = true;
        v.walkCycle += simDt * 10;
        // Pick a target
        if (!v.target) {
          if (v.energy < 35) {
            const bench = state.items.find(it => it.typeId === "bench");
            if (bench) {
              v.target = bench;
            }
          }
          if (!v.target) {
            const exhibits = state.items.filter(
              it => it.kind === "exhibit" && !v.visitedExhibits.has(it.uid)
            );
            if (exhibits.length > 0) {
              v.target = exhibits[Math.floor(Math.random() * exhibits.length)];
            } else {
              // Wander randomly
              v.target = {
                x: 90 + Math.random() * 780,
                y: 90 + Math.random() * 420
              };
            }
          }
        }

        moveTowards(v, v.target, 56 * simDt, lvl);
        if (dist(v, v.target) < 22) {
          if (v.target.kind === "exhibit") {
            v.visitedExhibits.add(v.target.uid);
            const { bonus, reason } = getArrangementScore(v.target, lvl);
            const condFactor = v.target.condition / 100;
            const gain = (v.target.def.appeal * 0.25 + bonus * 0.45) * condFactor;
            v.satisfaction = Math.max(0, Math.min(100, v.satisfaction + gain));
            v.feedbackText = reason || (gain >= 5 ? "Inspiring!" : "Interesting");
            v.feedbackGood = gain >= 3;
            v.state = "viewing";
            v.timer = 2.6;
          } else if (v.target.typeId === "bench") {
            v.energy = 100;
            v.satisfaction = Math.min(100, v.satisfaction + 6);
            v.state = "resting";
            v.timer = 2.0;
          } else if (v.target.typeId === "cafe") {
            state.cash += 8;
            state.revenue += 8;
            v.energy = 100;
            v.satisfaction = Math.min(100, v.satisfaction + 8);
            v.state = "resting";
            v.timer = 2.0;
          } else {
            v.target = null;
          }
        }
      }

      v.satisfaction = Math.max(0, Math.min(100, v.satisfaction));
    }

    // Check End of Shift (Level 2) or Training Completion (Level 1)
    if (lvl.untimed) {
      const exhibitCount = state.items.filter(it => it.kind === "exhibit").length;
      const avgSat = getAverageSatisfaction();
      if (
        exhibitCount >= (lvl.targetExhibits || 0) &&
        avgSat >= lvl.targetSatisfaction &&
        state.totalVisitorsServed >= lvl.targetVisitors
      ) {
        endLevel();
      }
    } else if (state.elapsed >= lvl.shiftDuration) {
      endLevel();
    }

    // Check Bankruptcy
    if (state.cash < -200) {
      endLevel(true);
    }

    updateHUD();
  }

  function updatePlayer(dt, lvl) {
    const p = state.player;
    let dx = 0;
    let dy = 0;
    if (state.keys["ArrowUp"] || state.keys["KeyW"]) dy -= 1;
    if (state.keys["ArrowDown"] || state.keys["KeyS"]) dy += 1;
    if (state.keys["ArrowLeft"] || state.keys["KeyA"]) dx -= 1;
    if (state.keys["ArrowRight"] || state.keys["KeyD"]) dx += 1;

    p.isMoving = dx !== 0 || dy !== 0;
    if (p.isMoving) {
      const len = Math.hypot(dx, dy);
      dx /= len;
      dy /= len;

      if (Math.abs(dx) > Math.abs(dy)) {
        p.facing = dx > 0 ? "right" : "left";
      } else {
        p.facing = dy > 0 ? "down" : "up";
      }

      const nextX = p.x + dx * p.speed * dt;
      const nextY = p.y + dy * p.speed * dt;
      if (!collidesWithWalls(nextX, p.y, 14, lvl)) p.x = nextX;
      if (!collidesWithWalls(p.x, nextY, 14, lvl)) p.y = nextY;

      p.walkCycle += dt * 12;
    } else {
      p.walkCycle += dt * 3; // gentle idle breathing
    }
  }

  function collidesWithWalls(x, y, radius, lvl) {
    if (x - radius < 46 || x + radius > 914 || y - radius < 46 || y + radius > 554) {
      return true;
    }
    return lvl.walls.some(w => {
      if (w.isOuter) return false;
      return (
        x + radius > w.x &&
        x - radius < w.x + w.w &&
        y + radius > w.y &&
        y - radius < w.y + w.h
      );
    });
  }

  function moveTowards(entity, target, step, lvl = null) {
    let tx = target.x;
    let ty = target.y;

    // Doorway-aware routing for Level 2 interior walls (x=310 and x=636, doorway y=210..290)
    if (lvl && lvl.id === 2) {
      const doorwayY = 250;
      if ((entity.x < 310 && tx > 324) || (entity.x > 324 && tx < 310)) {
        if (Math.abs(entity.y - doorwayY) > 28) {
          tx = 317;
          ty = doorwayY;
        }
      } else if ((entity.x < 636 && tx > 650) || (entity.x > 650 && tx < 636)) {
        if (Math.abs(entity.y - doorwayY) > 28) {
          tx = 643;
          ty = doorwayY;
        }
      }
    }

    const dx = tx - entity.x;
    const dy = ty - entity.y;
    const d = Math.hypot(dx, dy);
    if (d <= step || d === 0) {
      entity.x = tx;
      entity.y = ty;
    } else {
      entity.x += (dx / d) * step;
      entity.y += (dy / d) * step;
    }
  }

  function patrol(s, simDt) {
    if (!s.patrolTarget || dist(s, s.patrolTarget) < 15) {
      s.patrolTarget = {
        x: 90 + Math.random() * 780,
        y: 90 + Math.random() * 420
      };
    }
    moveTowards(s, s.patrolTarget, 45 * simDt);
  }

  function getAverageSatisfaction() {
    const active = state.visitors.map(v => v.satisfaction);
    const all = state.satisfactionHistory.concat(active);
    if (all.length === 0) return 100;
    return Math.round(all.reduce((a, b) => a + b, 0) / all.length);
  }

  function endLevel(bankrupt = false) {
    state.gameOver = true;
    const lvl = LEVELS[state.levelId];
    const avgSat = getAverageSatisfaction();
    const profit = state.revenue - state.expenses;

    const exhibitCount = state.items.filter(it => it.kind === "exhibit").length;
    const metExhibits = !lvl.targetExhibits || exhibitCount >= lvl.targetExhibits;
    const metSat = avgSat >= lvl.targetSatisfaction;
    const metVis = state.totalVisitorsServed >= lvl.targetVisitors;
    const metProfit = !lvl.requireProfit || profit >= 0;
    const metVip = !lvl.requireVip || (state.vipScore !== null && state.vipScore >= 80);

    const won = !bankrupt && metExhibits && metSat && metVis && metProfit && metVip;
    const satBonus = avgSat * 10;
    const finalScore = state.score + satBonus + Math.max(0, profit);

    if (won) {
      modalTitle.textContent = "🎉 Victory — Level Complete!";
      modalSubtitle.textContent = `Congratulations! You achieved ${avgSat}% satisfaction and completed ${lvl.name}.`;
    } else if (bankrupt) {
      modalTitle.textContent = "💸 Defeat — Museum Bankrupt!";
      modalSubtitle.textContent = "Your cash reserves ran too low to keep the museum open.";
    } else {
      modalTitle.textContent = "⏰ Defeat — Time Expired!";
      modalSubtitle.textContent = "The shift ended before all museum objectives were completed.";
    }

    const exhibitCountFinal = state.items.filter(it => it.kind === "exhibit").length;
    modalBody.innerHTML = `
      ${lvl.targetExhibits ? `<p>${metExhibits ? "✅" : "❌"} <strong>Exhibits Arranged:</strong> ${exhibitCountFinal} / ${lvl.targetExhibits}</p>` : ""}
      <p>${metSat ? "✅" : "❌"} <strong>Average Satisfaction:</strong> ${avgSat}% (Target: ${lvl.targetSatisfaction}%)</p>
      <p>${metVis ? "✅" : "❌"} <strong>Visitors Hosted:</strong> ${state.totalVisitorsServed} / ${lvl.targetVisitors}</p>
      ${lvl.requireProfit ? `<p>${metProfit ? "✅" : "❌"} <strong>Net Profit:</strong> $${profit} (Revenue $${state.revenue} − Expenses $${state.expenses})</p>` : `<p><strong>Net Profit:</strong> $${profit}</p>`}
      ${lvl.requireVip ? `<p>${metVip ? "✅" : "❌"} <strong>VIP Critic Score:</strong> ${state.vipScore ?? "N/A"}% (Target: 80%)</p>` : ""}
      <hr style="border-color:#2c3446; margin:10px 0;" />
      <p><strong>Arrangement &amp; Guest Points:</strong> ${state.score}</p>
      <p><strong>Satisfaction Bonus:</strong> +${satBonus}</p>
      <p style="font-size:1.1rem; color:#f5b942;"><strong>🏆 Final Score: ${finalScore}</strong></p>
    `;

    modalActions.innerHTML = "";
    const retryBtn = document.createElement("button");
    retryBtn.className = "secondary-btn";
    retryBtn.textContent = "Retry Level";
    retryBtn.onclick = () => startLevel(state.levelId);
    modalActions.appendChild(retryBtn);

    if (won && state.levelId === 1) {
      const nextBtn = document.createElement("button");
      nextBtn.className = "primary-btn";
      nextBtn.textContent = "Next: Level 2 →";
      nextBtn.onclick = () => startLevel(2);
      modalActions.appendChild(nextBtn);
    }

    modalOverlay.classList.remove("hidden");
  }

  // Rendering
  function render() {
    const lvl = LEVELS[state.levelId];
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 1. Exterior Museum Courtyard Background
    const bgGrad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    bgGrad.addColorStop(0, "#1d2633");
    bgGrad.addColorStop(1, "#141a24");
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Landscaped greenery strips outside the museum
    ctx.fillStyle = "#26402f";
    ctx.fillRect(10, 10, canvas.width - 20, 22);
    ctx.fillRect(10, canvas.height - 32, canvas.width - 20, 22);

    // Building drop shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(46, 46, 880, 520);

    // 2. Museum Rooms & Themed Floors
    (lvl.rooms || []).forEach(room => {
      ctx.fillStyle = room.floor;
      ctx.fillRect(room.x, room.y, room.w, room.h);

      ctx.save();
      ctx.beginPath();
      ctx.rect(room.x, room.y, room.w, room.h);
      ctx.clip();

      ctx.strokeStyle = room.tile;
      ctx.lineWidth = 1;
      for (let x = room.x; x <= room.x + room.w; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, room.y);
        ctx.lineTo(x, room.y + room.h);
        ctx.stroke();
      }
      for (let y = room.y; y <= room.y + room.h; y += 40) {
        ctx.beginPath();
        ctx.moveTo(room.x, y);
        ctx.lineTo(room.x + room.w, y);
        ctx.stroke();
      }
      ctx.restore();
    });

    // 3. Dedicated Display Areas (Carpets + Spotlights)
    (lvl.displayAreas || []).forEach(area => {
      ctx.fillStyle = "rgba(139, 94, 60, 0.12)";
      ctx.beginPath();
      ctx.roundRect(area.x, area.y, area.w, area.h, 10);
      ctx.fill();

      ctx.strokeStyle = "rgba(181, 141, 82, 0.55)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Subtle spotlight glow
      const cx = area.x + area.w / 2;
      const cy = area.y + area.h / 2;
      const spot = ctx.createRadialGradient(cx, cy, 8, cx, cy, area.w * 0.55);
      spot.addColorStop(0, "rgba(255, 244, 214, 0.35)");
      spot.addColorStop(1, "rgba(255, 244, 214, 0)");
      ctx.fillStyle = spot;
      ctx.fillRect(area.x, area.y, area.w, area.h);

      const countInArea = state.items.filter(
        it => it.kind === "exhibit" && it.x >= area.x && it.x <= area.x + area.w && it.y >= area.y && it.y <= area.y + area.h
      ).length;
      const capText = area.capacity ? ` (${countInArea}/${area.capacity})` : "";
      const themeText = area.requiredTheme ? ` [${area.requiredTheme}]` : "";
      ctx.fillStyle = countInArea >= (area.capacity || 99) ? "rgba(180, 60, 60, 0.75)" : "rgba(60, 50, 38, 0.65)";
      ctx.font = "600 10px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText(area.label.toUpperCase() + themeText + capText, cx, area.y + area.h - 8);
    });

    // Wing labels
    if (lvl.wingLabels) {
      ctx.fillStyle = "rgba(40, 48, 64, 0.55)";
      ctx.font = "bold 12px Segoe UI";
      ctx.textAlign = "center";
      lvl.wingLabels.forEach(w => ctx.fillText(w.text, w.x, w.y));
    }

    // 4. Walls with Architectural Trim
    lvl.walls.forEach(w => {
      if (w.isOuter) {
        ctx.strokeStyle = "#2c3446";
        ctx.lineWidth = 8;
        ctx.strokeRect(w.x, w.y, w.w, w.h);
        ctx.strokeStyle = "#c9a66b";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(w.x + 4, w.y + 4, w.w - 8, w.h - 8);
      } else {
        ctx.fillStyle = "#2c3446";
        ctx.fillRect(w.x, w.y, w.w, w.h);
        ctx.fillStyle = "#48546e";
        ctx.fillRect(w.x + 2, w.y + 2, w.w - 4, w.h - 4);
      }
    });

    // Entrance & Welcome Mat
    ctx.fillStyle = "#8b2635";
    ctx.fillRect(lvl.entrance.x - 42, lvl.entrance.y - 22, 84, 18);
    ctx.fillStyle = "#4ade80";
    ctx.fillRect(lvl.entrance.x - 40, lvl.entrance.y - 6, 80, 10);
    ctx.fillStyle = "#eef2f7";
    ctx.font = "bold 10px Segoe UI";
    ctx.textAlign = "center";
    ctx.fillText("ENTRANCE", lvl.entrance.x, lvl.entrance.y + 18);

    // Litter
    state.litter.forEach(l => {
      ctx.font = "14px Segoe UI";
      ctx.fillText("🗑️", l.x, l.y);
    });

    // Items (Exhibits & Amenities)
    state.items.forEach(item => {
      if (state.selectedItemUid === item.uid) {
        ctx.beginPath();
        ctx.arc(item.x, item.y, 31, 0, Math.PI * 2);
        ctx.strokeStyle = "#4cc9f0";
        ctx.lineWidth = 3;
        ctx.stroke();
      }
      const synergy = getSynergyBonus(item);
      if (synergy > 0) {
        ctx.beginPath();
        ctx.arc(item.x, item.y, 28, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(245, 185, 66, 0.55)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      if (item.kind === "exhibit") {
        const cat = item.def.category;
        if (cat === "painting") {
          // Ornate gold-framed painting
          ctx.fillStyle = "#c9a66b";
          ctx.fillRect(item.x - 22, item.y - 18, 44, 36);
          ctx.fillStyle = item.def.color;
          ctx.fillRect(item.x - 18, item.y - 14, 36, 28);
        } else if (cat === "sculpture") {
          // Stepped marble plinth
          ctx.fillStyle = "#d8dce3";
          ctx.beginPath();
          ctx.arc(item.x, item.y, 21, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#8a94a6";
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (cat === "artifact") {
          // Glass display case with diagonal shine
          ctx.fillStyle = item.def.color;
          ctx.beginPath();
          ctx.roundRect(item.x - 20, item.y - 20, 40, 40, 6);
          ctx.fill();
          ctx.strokeStyle = "#80deea";
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.strokeStyle = "rgba(255,255,255,0.45)";
          ctx.beginPath();
          ctx.moveTo(item.x - 14, item.y - 14);
          ctx.lineTo(item.x - 4, item.y - 18);
          ctx.stroke();
        } else {
          // Historical object pedestal
          ctx.fillStyle = item.def.color;
          ctx.beginPath();
          ctx.roundRect(item.x - 20, item.y - 20, 40, 40, 8);
          ctx.fill();
          ctx.strokeStyle = "#4a3c2c";
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      } else {
        ctx.fillStyle = item.def.color;
        ctx.beginPath();
        ctx.roundRect(item.x - 20, item.y - 20, 40, 40, 8);
        ctx.fill();
      }

      ctx.font = "20px Segoe UI";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.def.icon, item.x, item.y);

      // Condition bar for exhibits
      if (item.kind === "exhibit") {
        ctx.fillStyle = "#111";
        ctx.fillRect(item.x - 16, item.y + 23, 32, 4);
        ctx.fillStyle = item.condition > 60 ? "#4ade80" : item.condition > 35 ? "#fbbf24" : "#f87171";
        ctx.fillRect(item.x - 16, item.y + 23, (32 * item.condition) / 100, 4);
      }
    });

    // Moving Obstacles
    state.obstacles.forEach(o => {
      // Subtle patrol track
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = "rgba(248, 113, 113, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(o.x1, o.y1);
      ctx.lineTo(o.x2, o.y2);
      ctx.stroke();
      ctx.restore();

      // Obstacle body
      ctx.fillStyle = "#f59e0b";
      ctx.beginPath();
      ctx.arc(o.x, o.y, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#78350f";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.font = "16px Segoe UI";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("🚧", o.x, o.y);
    });

    // Staff
    state.staff.forEach(s => {
      ctx.fillStyle = s.def.color;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = "14px Segoe UI";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(s.def.icon, s.x, s.y);
    });

    // Visitors
    state.visitors.forEach(v => {
      const bob = v.isMoving ? Math.abs(Math.sin(v.walkCycle)) * 2.5 : Math.sin(v.walkCycle) * 0.6;
      const stride = v.isMoving ? Math.sin(v.walkCycle) * 3 : 0;

      // Shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.2)";
      ctx.beginPath();
      ctx.ellipse(v.x, v.y + 11, 9, 4, 0, 0, Math.PI * 2);
      ctx.fill();

      // Animated feet
      ctx.fillStyle = "#2c3446";
      ctx.beginPath();
      ctx.arc(v.x - 4, v.y + 9 + stride * 0.4, 2.5, 0, Math.PI * 2);
      ctx.arc(v.x + 4, v.y + 9 - stride * 0.4, 2.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = v.type === "Critic" ? "#f5b942" : "#ffffff";
      ctx.beginPath();
      ctx.arc(v.x, v.y - bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#2c3446";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.font = "13px Segoe UI";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(v.icon, v.x, v.y - bob);

      // Mood dot
      ctx.fillStyle = v.satisfaction >= 75 ? "#4ade80" : v.satisfaction >= 50 ? "#fbbf24" : "#f87171";
      ctx.beginPath();
      ctx.arc(v.x + 9, v.y - 9 - bob, 4, 0, Math.PI * 2);
      ctx.fill();

      // Reaction bubble when viewing an exhibit
      if (v.state === "viewing") {
        ctx.font = "11px Segoe UI";
        const react = v.feedbackGood === false ? "😞" : v.satisfaction >= 85 ? "😍" : v.satisfaction >= 65 ? "😊" : "😐";
        ctx.fillText(react, v.x, v.y - 20 - bob);
        if (v.feedbackText) {
          ctx.font = "bold 9px Segoe UI";
          ctx.fillStyle = v.feedbackGood ? "#166534" : "#991b1b";
          ctx.fillText(v.feedbackText, v.x, v.y - 31 - bob);
        }
      }
    });

    // Museum Manager (Player Character)
    renderPlayer();

    // Placement Ripple Effects
    state.effects.forEach(ef => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, ef.life * 2);
      ctx.strokeStyle = ef.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(ef.x, ef.y, ef.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });

    // Interactive prompt when Manager is near an exhibit
    const nearEx = state.items.find(it => it.kind === "exhibit" && dist(it, state.player) < 48);
    if (nearEx) {
      ctx.fillStyle = "rgba(27, 32, 43, 0.9)";
      ctx.beginPath();
      ctx.roundRect(state.player.x - 52, state.player.y - 44, 104, 18, 6);
      ctx.fill();
      ctx.fillStyle = "#f5b942";
      ctx.font = "bold 10px Segoe UI";
      ctx.textAlign = "center";
      ctx.fillText("Press E: Inspect/Polish", state.player.x, state.player.y - 35);
    }

    // Placement & Move preview
    const isPlacing =
      state.selectedTool.kind === "exhibit" ||
      state.selectedTool.kind === "amenity" ||
      state.selectedTool.kind === "staff";

    if (state.mouse.inside && (isPlacing || state.movingItem)) {
      const sx = snapToGrid(state.mouse.x);
      const sy = snapToGrid(state.mouse.y);
      const def = state.movingItem
        ? state.movingItem.def
        : getCatalogItem(state.selectedTool.kind, state.selectedTool.id);
      const valid =
        state.selectedTool.kind === "staff"
          ? !collidesWithWalls(sx, sy, 16, lvl)
          : isValidPlacement(sx, sy, lvl, state.movingItem ? state.movingItem.uid : null);
      const canAfford = state.movingItem || (def && state.cash >= def.cost);
      const ok = valid && canAfford;

      ctx.save();
      ctx.globalAlpha = 0.78;
      ctx.fillStyle = ok ? "rgba(74, 222, 128, 0.3)" : "rgba(248, 113, 113, 0.35)";
      ctx.strokeStyle = ok ? "#4ade80" : "#f87171";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(sx, sy, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (def) {
        ctx.font = "20px Segoe UI";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(def.icon, sx, sy);
        ctx.font = "bold 10px Segoe UI";
        ctx.fillStyle = ok ? "#1b202b" : "#f87171";
        const msg = !canAfford ? "Need Cash" : !valid ? "Blocked / Overlap" : state.movingItem ? "Click to Drop" : "Click to Place";
        ctx.fillText(msg, sx, sy + 32);
      }
      ctx.restore();
    }
  }

  function renderPlayer() {
    const p = state.player;
    const bob = p.isMoving ? Math.abs(Math.sin(p.walkCycle)) * 3 : Math.sin(p.walkCycle) * 0.8;
    const stride = p.isMoving ? Math.sin(p.walkCycle) * 4 : 0;

    // Shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 13, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated feet
    ctx.fillStyle = "#1b202b";
    ctx.beginPath();
    ctx.arc(p.x - 5, p.y + 10 + stride * 0.5, 3.2, 0, Math.PI * 2);
    ctx.arc(p.x + 5, p.y + 10 - stride * 0.5, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // Golden manager aura
    ctx.strokeStyle = "rgba(245, 185, 66, 0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y - bob, 16, 0, Math.PI * 2);
    ctx.stroke();

    // Suit body
    ctx.fillStyle = "#273043";
    ctx.beginPath();
    ctx.arc(p.x, p.y - bob, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#f5b942";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Character icon
    ctx.font = "16px Segoe UI";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("🧑‍💼", p.x, p.y - bob);

    // Label
    ctx.fillStyle = "#1b202b";
    ctx.font = "bold 9px Segoe UI";
    ctx.fillText("MANAGER", p.x, p.y - 22 - bob);
  }

  // UI Updates
  function updateHUD() {
    const lvl = LEVELS[state.levelId];
    const avgSat = getAverageSatisfaction();
    const stars = avgSat >= 90 ? "⭐⭐⭐⭐⭐" : avgSat >= 75 ? "⭐⭐⭐⭐" : avgSat >= 60 ? "⭐⭐⭐" : "⭐⭐";

    if (lvl.untimed) {
      hudTime.textContent = "Training (No Limit)";
      hudTime.style.color = "";
    } else {
      const remaining = Math.max(0, lvl.shiftDuration - state.elapsed);
      hudTime.textContent = formatCountdown(remaining);
      hudTime.style.color = remaining <= 30 ? "#f87171" : remaining <= 60 ? "#fbbf24" : "";
    }
    hudCash.textContent = `$${Math.round(state.cash)}`;
    hudVisitors.textContent = `${state.totalVisitorsServed} / ${lvl.targetVisitors}`;
    hudSatisfaction.textContent = `${avgSat}% ${stars}`;
    hudScore.textContent = state.score;

    renderObjectives(avgSat);
  }

  function renderObjectives(avgSat = getAverageSatisfaction()) {
    const lvl = LEVELS[state.levelId];
    const profit = state.revenue - state.expenses;
    const exhibitCount = state.items.filter(it => it.kind === "exhibit").length;
    const rows = [];
    if (lvl.targetExhibits) {
      rows.push({
        done: exhibitCount >= lvl.targetExhibits,
        text: `Arrange ≥ ${lvl.targetExhibits} exhibits (${exhibitCount}/${lvl.targetExhibits})`
      });
    }
    rows.push(
      {
        done: avgSat >= lvl.targetSatisfaction,
        text: `Satisfaction ≥ ${lvl.targetSatisfaction}% (Now: ${avgSat}%)`
      },
      {
        done: state.totalVisitorsServed >= lvl.targetVisitors,
        text: `Host ≥ ${lvl.targetVisitors} visitors (${state.totalVisitorsServed}/${lvl.targetVisitors})`
      }
    );
    if (lvl.requireProfit) {
      rows.push({
        done: profit >= 0,
        text: `Positive daily profit ($${profit})`
      });
    }
    if (lvl.requireVip) {
      rows.push({
        done: state.vipScore !== null && state.vipScore >= 80,
        text: `VIP Critic ≥ 80% (${state.vipScore !== null ? state.vipScore + "%" : "Pending"})`
      });
    }

    objectivesList.innerHTML = rows
      .map(r => `<li class="${r.done ? "obj-done" : "obj-pending"}">${r.done ? "✅" : "⬜"} ${r.text}</li>`)
      .join("");
  }

  function renderAlerts() {
    alertsList.innerHTML = state.alerts.map(a => `<li>${a}</li>`).join("");
  }

  function renderToolbar() {
    const tab = state.activeTab;
    const list = CATALOG[tab] || [];
    toolbarItems.innerHTML = "";

    const tool = state.selectedTool;
    if (tool.kind === "tool") {
      const t = CATALOG.tools.find(x => x.id === tool.id);
      selectedIndicator.textContent = `Selected: ${t ? t.icon + " " + t.name : "Inspect"}`;
    } else {
      const def = getCatalogItem(tool.kind, tool.id);
      if (def) {
        selectedIndicator.textContent = `Selected: ${def.icon} ${def.name} ($${def.cost}) — Click floor to place`;
      }
    }

    list.forEach(item => {
      const locked = item.minLevel > state.levelId;
      const div = document.createElement("div");
      const kind = tab === "exhibits" ? "exhibit" : tab === "amenities" ? "amenity" : tab === "staff" ? "staff" : "tool";
      const isSelected = state.selectedTool.kind === kind && state.selectedTool.id === item.id;

      div.className = `build-item ${isSelected ? "selected" : ""} ${locked ? "locked" : ""}`;
      div.innerHTML = `
        <span class="item-name">${item.icon} ${item.name}</span>
        <span class="item-meta">${locked ? "Unlocks Lv 2" : item.cost > 0 ? "$" + item.cost : item.desc}</span>
      `;
      if (!locked) {
        div.onclick = () => {
          state.selectedTool = { kind, id: item.id };
          renderToolbar();
        };
      }
      toolbarItems.appendChild(div);
    });
  }

  function updateInspector(entity) {
    if (!entity) {
      inspectorContent.innerHTML = `<p class="hint">Click any exhibit, amenity, staff, or visitor to inspect.</p>`;
      return;
    }
    if (entity.kind === "exhibit") {
      state.selectedItemUid = entity.uid;
      const syn = getSynergyBonus(entity);
      inspectorContent.innerHTML = `
        <p><strong>${entity.def.icon} ${entity.def.name}</strong></p>
        <p>Theme: ${entity.def.theme} (${entity.def.category})</p>
        <p>Appeal: ${entity.def.appeal} ${syn > 0 ? `(+${syn} Synergy!)` : ""}</p>
        <p>Condition: ${Math.round(entity.condition)}%</p>
        <p class="hint">${entity.def.fact || ""}</p>
      `;
    } else if (entity.kind === "amenity") {
      inspectorContent.innerHTML = `
        <p><strong>${entity.def.icon} ${entity.def.name}</strong></p>
        <p>${entity.def.desc}</p>
      `;
    } else if (entity.type) {
      inspectorContent.innerHTML = `
        <p><strong>${entity.icon} ${entity.type}</strong></p>
        <p>Satisfaction: ${Math.round(entity.satisfaction)}%</p>
        <p>Energy: ${Math.round(entity.energy)}%</p>
        <p>State: ${entity.state}</p>
      `;
    }
  }

  // Event Listeners
  document.querySelectorAll(".tab-btn").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      state.activeTab = btn.dataset.tab;
      renderToolbar();
    };
  });

  btnPause.onclick = () => setSpeed(0);
  btn1x.onclick = () => setSpeed(1);
  btn2x.onclick = () => setSpeed(2);
  btnRestart.onclick = () => {
    playSfx("click");
    startLevel(state.levelId);
  };
  btnMute.onclick = () => {
    isMuted = !isMuted;
    btnMute.textContent = isMuted ? "🔇" : "🔊";
    if (!isMuted) playSfx("click");
  };
  btnMenu.onclick = () => {
    playSfx("click");
    showMainMenu();
  };

  ticketSlider.oninput = () => {
    state.ticketPrice = Number(ticketSlider.value);
    ticketPriceLabel.textContent = `$${state.ticketPrice}`;
  };

  canvas.addEventListener("mousemove", e => {
    const rect = canvas.getBoundingClientRect();
    state.mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    state.mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    state.mouse.inside = true;
  });

  canvas.addEventListener("mouseleave", () => {
    state.mouse.inside = false;
  });

  canvas.addEventListener("click", e => {
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;

    const tool = state.selectedTool;
    if (tool.kind === "tool" && tool.id === "inspect") {
      const hitItem = state.items.find(it => dist(it, { x, y }) < 24);
      const hitVisitor = state.visitors.find(v => dist(v, { x, y }) < 16);
      updateInspector(hitItem || hitVisitor || null);
      return;
    }

    if (tool.kind === "tool" && tool.id === "move") {
      if (!state.movingItem) {
        const hit = state.items.find(it => dist(it, { x, y }) < 26);
        if (hit) {
          state.movingItem = hit;
          addAlert(`✋ Moving ${hit.def.name} — click a new spot`);
        }
      } else {
        const sx = snapToGrid(x);
        const sy = snapToGrid(y);
        if (!isValidPlacement(sx, sy, LEVELS[state.levelId], state.movingItem.uid)) {
          addAlert("❌ Cannot place there (overlap or wall)!");
          return;
        }
        state.movingItem.x = sx;
        state.movingItem.y = sy;
        addAlert(`✅ Moved ${state.movingItem.def.name}`);
        state.movingItem = null;
      }
      return;
    }

    if (tool.kind === "tool" && tool.id === "remove") {
      const idx = state.items.findIndex(it => dist(it, { x, y }) < 24);
      if (idx !== -1) {
        const removed = state.items.splice(idx, 1)[0];
        const refund = Math.round(removed.def.cost * 0.5);
        state.cash += refund;
        addAlert(`Sold ${removed.def.name} (+$${refund})`);
      }
      return;
    }

    // Place item or hire staff
    const sx = snapToGrid(x);
    const sy = snapToGrid(y);
    const lvl = LEVELS[state.levelId];

    if (tool.kind !== "staff" && !isValidPlacement(sx, sy, lvl)) {
      addAlert("❌ Cannot place there (overlap or wall)!");
      return;
    }

    const def = getCatalogItem(tool.kind, tool.id);
    if (!def) return;
    if (state.cash < def.cost) {
      addAlert("❌ Not enough cash!");
      return;
    }

    state.cash -= def.cost;
    state.expenses += def.cost;

    if (tool.kind === "staff") {
      state.staff.push({
        uid: Math.random().toString(36).slice(2),
        typeId: def.id,
        x: sx,
        y: sy,
        def,
        patrolTarget: null
      });
      addAlert(`Hired ${def.name} (-$${def.cost})`);
    } else {
      state.items.push({
        uid: Math.random().toString(36).slice(2),
        kind: tool.kind,
        typeId: def.id,
        x: sx,
        y: sy,
        condition: 100,
        def
      });
      const area = tool.kind === "exhibit" ? getDisplayAreaAt(sx, sy, lvl) : null;
      state.effects.push({ x: sx, y: sy, radius: 14, life: 0.45, color: area ? "#f5b942" : "#4cc9f0" });
      if (area && area.requiredTheme && area.requiredTheme === def.theme) {
        state.cash += 30;
        state.revenue += 30;
        state.score += 250;
        playSfx("bonus");
        addAlert(`🌟 Placed ${def.name} in ${area.label}! (+$30, +250 pts)`);
      } else if (area && tool.kind === "exhibit") {
        state.score += 100;
        playSfx("place");
        addAlert(`Placed ${def.name} in ${area.label} (+100 pts)`);
      } else {
        playSfx("place");
        addAlert(`Placed ${def.name} (-$${def.cost})`);
      }
    }
  });

  window.addEventListener("keydown", e => {
    state.keys[e.code] = true;
    if (e.code === "KeyE" || e.code === "Space") {
      // Manager quick-action: clean nearby litter or polish exhibit
      const p = state.player;
      const litterIdx = state.litter.findIndex(l => dist(l, p) < 42);
      if (litterIdx !== -1) {
        state.litter.splice(litterIdx, 1);
        addAlert("🧑‍💼 Manager cleaned up litter!");
        return;
      }
      const ex = state.items.find(it => it.kind === "exhibit" && dist(it, p) < 48);
      if (ex) {
        ex.condition = 100;
        updateInspector(ex);
        addAlert(`🧑‍💼 Manager inspected & polished ${ex.def.name}!`);
      }
    }
  });

  window.addEventListener("keyup", e => {
    state.keys[e.code] = false;
  });

  // Main Loop
  function loop(now) {
    const dt = Math.min(0.1, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Main Menu & Modals
  function showMainMenu() {
    state.speed = 0;
    modalOverlay.classList.add("hidden");
    mainMenu.classList.remove("hidden");
  }

  menuPlayBtn.onclick = () => {
    mainMenu.classList.add("hidden");
    startLevel(1);
  };

  menuLevelsBtn.onclick = () => {
    modalTitle.textContent = "🗺️ Level Selection";
    modalSubtitle.textContent = "Choose a museum wing to manage";
    modalBody.innerHTML = `
      <p><strong>Level 1 — The Local Wing:</strong> Cozy community gallery. Reach 75% satisfaction &amp; host 15 visitors.</p>
      <p><strong>Level 2 — The Grand Exhibition Hall:</strong> 3 themed wings, VIP Critic, Rush Hour &amp; Spill events. Reach 85% satisfaction &amp; profit.</p>
    `;
    modalActions.innerHTML = "";

    const backBtn = document.createElement("button");
    backBtn.className = "secondary-btn";
    backBtn.textContent = "Back";
    backBtn.onclick = () => modalOverlay.classList.add("hidden");

    const lvl1Btn = document.createElement("button");
    lvl1Btn.className = "primary-btn";
    lvl1Btn.textContent = "Level 1";
    lvl1Btn.onclick = () => {
      mainMenu.classList.add("hidden");
      startLevel(1);
    };

    const lvl2Btn = document.createElement("button");
    lvl2Btn.className = "primary-btn";
    lvl2Btn.textContent = "Level 2";
    lvl2Btn.onclick = () => {
      mainMenu.classList.add("hidden");
      startLevel(2);
    };

    modalActions.appendChild(backBtn);
    modalActions.appendChild(lvl1Btn);
    modalActions.appendChild(lvl2Btn);
    modalOverlay.classList.remove("hidden");
  };

  menuInstructionsBtn.onclick = () => {
    modalTitle.textContent = "📖 Instructions";
    modalSubtitle.textContent = "How to run a 5-star museum";
    modalBody.innerHTML = `
      <p><strong>1. Curate Exhibits:</strong> Select exhibits from the bottom bar and click the museum floor to place them. Group matching themes together for a <em>Theme Synergy</em> bonus.</p>
      <p><strong>2. Build Amenities:</strong> Place Benches (energy), Trash Bins (cleanliness), Restrooms, and Cafes (extra income).</p>
      <p><strong>3. Hire Staff:</strong> Janitors clean litter &amp; exhibits; Docents boost visitor excitement.</p>
      <p><strong>4. Ticket Price:</strong> Adjust the slider on the right—balance revenue against visitor value.</p>
    `;
    modalActions.innerHTML = "";
    const closeBtn = document.createElement("button");
    closeBtn.className = "primary-btn";
    closeBtn.textContent = "Got It";
    closeBtn.onclick = () => modalOverlay.classList.add("hidden");
    modalActions.appendChild(closeBtn);
    modalOverlay.classList.remove("hidden");
  };

  menuExitBtn.onclick = () => {
    modalTitle.textContent = "🚪 Thank You for Playing!";
    modalSubtitle.textContent = "MUSEUM GAME";
    modalBody.innerHTML = `<p>You can close this browser tab to exit, or return to the Main Menu anytime.</p>`;
    modalActions.innerHTML = "";
    const returnBtn = document.createElement("button");
    returnBtn.className = "primary-btn";
    returnBtn.textContent = "Return to Main Menu";
    returnBtn.onclick = () => modalOverlay.classList.add("hidden");
    modalActions.appendChild(returnBtn);
    modalOverlay.classList.remove("hidden");
  };

  showMainMenu();
  requestAnimationFrame(loop);
})();
