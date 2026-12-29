/* ============================================================
   Minal Fatima — 26 December Interactive Birthday Experience
   Complete Scene Engine, Particles, Wheel, LED Finale & Tour
   ============================================================ */

(() => {
  const SECRET_PASSWORD = "33445";

  const MEMORIES = [
    {
      src: "assets/photo1.jpg",
      caption: "Cake & sweetest smiles 🎂",
      pos: "50% 24%",
      tilt: "-2deg"
    },
    {
      src: "assets/photo2.jpg",
      caption: "Our little princess 👑",
      pos: "50% 13%",
      tilt: "1.9deg"
    },
    {
      src: "assets/photo3.jpg",
      caption: "Pure sunshine & joy ✨",
      pos: "50% 14%",
      tilt: "1.7deg"
    },
    {
      src: "assets/mem3.jpg",
      caption: "Wishes & balloons 🎈",
      pos: "50% 45%",
      tilt: "-1.8deg"
    },
    {
      src: "assets/mem4.jpg",
      caption: "26 Dec magic box 🎁",
      pos: "50% 45%",
      tilt: "-1.6deg"
    },
    {
      src: "assets/mem5.jpg",
      caption: "Our brightest star 🌙",
      pos: "50% 45%",
      tilt: "2deg"
    }
  ];

  const WHEEL_SLICES = [
    { label: "Big Hug", emoji: "🤗", color: "#6d28d9", note: "A giant, warmest birthday hug coming right your way! 🤗💜" },
    { label: "Chocolates", emoji: "🍫", color: "#9d174d", note: "Sweetest chocolates for the sweetest niece! 🍫✨" },
    { label: "Ice Cream", emoji: "🍦", color: "#7e22ce", note: "Double scoop ice cream treat on the birthday queen! 🍦💜" },
    { label: "Movie Night", emoji: "🎬", color: "#be185d", note: "Cozy favorite movie night with extra popcorn! 🎬🍿" },
    { label: "JACKPOT ★", emoji: "🎁", color: "#d97706", isJackpot: true, note: "JACKPOT! A special birthday surprise gift is waiting for you, Minal Fatima! 🎁✨" },
    { label: "Make a Wish", emoji: "⭐", color: "#6d28d9", note: "Close your eyes and make the biggest birthday wish — may Allah grant it! ⭐" },
    { label: "First Slice", emoji: "🍰", color: "#a21caf", note: "The first and biggest slice of birthday cake belongs to you! 🍰🎂" },
    { label: "Fun Day Out", emoji: "🎡", color: "#7c3aed", note: "Pick your favorite hangout spot — it's all about you! 🎡💜" },
    { label: "Princess Day", emoji: "👑", color: "#db2777", note: "Official decree: Minal Fatima rules the day like royalty! 👑✨" },
    { label: "Funny Joke", emoji: "😂", color: "#5b21b6", note: "Someone has to make you laugh until your cheeks hurt! 😂" },
    { label: "Shopping", emoji: "🛍️", color: "#c026d3", note: "Pick something adorable to celebrate 26 December! 🛍️💖" },
    { label: "High-Fives", emoji: "✋", color: "#86198f", note: "Unlimited high-fives and proud cheers for our superstar! ✨" }
  ];

  const LETTER_TEXT =
`Dearest Minal Fatima,

Happy Birthday, sweetheart! On this beautiful 26th of December, I just wanted to remind you how deeply loved, treasured, and special you are to all of us.

You aren't just my sweetest niece — you are the sparkle in our family, the brightest laugh in the room, and a true blessing.

May your days always be filled with kindness, big dreams, silly giggles, and endless reasons to smile. Keep shining just the way you do — I am always so proud of you and always cheering for you!

With all my love,
Your Biggest Cheerleader 💜`;

  const WISHES = [
    "May your smile stay bright every single day.",
    "May Allah bless you with endless health & happiness.",
    "May every little dream in your heart come true.",
    "May your life overflow with laughter & kindness.",
    "May you always grow wiser, braver & deeply loved.",
    "May 26 December always bring you pure magic."
  ];

  // State
  let currentScene = "password";
  let countdownTimer = null;
  let typingTimer = null;
  let wishIndex = 0;
  let wheelAngle = 0;
  let isSpinning = false;
  let audioCtx = null;
  let musicPlaying = false;
  let musicTimer = null;
  let finaleActive = false;

  const isVideoMode = new URLSearchParams(window.location.search).get("mode") === "video";
  if (isVideoMode) {
    document.body.classList.add("video-mode");
  }

  // DOM helpers
  const $ = (id) => document.getElementById(id);
  const bgPassword = $("bgPassword");
  const bgMain = $("bgMain");
  const miniBrowserBar = $("miniBrowserBar");
  const finaleCanvas = $("finaleCanvas");
  const flashOverlay = $("flashOverlay");
  const tapRipple = $("tapRipple");

  // ============================================================
  // 1. REAL UPLOADED BIRTHDAY SONG (WITH LOOP & TOGGLE)
  // ============================================================
  const bgSong = new Audio("assets/birthday_song.mp3");
  bgSong.loop = true;
  bgSong.volume = 0.92;

  function startMusicLoop() {
    bgSong.play().then(() => {
      musicPlaying = true;
      $("musicBtn").textContent = "🎵";
    }).catch(() => {
      musicPlaying = false;
      $("musicBtn").textContent = "🔇";
    });
  }

  function stopMusic() {
    bgSong.pause();
    musicPlaying = false;
    $("musicBtn").textContent = "🔇";
  }

  $("musicBtn").addEventListener("click", () => {
    if (musicPlaying) stopMusic();
    else startMusicLoop();
  });

  // ============================================================
  // 2. AMBIENT PARTICLES (STARS, CHERRY BLOSSOM PETALS, HEARTS)
  // ============================================================
  const ambCanvas = $("ambientCanvas");
  const ambCtx = ambCanvas.getContext("2d");
  const stars = [];
  const petals = [];
  const hearts = [];
  const bursts = [];

  function resizeCanvases() {
    const stage = $("stage");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    ambCanvas.width = w * dpr;
    ambCanvas.height = h * dpr;
    ambCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    finaleCanvas.width = w * dpr;
    finaleCanvas.height = h * dpr;
    fCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbient() {
    stars.length = 0;
    petals.length = 0;
    hearts.length = 0;
    for (let i = 0; i < 48; i++) {
      stars.push({
        x: Math.random(),
        y: Math.random() * 0.78,
        r: Math.random() * 1.9 + 0.5,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.03 + 0.015,
        gold: Math.random() > 0.7
      });
    }
    for (let i = 0; i < 18; i++) {
      petals.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 5 + 4,
        vy: Math.random() * 0.0011 + 0.00055,
        vx: Math.random() * 0.0008 - 0.0002,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.04,
        sway: Math.random() * Math.PI * 2
      });
    }
    for (let i = 0; i < 11; i++) {
      hearts.push({
        x: Math.random(),
        y: Math.random(),
        size: Math.random() * 7 + 5,
        vy: Math.random() * 0.0009 + 0.00045,
        alpha: Math.random() * 0.25 + 0.14,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function spawnSparkleBurst(normX = 0.5, normY = 0.5, count = 28) {
    const palette = ["#ffd97d", "#f9a8d4", "#d8b4fe", "#ffffff", "#f472b6"];
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const spd = Math.random() * 5.2 + 1.8;
      bursts.push({
        x: normX * $("stage").clientWidth,
        y: normY * $("stage").clientHeight,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        life: 1,
        decay: Math.random() * 0.018 + 0.014,
        size: Math.random() * 5 + 3,
        color: palette[Math.floor(Math.random() * palette.length)],
        isHeart: Math.random() > 0.55
      });
    }
  }

  function drawMiniHeart(ctx, x, y, size) {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, size * 0.35);
    ctx.bezierCurveTo(-size, -size * 0.45, -size * 0.5, -size * 1.15, 0, -size * 0.4);
    ctx.bezierCurveTo(size * 0.5, -size * 1.15, size, -size * 0.45, 0, size * 0.35);
    ctx.fill();
    ctx.restore();
  }

  function renderAmbient() {
    const w = $("stage").clientWidth;
    const h = $("stage").clientHeight;
    ambCtx.clearRect(0, 0, w, h);

    // Stars
    for (const s of stars) {
      s.phase += s.speed;
      const alpha = 0.3 + (Math.sin(s.phase) + 1) * 0.35;
      ambCtx.fillStyle = s.gold ? `rgba(255,228,150,${alpha})` : `rgba(255,255,255,${alpha})`;
      ambCtx.beginPath();
      ambCtx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ambCtx.fill();
    }

    // Drifting cherry blossom petals
    for (const p of petals) {
      p.y += p.vy;
      p.sway += 0.025;
      p.x += p.vx + Math.sin(p.sway) * 0.00055;
      p.rot += p.vr;
      if (p.y > 1.06) { p.y = -0.04; p.x = Math.random(); }
      if (p.x > 1.06) p.x = -0.04;
      ambCtx.save();
      ambCtx.translate(p.x * w, p.y * h);
      ambCtx.rotate(p.rot);
      ambCtx.fillStyle = "rgba(249, 168, 212, 0.72)";
      ambCtx.beginPath();
      ambCtx.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, Math.PI * 2);
      ambCtx.fill();
      ambCtx.restore();
    }

    // Rising translucent hearts
    for (const ht of hearts) {
      ht.y -= ht.vy;
      ht.phase += 0.02;
      if (ht.y < -0.05) { ht.y = 1.05; ht.x = Math.random(); }
      ambCtx.fillStyle = `rgba(244, 114, 182, ${ht.alpha})`;
      drawMiniHeart(ambCtx, (ht.x + Math.sin(ht.phase) * 0.015) * w, ht.y * h, ht.size);
    }

    // Click/event bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.x += b.vx;
      b.y += b.vy;
      b.vy += 0.08;
      b.life -= b.decay;
      if (b.life <= 0) {
        bursts.splice(i, 1);
        continue;
      }
      ambCtx.save();
      ambCtx.globalAlpha = b.life;
      ambCtx.fillStyle = b.color;
      if (b.isHeart) {
        drawMiniHeart(ambCtx, b.x, b.y, b.size * 1.1);
      } else {
        ambCtx.beginPath();
        ambCtx.arc(b.x, b.y, b.size * 0.55, 0, Math.PI * 2);
        ambCtx.fill();
      }
      ambCtx.restore();
    }

    requestAnimationFrame(renderAmbient);
  }

  // ============================================================
  // 3. SCENE 9 FIREWORKS & SKY LANTERNS CANVAS
  // ============================================================
  const fCtx = finaleCanvas.getContext("2d");
  const fwParticles = [];
  const lanterns = [];
  let fwSpawnTick = 0;

  function seedLanterns() {
    lanterns.length = 0;
    for (let i = 0; i < 9; i++) {
      lanterns.push({
        x: Math.random() * 0.9 + 0.05,
        y: Math.random() * 0.9 + 0.25,
        w: Math.random() * 10 + 12,
        vy: Math.random() * 0.001 + 0.00055,
        sway: Math.random() * Math.PI * 2
      });
    }
  }

  function launchFirework(cx, cy) {
    const palettes = [
      ["#ffd97d", "#fff7d6", "#f472b6"],
      ["#c084fc", "#f9a8d4", "#ffffff"],
      ["#7dd3fc", "#fde68a", "#e879f9"],
      ["#fb7185", "#ffd97d", "#f5d0fe"]
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 42;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
      const spd = Math.random() * 3.8 + 1.1;
      fwParticles.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 1,
        decay: Math.random() * 0.013 + 0.011,
        size: Math.random() > 0.35 ? 4 : 6,
        color: pal[Math.floor(Math.random() * pal.length)]
      });
    }
  }

  function renderFinaleCanvas() {
    if (!finaleActive) return;
    const w = $("stage").clientWidth;
    const h = $("stage").clientHeight;
    fCtx.clearRect(0, 0, w, h);

    // Rising glowing sky lanterns
    for (const l of lanterns) {
      l.y -= l.vy;
      l.sway += 0.018;
      if (l.y < -0.08) {
        l.y = 1.06;
        l.x = Math.random() * 0.88 + 0.06;
      }
      const lx = (l.x + Math.sin(l.sway) * 0.014) * w;
      const ly = l.y * h;
      const grd = fCtx.createRadialGradient(lx, ly, 2, lx, ly, l.w * 2.1);
      grd.addColorStop(0, "rgba(255, 224, 130, 0.72)");
      grd.addColorStop(0.5, "rgba(251, 146, 60, 0.25)");
      grd.addColorStop(1, "rgba(251, 146, 60, 0)");
      fCtx.fillStyle = grd;
      fCtx.beginPath();
      fCtx.arc(lx, ly, l.w * 2.1, 0, Math.PI * 2);
      fCtx.fill();

      fCtx.fillStyle = "#fde68a";
      fCtx.fillRect(lx - l.w * 0.42, ly - l.w * 0.56, l.w * 0.84, l.w * 1.1);
      fCtx.fillStyle = "#f97316";
      fCtx.fillRect(lx - l.w * 0.28, ly - l.w * 0.22, l.w * 0.56, l.w * 0.55);
    }

    // Periodic pixel firework bursts
    fwSpawnTick++;
    if (fwSpawnTick % 36 === 0) {
      launchFirework(w * (0.16 + Math.random() * 0.68), h * (0.12 + Math.random() * 0.34));
    }

    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const p = fwParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vx *= 0.98;
      p.vy = p.vy * 0.98 + 0.045;
      p.life -= p.decay;
      if (p.life <= 0) {
        fwParticles.splice(i, 1);
        continue;
      }
      fCtx.save();
      fCtx.globalAlpha = p.life;
      fCtx.fillStyle = p.color;
      fCtx.shadowColor = p.color;
      fCtx.shadowBlur = 10;
      fCtx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
      fCtx.restore();
    }

    // Animate sparkling LED date matrix
    drawLedDate(performance.now());

    requestAnimationFrame(renderFinaleCanvas);
  }

  // ============================================================
  // 4. SPARKLING LED DOT MATRIX "26 DEC" (TRIBUTE TO "2027")
  // ============================================================
  const ledCanvas = $("ledDateCanvas");
  const ledCtx = ledCanvas.getContext("2d");
  const FONT_5X7 = {
    "2": ["01110","10001","00001","00110","01000","10000","11111"],
    "6": ["01110","10000","10000","11110","10001","10001","01110"],
    "D": ["11110","10001","10001","10001","10001","10001","11110"],
    "E": ["11111","10000","10000","11110","10000","10000","11111"],
    "C": ["01110","10001","10000","10000","10000","10001","01110"],
    " ": ["00","00","00","00","00","00","00"]
  };

  function drawLedDate(now) {
    const text = "26 DEC";
    const w = ledCanvas.width;
    const h = ledCanvas.height;
    ledCtx.clearRect(0, 0, w, h);

    const cell = 18;
    const gap = 5;
    let totalCols = 0;
    for (let i = 0; i < text.length; i++) {
      totalCols += FONT_5X7[text[i]][0].length + (i < text.length - 1 ? 1.5 : 0);
    }
    const gridW = totalCols * cell;
    const startX = (w - gridW) / 2;
    const startY = (h - 7 * cell) / 2;

    let colOffset = 0;
    for (let ci = 0; ci < text.length; ci++) {
      const ch = text[ci];
      const map = FONT_5X7[ch];
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < map[r].length; c++) {
          const px = startX + (colOffset + c) * cell;
          const py = startY + r * cell;
          if (map[r][c] === "1") {
            const sparkle = 0.65 + 0.35 * Math.sin(now * 0.006 + ci * 1.4 + r * 0.9 + c * 1.2);
            const warmGold = (r + c + ci) % 3 === 0;
            const color = warmGold
              ? `rgba(255, 217, 125, ${sparkle})`
              : (r % 2 === 0 ? `rgba(255, 250, 235, ${sparkle})` : `rgba(249, 168, 212, ${sparkle})`);
            ledCtx.fillStyle = color;
            ledCtx.shadowColor = warmGold ? "#ffd97d" : "#f9a8d4";
            ledCtx.shadowBlur = 12;
            const s = cell - gap;
            ledCtx.beginPath();
            ledCtx.roundRect(px, py, s, s, 3);
            ledCtx.fill();
          }
        }
      }
      colOffset += map[0].length + 1.5;
    }
    ledCtx.shadowBlur = 0;
  }

  // ============================================================
  // 5. SCENE NAVIGATION & HELPERS
  // ============================================================
  function showScene(name, opts = {}) {
    currentScene = name;
    document.querySelectorAll(".scene").forEach((el) => {
      el.classList.toggle("active", el.dataset.scene === name);
    });

    // Switch dreamy backgrounds
    if (name === "password") {
      bgPassword.classList.add("active");
      bgMain.classList.remove("active");
    } else if (name !== "hook") {
      bgPassword.classList.remove("active");
      bgMain.classList.add("active");
    }

    // Mini browser bar in video mode
    miniBrowserBar.classList.toggle("visible", isVideoMode && name !== "hook");

    // Reset/activate finale canvas
    if (name === "finale") {
      finaleActive = true;
      finaleCanvas.classList.add("active");
      seedLanterns();
      const w = $("stage").clientWidth;
      const h = $("stage").clientHeight;
      launchFirework(w * 0.28, h * 0.2);
      launchFirework(w * 0.72, h * 0.22);
      renderFinaleCanvas();
    } else {
      finaleActive = false;
      finaleCanvas.classList.remove("active");
    }

    // Scene entry hooks
    if (name === "welcome") {
      startCountdown(opts.countdownFrom ?? 5, opts.countdownStepMs ?? 900);
    } else {
      clearInterval(countdownTimer);
    }

    if (name === "wheel") {
      drawWheel();
    }

    if (name === "letter" && !opts.keepLetterState) {
      resetLetter();
    }

    if (name === "wishes" && !opts.keepWishes) {
      resetWishes();
    }

    if (name === "bouquet") {
      spawnSparkleBurst(0.5, 0.56, 26);
    }
  }

  function showTapRipple(el) {
    if (!el) return;
    const stageRect = $("stage").getBoundingClientRect();
    const r = el.getBoundingClientRect();
    const x = r.left - stageRect.left + r.width / 2;
    const y = r.top - stageRect.top + r.height / 2;
    tapRipple.style.left = `${x}px`;
    tapRipple.style.top = `${y}px`;
    tapRipple.classList.remove("ping");
    void tapRipple.offsetWidth;
    tapRipple.classList.add("ping");
  }

  // ============================================================
  // 6. SCENE 2 — PASSWORD GATE
  // ============================================================
  const pwdInput = $("pwdInput");
  const pwdDots = $("pwdDots").querySelectorAll("span");
  const pwdError = $("pwdError");
  const passwordCard = $("passwordCard");

  function syncPwdDots() {
    const len = pwdInput.value.length;
    pwdDots.forEach((dot, i) => dot.classList.toggle("filled", i < len));
  }

  pwdInput.addEventListener("input", () => {
    pwdError.textContent = "";
    syncPwdDots();
  });

  $("pwdEye").addEventListener("click", () => {
    const isPwd = pwdInput.type === "password";
    pwdInput.type = isPwd ? "text" : "password";
    $("pwdEye").textContent = isPwd ? "🙈" : "👁";
  });

  function attemptUnlock() {
    const val = pwdInput.value.trim();
    if (val === SECRET_PASSWORD) {
      pwdError.textContent = "";
      spawnSparkleBurst(0.5, 0.42, 34);
      setTimeout(() => showScene("welcome"), 320);
    } else {
      pwdError.textContent = "Oops! Try the secret password again 💜";
      passwordCard.classList.remove("shake");
      void passwordCard.offsetWidth;
      passwordCard.classList.add("shake");
    }
  }

  $("unlockBtn").addEventListener("click", attemptUnlock);
  pwdInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") attemptUnlock();
  });

  // ============================================================
  // 7. SCENE 3 — WELCOME & COUNTDOWN
  // ============================================================
  const CIRC = 2 * Math.PI * 82;
  const ringEl = $("countdownRing");
  const numEl = $("countdownNumber");

  function startCountdown(from = 5, stepMs = 900) {
    clearInterval(countdownTimer);
    let current = from;
    numEl.textContent = current;
    ringEl.style.strokeDasharray = `${CIRC}`;
    ringEl.style.strokeDashoffset = "0";

    countdownTimer = setInterval(() => {
      current--;
      if (current >= 0) {
        numEl.textContent = current;
        numEl.classList.remove("pop");
        void numEl.offsetWidth;
        numEl.classList.add("pop");
        const progress = (from - current) / from;
        ringEl.style.strokeDashoffset = `${CIRC * progress}`;
        if (current === 0) {
          spawnSparkleBurst(0.5, 0.62, 42);
        }
      } else {
        clearInterval(countdownTimer);
        showScene("memories");
      }
    }, stepMs);
  }

  // ============================================================
  // 8. SCENE 4 — MEMORIES POLAROID GRID & LIGHTBOX
  // ============================================================
  function buildPolaroids() {
    const grid = $("polaroidGrid");
    grid.innerHTML = "";
    MEMORIES.forEach((m, idx) => {
      const card = document.createElement("div");
      card.className = "polaroid-card";
      card.style.setProperty("--tilt", m.tilt);
      card.dataset.index = idx;
      card.innerHTML = `
        <div class="polaroid-img-wrap">
          <img src="${m.src}" alt="${m.caption}" style="object-position:${m.pos}" loading="eager" />
        </div>
        <div class="polaroid-caption">${m.caption}</div>
      `;
      card.addEventListener("click", () => openPhotoModal(idx));
      grid.appendChild(card);
    });
  }

  function openPhotoModal(idx) {
    const m = MEMORIES[idx];
    $("modalPhotoBlur").src = m.src;
    $("modalPhotoImg").src = m.src;
    $("modalPhotoImg").alt = m.caption;
    $("modalPhotoCaption").textContent = m.caption;
    $("photoModal").classList.add("open");
    spawnSparkleBurst(0.5, 0.5, 22);
  }

  function closePhotoModal() {
    $("photoModal").classList.remove("open");
  }

  $("photoModalCloseBtn").addEventListener("click", closePhotoModal);
  $("photoModal").addEventListener("click", (e) => {
    if (e.target === $("photoModal")) closePhotoModal();
  });
  $("memoriesNextBtn").addEventListener("click", () => showScene("wheel"));

  // ============================================================
  // 9. SCENE 5 — SPIN THE BIRTHDAY WHEEL
  // ============================================================
  const wheelCanvas = $("wheelCanvas");
  const wCtx = wheelCanvas.getContext("2d");

  function drawWheel() {
    const cx = wheelCanvas.width / 2;
    const cy = wheelCanvas.height / 2;
    const r = cx - 18;
    const count = WHEEL_SLICES.length;
    const arc = (Math.PI * 2) / count;

    wCtx.clearRect(0, 0, wheelCanvas.width, wheelCanvas.height);

    // Outer glowing rim
    wCtx.save();
    wCtx.beginPath();
    wCtx.arc(cx, cy, r + 10, 0, Math.PI * 2);
    wCtx.fillStyle = "#f5d0fe";
    wCtx.fill();
    wCtx.restore();

    wCtx.save();
    wCtx.translate(cx, cy);
    wCtx.rotate(wheelAngle);

    WHEEL_SLICES.forEach((slice, i) => {
      const a0 = i * arc;
      const a1 = a0 + arc;
      wCtx.beginPath();
      wCtx.moveTo(0, 0);
      wCtx.arc(0, 0, r, a0, a1);
      wCtx.closePath();

      if (slice.isJackpot) {
        const grd = wCtx.createLinearGradient(0, 0, Math.cos(a0 + arc / 2) * r, Math.sin(a0 + arc / 2) * r);
        grd.addColorStop(0, "#f59e0b");
        grd.addColorStop(0.55, "#fde68a");
        grd.addColorStop(1, "#d97706");
        wCtx.fillStyle = grd;
      } else {
        wCtx.fillStyle = slice.color;
      }
      wCtx.fill();
      wCtx.strokeStyle = "rgba(255,255,255,0.65)";
      wCtx.lineWidth = 3;
      wCtx.stroke();

      // Label
      wCtx.save();
      wCtx.rotate(a0 + arc / 2);
      wCtx.textAlign = "right";
      wCtx.fillStyle = slice.isJackpot ? "#4c1d95" : "#fff";
      wCtx.font = "700 22px Poppins, sans-serif";
      wCtx.fillText(`${slice.label} ${slice.emoji}`, r - 20, 8);
      wCtx.restore();
    });

    wCtx.restore();

    // Decorative glowing rim bulbs
    for (let i = 0; i < 24; i++) {
      const a = (Math.PI * 2 * i) / 24;
      const bx = cx + Math.cos(a) * (r + 3);
      const by = cy + Math.sin(a) * (r + 3);
      wCtx.fillStyle = i % 2 === 0 ? "#ffd97d" : "#fff";
      wCtx.beginPath();
      wCtx.arc(bx, by, 5, 0, Math.PI * 2);
      wCtx.fill();
    }
  }

  function spinWheel(forceIndex = null, duration = 3600) {
    if (isSpinning) return;
    isSpinning = true;
    const count = WHEEL_SLICES.length;
    const arc = (Math.PI * 2) / count;
    const targetIdx = forceIndex !== null ? forceIndex : Math.floor(Math.random() * count);

    // Top pointer sits at -PI/2
    const targetSliceCenter = targetIdx * arc + arc / 2;
    const desiredMod = ((-Math.PI / 2 - targetSliceCenter) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const currentMod = ((wheelAngle % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
    let delta = desiredMod - currentMod;
    if (delta < 0) delta += Math.PI * 2;
    const finalAngle = wheelAngle + Math.PI * 2 * 5 + delta;

    const startAngle = wheelAngle;
    const startTime = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - startTime) / duration);
      const ease = 1 - Math.pow(1 - t, 3.6);
      wheelAngle = startAngle + (finalAngle - startAngle) * ease;
      drawWheel();
      if (t < 1) {
        requestAnimationFrame(frame);
      } else {
        isSpinning = false;
        openWheelModal(WHEEL_SLICES[targetIdx]);
      }
    }
    requestAnimationFrame(frame);
  }

  function openWheelModal(slice) {
    $("wheelResultEmoji").textContent = slice.emoji;
    $("wheelResultTitle").textContent = slice.label;
    $("wheelResultNote").textContent = slice.note;
    $("wheelModal").classList.add("open");
    spawnSparkleBurst(0.5, 0.45, 36);
  }

  function closeWheelModal() {
    $("wheelModal").classList.remove("open");
  }

  $("spinBtn").addEventListener("click", () => spinWheel());
  $("spinAgainBtn").addEventListener("click", () => {
    closeWheelModal();
    setTimeout(() => spinWheel(), 250);
  });
  $("wheelModalCloseBtn").addEventListener("click", closeWheelModal);
  $("wheelNextBtn").addEventListener("click", () => {
    closeWheelModal();
    showScene("letter");
  });

  // ============================================================
  // 10. SCENE 6 — ENVELOPE & TYPEWRITER LETTER
  // ============================================================
  const envelope = $("envelope");
  const envelopeStage = $("envelopeStage");
  const letterPaperWrap = $("letterPaperWrap");
  const letterBody = $("letterBody");
  const letterPaper = $("letterPaper");

  function resetLetter() {
    clearInterval(typingTimer);
    envelope.classList.remove("opening");
    envelopeStage.classList.remove("hidden-stage");
    letterPaperWrap.classList.remove("visible");
    letterBody.textContent = "";
  }

  function openEnvelope(speedMs = 28) {
    if (envelope.classList.contains("opening")) return;
    envelope.classList.add("opening");
    spawnSparkleBurst(0.5, 0.5, 28);
    setTimeout(() => {
      envelopeStage.classList.add("hidden-stage");
      letterPaperWrap.classList.add("visible");
      startTypewriter(speedMs);
    }, 850);
  }

  function startTypewriter(speedMs = 28) {
    clearInterval(typingTimer);
    let idx = 0;
    const cursor = document.createElement("span");
    cursor.className = "type-cursor";
    letterBody.textContent = "";
    letterBody.appendChild(cursor);

    typingTimer = setInterval(() => {
      idx += 2;
      if (idx >= LETTER_TEXT.length) {
        letterBody.textContent = LETTER_TEXT;
        letterBody.appendChild(cursor);
        clearInterval(typingTimer);
      } else {
        letterBody.textContent = LETTER_TEXT.slice(0, idx);
        letterBody.appendChild(cursor);
      }
      letterPaper.scrollTop = letterPaper.scrollHeight;
    }, speedMs);
  }

  envelope.addEventListener("click", () => openEnvelope(24));
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") openEnvelope(24);
  });
  $("letterNextBtn").addEventListener("click", () => showScene("wishes"));

  // ============================================================
  // 11. SCENE 7 — INTERACTIVE WISHES REVEAL
  // ============================================================
  const wishesList = $("wishesList");
  const revealWishBtn = $("revealWishBtn");
  const wishesNextBtn = $("wishesNextBtn");

  function resetWishes() {
    wishIndex = 0;
    wishesList.innerHTML = "";
    revealWishBtn.textContent = "Reveal a wish ✨";
    revealWishBtn.classList.remove("hidden");
    wishesNextBtn.classList.add("hidden");
  }

  function revealNextWish() {
    if (wishIndex >= WISHES.length) return;
    const pill = document.createElement("div");
    pill.className = "wish-pill";
    pill.innerHTML = `<span class="wish-icon">💗</span><span>${WISHES[wishIndex]}</span>`;
    wishesList.appendChild(pill);
    wishIndex++;

    const r = revealWishBtn.getBoundingClientRect();
    const sr = $("stage").getBoundingClientRect();
    spawnSparkleBurst((r.left - sr.left + r.width / 2) / sr.width, (r.top - sr.top + r.height / 2) / sr.height, 18);

    if (wishIndex < WISHES.length) {
      revealWishBtn.textContent = `Reveal another wish ✨ (${wishIndex}/${WISHES.length})`;
    } else {
      revealWishBtn.classList.add("hidden");
      wishesNextBtn.classList.remove("hidden");
    }
  }

  revealWishBtn.addEventListener("click", revealNextWish);
  wishesNextBtn.addEventListener("click", () => showScene("bouquet"));
  $("bouquetNextBtn").addEventListener("click", () => showScene("finale"));

  $("replayBtn").addEventListener("click", () => {
    pwdInput.value = "";
    syncPwdDots();
    pwdError.textContent = "";
    showScene("password");
  });

  $("hookEnterBtn").addEventListener("click", () => {
    flashOverlay.classList.add("flash");
    setTimeout(() => {
      showScene("password");
      flashOverlay.classList.remove("flash");
    }, 260);
  });

  // ============================================================
  // 12. CINEMATIC AUTO-TOUR (USED BY "▶ Tour" & MP4 RECORDER)
  // ============================================================
  const wait = (ms) => new Promise((res) => setTimeout(res, ms));

  async function runAutoTour() {
    if (musicPlaying === false && !isVideoMode) {
      startMusicLoop();
    }
    pwdInput.value = "";
    syncPwdDots();
    showScene("hook");
    await wait(3800);

    // Flash transition to Password Gate
    flashOverlay.classList.add("flash");
    await wait(240);
    showScene("password");
    flashOverlay.classList.remove("flash");
    await wait(1100);

    // Type password 33445 live
    for (const ch of SECRET_PASSWORD) {
      pwdInput.value += ch;
      syncPwdDots();
      await wait(320);
    }
    await wait(450);
    showTapRipple($("unlockBtn"));
    await wait(220);
    spawnSparkleBurst(0.5, 0.42, 34);
    await wait(350);

    // Scene 3: Welcome & Countdown (fast crisp 5 -> 0)
    showScene("welcome", { countdownFrom: 5, countdownStepMs: 850 });
    await wait(5700);

    // Scene 4: Memories Polaroid Grid + Enlarge Minal's Birthday Photo
    await wait(1800);
    const firstCard = document.querySelector('.polaroid-card[data-index="0"]');
    showTapRipple(firstCard);
    await wait(250);
    openPhotoModal(0);
    await wait(2200);
    closePhotoModal();
    await wait(400);
    const secondCard = document.querySelector('.polaroid-card[data-index="1"]');
    showTapRipple(secondCard);
    await wait(220);
    openPhotoModal(1);
    await wait(2000);
    closePhotoModal();
    await wait(450);
    showTapRipple($("memoriesNextBtn"));
    await wait(260);

    // Scene 5: Spin the Birthday Wheel -> lands on JACKPOT ★ Special Gift (index 4)
    showScene("wheel");
    await wait(900);
    showTapRipple($("spinBtn"));
    spinWheel(4, 3400);
    await wait(6000);
    closeWheelModal();
    await wait(350);

    // Scene 6: Sealed Envelope -> Typewriter Letter
    showScene("letter");
    await wait(1400);
    showTapRipple(envelope);
    openEnvelope(18);
    await wait(9400);
    showTapRipple($("letterNextBtn"));
    await wait(260);

    // Scene 7: Reveal all 6 birthday wishes
    showScene("wishes");
    await wait(700);
    for (let i = 0; i < WISHES.length; i++) {
      showTapRipple(revealWishBtn);
      revealNextWish();
      await wait(780);
    }
    await wait(1100);
    showTapRipple(wishesNextBtn);
    await wait(260);

    // Scene 8: Celebration Card & Rose Bouquet
    showScene("bouquet");
    await wait(3900);
    showTapRipple($("bouquetNextBtn"));
    await wait(260);

    // Scene 9: Fireworks Finale & LED "26 DEC"
    showScene("finale");
    await wait(6500);
    window.__TOUR_DONE__ = true;
  }

  $("tourBtn").addEventListener("click", runAutoTour);

  // Expose controls for headless MP4 recorder
  window.__VIDEO_TOUR__ = {
    showScene,
    openPhotoModal,
    closePhotoModal,
    spinWheel,
    closeWheelModal,
    openEnvelope,
    revealNextWish,
    setPasswordValue: (v) => { pwdInput.value = v; syncPwdDots(); },
    flashTransition: () => flashOverlay.classList.add("flash"),
    clearFlash: () => flashOverlay.classList.remove("flash"),
    tap: (selector) => showTapRipple(document.querySelector(selector)),
    burst: spawnSparkleBurst,
    runAutoTour,
    getCurrentScene: () => currentScene
  };

  // Convert bouquet.jpg dark #160730 background into seamless alpha transparency
  function prepareTransparentBouquet() {
    const imgEl = document.querySelector(".bouquet-img");
    if (!imgEl) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const size = 512;
        const c = document.createElement("canvas");
        c.width = size;
        c.height = size;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, size, size);
        const id = ctx.getImageData(0, 0, size, size);
        const d = id.data;
        // Sample background color from corner
        const br = d[0], bg = d[1], bb = d[2];
        for (let i = 0; i < d.length; i += 4) {
          const dr = d[i] - br;
          const dg = d[i + 1] - bg;
          const db = d[i + 2] - bb;
          const dist = Math.sqrt(dr * dr + dg * dg + db * db);
          if (dist < 22) {
            d[i + 3] = 0;
          } else if (dist < 58) {
            d[i + 3] = Math.round(((dist - 22) / 36) * 255);
          }
        }
        ctx.putImageData(id, 0, 0);
        imgEl.src = c.toDataURL("image/png");
      } catch (e) {
        // Fallback keeps original image
      }
    };
    img.src = imgEl.getAttribute("src");
  }

  // Init
  buildPolaroids();
  prepareTransparentBouquet();
  initAmbient();
  resizeCanvases();
  window.addEventListener("resize", resizeCanvases);
  renderAmbient();

  if (isVideoMode) {
    showScene("hook");
  } else {
    showScene("password");
  }
})();
