"use strict";

/* ACTORVERSE — vanilla JS acting training app.
   Features: exercise library + precision timer, breathing trainer,
   teleprompter + camera recording (video file download), daily checklist. */

const $ = (sel, root) => (root || document).querySelector(sel);
const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

/* ---------- Navigation ---------- */
function showView(name) {
  $$(".view").forEach((v) => v.classList.toggle("active", v.id === "view-" + name));
  $$("[data-nav]").forEach((b) => {
    if (b.closest(".bottomnav") || b.closest(".topnav")) {
      b.classList.toggle("active", b.dataset.nav === name);
    }
  });
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.addEventListener("click", (e) => {
  const nav = e.target.closest("[data-nav]");
  if (nav) { showView(nav.dataset.nav); return; }
  const area = e.target.closest("[data-area]");
  if (area) { showView("library"); setFilter(area.dataset.area); }
});
document.addEventListener("keydown", (e) => {
  if ((e.key === "Enter" || e.key === " ") && e.target.matches("[data-area]")) {
    e.preventDefault();
    showView("library");
    setFilter(e.target.dataset.area);
  }
});

/* ---------- Exercise data ---------- */
/* work = seconds per set, rest = seconds between sets */
const EXERCISES = [
  // Physical Fitness
  { id: "fit-posture", area: "fitness", title: "Posture Reset & Alignment",
    instructions: "Stand tall against a wall: heels, hips, shoulders and head touching.\nTuck the chin slightly, lengthen the neck, breathe slowly.\nStep away from the wall and keep the same alignment while you walk in place.",
    sets: 3, reps: "hold + walk", work: 45, rest: 20 },
  { id: "fit-mobility", area: "fitness", title: "Joint Mobility Flow",
    instructions: "Slow circles: neck, shoulders, elbows, wrists, hips, knees, ankles.\nMove gently, never force a joint. Keep breathing out on the effort.\nThis wakes the body up before scene work.",
    sets: 2, reps: "8 circles each joint", work: 90, rest: 30 },
  { id: "fit-balance", area: "fitness", title: "Balance & Stillness",
    instructions: "Stand on one leg, eyes fixed on one point. Arms relaxed.\nWhen you wobble, breathe and recover — do not hop.\nSwitch legs each set. Stillness on stage starts here.",
    sets: 4, reps: "1 leg per set", work: 40, rest: 15 },
  { id: "fit-physical-theatre", area: "fitness", title: "Physical Theatre: Elements Walk",
    instructions: "Walk the room as Earth (heavy, slow), then Water (flowing), then Fire (sharp, quick), then Air (light, floating).\nChange element every time the timer beeps a new set.\nLet the whole body change, not just the face.",
    sets: 4, reps: "1 element per set", work: 60, rest: 15 },

  // Breathing
  { id: "br-box", area: "breathing", title: "Box Breathing 4-4-4-4",
    instructions: "Inhale through the nose for 4 counts.\nHold for 4. Exhale for 4. Hold empty for 4.\nUse the Breathing tab's animated circle to stay in rhythm.",
    sets: 3, reps: "4 rounds per set", work: 64, rest: 20 },
  { id: "br-diaphragm", area: "breathing", title: "Diaphragmatic Breathing",
    instructions: "One hand on the belly, one on the chest.\nInhale so only the belly hand rises. Exhale slowly through pursed lips.\nThe chest stays quiet — this is breath support for the voice.",
    sets: 3, reps: "8 breaths per set", work: 60, rest: 20 },
  { id: "br-exhale", area: "breathing", title: "Controlled Exhalation (Hiss)",
    instructions: "Inhale fully, then hiss 'sss' on one long, even breath.\nKeep the sound steady — no squeezing at the end.\nAim to make each set's hiss longer and smoother.",
    sets: 4, reps: "3 hisses per set", work: 45, rest: 20 },
  { id: "br-count", area: "breathing", title: "Breath + Counting Aloud",
    instructions: "Inhale, then count aloud on one breath: 1, 2, 3… as far as you can.\nKeep the volume even, not fading at the end.\nNote your number each set and beat it gently.",
    sets: 3, reps: "2 counts per set", work: 50, rest: 25 },

  // Voice
  { id: "vo-hum", area: "voice", title: "Resonance Humming",
    instructions: "Hum on 'mmm' at a comfortable pitch. Feel the buzz in the lips and face.\nSlide the pitch slowly up and down like a siren.\nThen open into 'mah, meh, mee, moh, moo'.",
    sets: 3, reps: "6 hums per set", work: 60, rest: 20 },
  { id: "vo-projection", area: "voice", title: "Projection Without Shouting",
    instructions: "Stand tall, breathe low. Speak one line to the far wall.\nSend the voice forward from the belly, not the throat.\nLouder by support, never by squeezing.",
    sets: 4, reps: "5 lines per set", work: 45, rest: 20 },
  { id: "vo-diction", area: "voice", title: "Diction & Articulation",
    instructions: "Exaggerate the lips and tongue: 'pa-ta-ka, pa-ta-ka' faster each round.\nThen a tongue twister slowly, then at speed, keeping every sound clear.\nClarity first, speed second.",
    sets: 3, reps: "4 rounds per set", work: 60, rest: 20 },
  { id: "vo-dialogue", area: "voice", title: "Dialogue Colours",
    instructions: "Take one neutral line: 'I did not expect to see you here.'\nSay it happy, angry, afraid, in love, and exhausted.\nSame words — let breath and pitch carry the meaning.",
    sets: 3, reps: "5 colours per set", work: 75, rest: 25 },

  // Acting
  { id: "ac-emotion", area: "acting", title: "Silent Emotion",
    instructions: "No words. Receive bad news, then good news, then a secret.\nLet it land in the eyes and breath before the face moves.\nFilm it in the Studio and watch it back honestly.",
    sets: 3, reps: "1 emotion per set", work: 60, rest: 20 },
  { id: "ac-listening", area: "acting", title: "Listening & Reaction",
    instructions: "Play a recorded voice or read a partner's lines silently.\nYour job is only to listen and react truthfully.\nActing is reacting — do less, mean more.",
    sets: 3, reps: "1 scene per set", work: 90, rest: 30 },
  { id: "ac-observation", area: "acting", title: "Observation: Animal & Object",
    instructions: "Become an animal: weight, rhythm, eyes, breath.\nThen become an object melting, freezing, or waking up.\nCommit fully — half-hearted reads as false on camera.",
    sets: 4, reps: "1 study per set", work: 60, rest: 15 },
  { id: "ac-character", area: "acting", title: "Character Walk & Voice",
    instructions: "Invent a character: age, job, one secret.\nWalk as them, sit as them, then speak one line as them.\nChange one thing each set: tempo, posture, or pitch.",
    sets: 3, reps: "1 character per set", work: 90, rest: 30 },
];

const AREA_LABELS = { fitness: "Physical Fitness", breathing: "Breathing", voice: "Voice", acting: "Acting" };

function fmt(sec) {
  sec = Math.max(0, Math.ceil(sec));
  const m = Math.floor(sec / 60), s = sec % 60;
  return String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
}
function beep(freq, ms) {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = beep._ctx || (beep._ctx = new Ctx());
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.frequency.value = freq || 880;
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (ms || 180) / 1000);
    osc.connect(gain).connect(ctx.destination);
    osc.start(); osc.stop(ctx.currentTime + (ms || 180) / 1000);
  } catch (e) { /* audio is optional */ }
  if (navigator.vibrate) navigator.vibrate(60);
}

/* ---------- Exercise library ---------- */
const grid = $("#exercise-grid");
function renderExercises(filter) {
  grid.innerHTML = "";
  EXERCISES.filter((ex) => filter === "all" || ex.area === filter).forEach((ex) => {
    const total = ex.sets * ex.work + (ex.sets - 1) * ex.rest;
    const card = document.createElement("article");
    card.className = "exercise-card";
    card.innerHTML =
      '<span class="tag">' + AREA_LABELS[ex.area] + "</span>" +
      "<h3></h3><p></p>" +
      '<div class="exercise-meta"><strong>' + ex.sets + " sets</strong> · " + ex.reps +
      " · work " + fmt(ex.work) + " · rest " + fmt(ex.rest) + " · total " + fmt(total) + "</div>" +
      '<button class="btn btn-gold">Start session</button>';
    card.querySelector("h3").textContent = ex.title;
    card.querySelector("p").textContent = ex.instructions.split("\n")[0];
    card.querySelector("button").addEventListener("click", () => openSession(ex));
    grid.appendChild(card);
  });
}
function setFilter(filter) {
  $$("[data-filter]").forEach((c) => c.classList.toggle("active", c.dataset.filter === filter));
  renderExercises(filter);
}
$$("[data-filter]").forEach((c) => c.addEventListener("click", () => setFilter(c.dataset.filter)));
$("#stat-exercises").textContent = String(EXERCISES.length);
renderExercises("all");

/* ---------- Precision timer (sets / reps / rest, auto-advance) ---------- */
const timer = {
  exercise: null, phase: "ready", setIndex: 0, remaining: 0, phaseTotal: 0,
  running: false, raf: null, lastTick: 0,
};
const RING = 2 * Math.PI * 88;

function openSession(ex) {
  stopTimer();
  timer.exercise = ex; timer.phase = "ready"; timer.setIndex = 0;
  timer.remaining = ex.work; timer.phaseTotal = ex.work; timer.running = false;
  $("#session-area").textContent = AREA_LABELS[ex.area] + " session";
  $("#session-title").textContent = ex.title;
  $("#session-instructions").textContent = ex.instructions;
  $("#session-panel").classList.remove("hidden");
  $("#timer-start").textContent = "Start";
  $("#timer-start").disabled = false;
  $("#timer-pause").disabled = true;
  $("#timer-note").textContent = ex.sets + " sets · " + ex.reps + " · rest " + fmt(ex.rest) + " between sets. The timer auto-advances.";
  drawTimer();
  $("#session-panel").scrollIntoView({ behavior: "smooth", block: "start" });
}
function drawTimer() {
  const ex = timer.exercise;
  $("#timer-clock").textContent = fmt(timer.remaining);
  const phaseLabel = { ready: "Ready", work: "Work", rest: "Rest", done: "Complete" }[timer.phase];
  $("#timer-phase").textContent = phaseLabel;
  $("#timer-set").textContent = ex
    ? "Set " + Math.min(timer.setIndex + 1, ex.sets) + " of " + ex.sets
    : "Set 1 of 1";
  const frac = timer.phaseTotal > 0 ? timer.remaining / timer.phaseTotal : 0;
  const ring = $("#ring-fg");
  ring.style.strokeDasharray = String(RING);
  ring.style.strokeDashoffset = String(RING * (1 - frac));
  ring.classList.toggle("rest", timer.phase === "rest");
}
function timerLoop(now) {
  if (!timer.running) return;
  const dt = (now - timer.lastTick) / 1000;
  timer.lastTick = now;
  timer.remaining -= dt;
  if (timer.remaining <= 0) { advancePhase(); }
  drawTimer();
  if (timer.running) timer.raf = requestAnimationFrame(timerLoop);
}
function advancePhase() {
  const ex = timer.exercise;
  if (timer.phase === "work") {
    beep(880, 200);
    if (timer.setIndex + 1 >= ex.sets) {
      timer.phase = "done"; timer.remaining = 0; timer.phaseTotal = 1;
      stopTimer();
      $("#timer-note").textContent = "Session complete. Well done — tick it off in Today.";
      $("#timer-start").textContent = "Start again";
      $("#timer-start").disabled = false;
      $("#timer-pause").disabled = true;
      beep(660, 250); setTimeout(() => beep(990, 350), 260);
      return;
    }
    timer.phase = "rest"; timer.remaining = ex.rest; timer.phaseTotal = ex.rest;
  } else if (timer.phase === "rest") {
    beep(1175, 200);
    timer.setIndex += 1;
    timer.phase = "work"; timer.remaining = ex.work; timer.phaseTotal = ex.work;
  }
}
function startTimer() {
  if (!timer.exercise) return;
  if (timer.phase === "ready" || timer.phase === "done") {
    timer.phase = "work"; timer.setIndex = 0;
    timer.remaining = timer.exercise.work; timer.phaseTotal = timer.exercise.work;
  }
  timer.running = true;
  timer.lastTick = performance.now();
  $("#timer-start").disabled = true;
  $("#timer-pause").disabled = false;
  timer.raf = requestAnimationFrame(timerLoop);
  drawTimer();
}
function stopTimer() {
  timer.running = false;
  if (timer.raf) cancelAnimationFrame(timer.raf);
  timer.raf = null;
}
$("#timer-start").addEventListener("click", startTimer);
$("#timer-pause").addEventListener("click", () => {
  stopTimer();
  $("#timer-start").textContent = "Resume";
  $("#timer-start").disabled = false;
  $("#timer-pause").disabled = true;
});
$("#timer-reset").addEventListener("click", () => { if (timer.exercise) openSession(timer.exercise); });
$("#session-close").addEventListener("click", () => {
  stopTimer();
  $("#session-panel").classList.add("hidden");
});

/* ---------- Breathing trainer ---------- */
const BREATH_PATTERNS = {
  box: [
    { label: "Breathe in", seconds: 4, grow: true },
    { label: "Hold", seconds: 4, grow: true },
    { label: "Breathe out", seconds: 4, grow: false },
    { label: "Hold", seconds: 4, grow: false },
  ],
  diaphragm: [
    { label: "Belly in", seconds: 4, grow: true },
    { label: "Hold", seconds: 2, grow: true },
    { label: "Slow out", seconds: 6, grow: false },
  ],
};
const breath = { pattern: "box", step: 0, rounds: 0, running: false, timeout: null, interval: null };

function setBreathPattern(name) {
  stopBreathing();
  breath.pattern = name; breath.rounds = 0;
  $$("[data-breath]").forEach((c) => c.classList.toggle("active", c.dataset.breath === name));
  $("#breath-rounds").textContent = "Rounds completed: 0";
  $("#breath-label").textContent = "Ready";
  $("#breath-count").textContent = "—";
}
$$("[data-breath]").forEach((c) => c.addEventListener("click", () => setBreathPattern(c.dataset.breath)));

function breathStep() {
  if (!breath.running) return;
  const steps = BREATH_PATTERNS[breath.pattern];
  const step = steps[breath.step];
  const circle = $("#breath-circle");
  circle.style.transitionDuration = step.seconds + "s";
  circle.classList.toggle("grow", step.grow);
  circle.classList.toggle("shrink", !step.grow);
  $("#breath-label").textContent = step.label;
  let left = step.seconds;
  $("#breath-count").textContent = String(left);
  clearInterval(breath.interval);
  breath.interval = setInterval(() => {
    left -= 1;
    if (left > 0) $("#breath-count").textContent = String(left);
  }, 1000);
  beep(step.grow ? 520 : 392, 140);
  breath.timeout = setTimeout(() => {
    breath.step += 1;
    if (breath.step >= steps.length) {
      breath.step = 0;
      breath.rounds += 1;
      $("#breath-rounds").textContent = "Rounds completed: " + breath.rounds;
    }
    breathStep();
  }, step.seconds * 1000);
}
function stopBreathing() {
  breath.running = false;
  clearTimeout(breath.timeout);
  clearInterval(breath.interval);
  $("#breath-start").disabled = false;
  $("#breath-stop").disabled = true;
  const circle = $("#breath-circle");
  circle.style.transitionDuration = "1s";
  circle.classList.remove("grow"); circle.classList.add("shrink");
}
$("#breath-start").addEventListener("click", () => {
  breath.running = true; breath.step = 0;
  $("#breath-start").disabled = true;
  $("#breath-stop").disabled = false;
  breathStep();
});
$("#breath-stop").addEventListener("click", () => {
  stopBreathing();
  $("#breath-label").textContent = "Ready";
  $("#breath-count").textContent = "—";
});

/* ---------- Teleprompter + camera studio ---------- */
const studio = {
  stream: null, recorder: null, chunks: [], recording: false,
  recStartedAt: 0, recInterval: null, takeUrl: null,
  scrolling: false, scrollRaf: null, scrollY: 0, lastScrollTick: 0,
  orientation: "vertical", mirror: true, grid: false,
  countingDown: false, countdownTimers: [],
  openingCamera: false, cameraRequest: 0,
  recordCanvas: null, recordCtx: null, recordStream: null, drawRaf: null,
};
const scriptInput = $("#script-input");
const prompterText = $("#prompter-text");

function prompterMaxScroll() {
  /* Text scrolls inside the compact top band only. The band has .5rem
     top + bottom padding (16px), so the last line stops at the band's
     bottom edge instead of scrolling up into empty space. */
  return Math.max(0, prompterText.scrollHeight - $("#prompter").clientHeight + 16);
}
function syncPrompter() {
  prompterText.textContent = scriptInput.value.trim() || "Your script will appear here.";
  prompterText.style.fontSize = $("#text-size").value + "px";
  /* Keep the band about 3 lines tall at the chosen text size (CSS caps
     it at 28% of the frame height). */
  $("#camera-wrap").style.setProperty("--prompter-font-size", $("#text-size").value + "px");
  $("#text-size-val").textContent = $("#text-size").value;
  $("#speed-val").textContent = $("#scroll-speed").value;
  /* If the text got shorter/smaller, pull the scroll back into range. */
  if (studio.scrollY > prompterMaxScroll()) {
    studio.scrollY = prompterMaxScroll();
    prompterText.style.transform = "translateY(" + (-studio.scrollY) + "px)";
  }
}
scriptInput.addEventListener("input", syncPrompter);
$("#text-size").addEventListener("input", syncPrompter);
$("#scroll-speed").addEventListener("input", syncPrompter);
syncPrompter();

function showCameraError(message) {
  const el = $("#camera-error");
  el.textContent = message;
  el.classList.remove("hidden");
}
function hideCameraError() { $("#camera-error").classList.add("hidden"); }
function updateCameraQuality() {
  const el = $("#camera-quality");
  if (!el) return;
  const preview = $("#camera-preview");
  const track = studio.stream && studio.stream.getVideoTracks()[0];
  const settings = track && track.getSettings ? track.getSettings() : {};
  const w = preview.videoWidth || settings.width || 0;
  const h = preview.videoHeight || settings.height || 0;
  if (w && h) {
    const fps = settings.frameRate ? " · " + Math.round(settings.frameRate) + " fps" : "";
    el.textContent = "Camera: " + w + "x" + h + fps + " · Recording: " +
      (studio.orientation === "vertical" ? "1080x1920" : "1920x1080");
  } else {
    el.textContent = "";
  }
}

function cameraConstraintAttempts() {
  const vertical = studio.orientation === "vertical";
  /* "ideal" is only a preference: many phone front cameras held in
     portrait still hand back a portrait stream in Horizontal mode.
     That is fine — CSS object-fit:cover fills the 16/9 preview frame
     either way. These fallbacks exist so a phone that rejects the
     first request (busy camera right after stopping the old stream,
     unsupported size, mic problem) still shows the face instead of
     leaving a black frame with a dead stream attached. */
  return [
    { video: { facingMode: "user",
        width: { ideal: vertical ? 1080 : 1920 },
        height: { ideal: vertical ? 1920 : 1080 },
        frameRate: { ideal: 30 },
        advanced: [{ focusMode: "continuous" }] }, audio: true },
    { video: { facingMode: "user",
        width: { ideal: vertical ? 720 : 1280 },
        height: { ideal: vertical ? 1280 : 720 } }, audio: true },
    { video: { facingMode: "user" }, audio: true },
    { video: true, audio: true },
    { video: { facingMode: "user" }, audio: false },
  ];
}
function isStreamLive() {
  if (!studio.stream) return false;
  const track = studio.stream.getVideoTracks()[0];
  const preview = $("#camera-preview");
  return !!(track && track.readyState === "live" && preview.videoWidth > 0);
}
function setCameraUiLive(live) {
  $("#camera-placeholder").classList.toggle("hidden", live);
  $("#camera-open").textContent = live ? "Camera on" : "Open camera";
  $("#camera-open").disabled = live;
  $("#record-start").disabled = !live;
  $("#prompter-toggle").disabled = !live;
  $("#prompter-top").disabled = !live;
}
async function openCamera() {
  hideCameraError();
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    showCameraError("This browser does not support camera access. Try Chrome on Android or Safari on iPhone, and open the page over HTTPS or as a local file in a modern browser.");
    return;
  }
  const requestId = ++studio.cameraRequest;
  studio.openingCamera = true;
  $("#orient-vertical").disabled = true;
  $("#orient-horizontal").disabled = true;
  const hadStream = !!studio.stream;
  if (studio.stream) {
    studio.stream.getTracks().forEach((t) => t.stop());
    studio.stream = null;
  }
  /* Give Android a moment to actually release the camera before
     asking again — asking instantly after stop() is a common cause
     of a failed restart (black screen) when switching orientation. */
  if (hadStream) await new Promise((r) => setTimeout(r, 200));

  let stream = null, lastError = null, micMissing = false;
  for (const constraints of cameraConstraintAttempts()) {
    if (requestId !== studio.cameraRequest) return;
    try {
      stream = await navigator.mediaDevices.getUserMedia(constraints);
      micMissing = constraints.audio === false;
      break;
    } catch (err) {
      lastError = err;
      /* Permission denied will fail every attempt the same way. */
      if (err && (err.name === "NotAllowedError" || err.name === "SecurityError")) break;
      await new Promise((r) => setTimeout(r, 150));
    }
  }
  studio.openingCamera = false;
  $("#orient-vertical").disabled = false;
  $("#orient-horizontal").disabled = false;
  if (requestId !== studio.cameraRequest) {
    if (stream) stream.getTracks().forEach((t) => t.stop());
    return;
  }
  if (!stream) {
    /* Never leave a stopped stream on the preview: that is a black
       frame with Record still enabled. Reset to a clean off state. */
    const preview = $("#camera-preview");
    preview.pause();
    preview.srcObject = null;
    studio.stream = null;
    setCameraUiLive(false);
    updateCameraQuality();
    const name = lastError && lastError.name ? lastError.name : "";
    if (name === "NotAllowedError" || name === "SecurityError") {
      showCameraError("Camera permission was denied. Please allow camera and microphone access in your browser settings, then tap Open camera again. Nothing is recorded or uploaded without your permission.");
    } else if (name === "NotFoundError" || name === "OverconstrainedError") {
      showCameraError("No front camera was found on this device. Try another phone or computer with a camera.");
    } else {
      showCameraError("The camera could not be opened (" + (name || "unknown error") + "). Close other apps using the camera and tap Open camera again.");
    }
    return;
  }
  studio.stream = stream;
  const vTrack = stream.getVideoTracks()[0];
  if (vTrack) vTrack.onended = () => {
    if (studio.stream === stream) {
      studio.stream = null;
      $("#camera-preview").srcObject = null;
      setCameraUiLive(false);
      updateCameraQuality();
      showCameraError("Camera stopped. Tap Open camera again and wait until you see your face.");
    }
  };
  const preview = $("#camera-preview");
  preview.srcObject = stream;
  preview.onloadedmetadata = updateCameraQuality;
  preview.onresize = updateCameraQuality;
  await preview.play().catch(() => {});
  /* Ask for continuous autofocus where the phone supports it.
     Guarded: unsupported focusMode must never break the camera. */
  if (vTrack && vTrack.applyConstraints) {
    try { await vTrack.applyConstraints({ advanced: [{ focusMode: "continuous" }] }); } catch (e) {}
  }
  setCameraUiLive(true);
  updateCameraQuality();
  if (micMissing) {
    $("#camera-open").textContent = "Reopen camera";
    $("#camera-open").disabled = false;
    showCameraError("Camera is on, but the microphone could not be opened, so this take will have no sound. Allow microphone permission and tap Reopen camera for sound.");
  }
}
$("#camera-open").addEventListener("click", openCamera);

function setOrientation(orientation) {
  if (studio.recording || studio.countingDown || studio.openingCamera) return;
  if (orientation === studio.orientation && studio.stream) return;
  studio.orientation = orientation;
  $("#camera-wrap").classList.toggle("vertical", orientation === "vertical");
  $("#camera-wrap").classList.toggle("horizontal", orientation === "horizontal");
  $("#orient-vertical").classList.toggle("active", orientation === "vertical");
  $("#orient-horizontal").classList.toggle("active", orientation === "horizontal");
  $("#orient-vertical").setAttribute("aria-pressed", String(orientation === "vertical"));
  $("#orient-horizontal").setAttribute("aria-pressed", String(orientation === "horizontal"));
  /* Frame height changed, so the script band height changed too:
     re-clamp the scroll position inside the new band. */
  requestAnimationFrame(syncPrompter);
  if (studio.stream) openCamera();
}
$("#orient-vertical").addEventListener("click", () => setOrientation("vertical"));
$("#orient-horizontal").addEventListener("click", () => setOrientation("horizontal"));
$("#mirror-toggle").addEventListener("click", () => {
  studio.mirror = !studio.mirror;
  $("#camera-preview").classList.toggle("no-mirror", !studio.mirror);
  $("#mirror-toggle").classList.toggle("active", studio.mirror);
  $("#mirror-toggle").setAttribute("aria-pressed", String(studio.mirror));
});
$("#grid-toggle").addEventListener("click", () => {
  studio.grid = !studio.grid;
  $("#grid-overlay").classList.toggle("hidden", !studio.grid);
  $("#grid-toggle").classList.toggle("active", studio.grid);
  $("#grid-toggle").setAttribute("aria-pressed", String(studio.grid));
});

/* Prompter scrolling: speed 1..10 maps to pixels per second. */
function scrollLoop(now) {
  if (!studio.scrolling) return;
  const dt = (now - studio.lastScrollTick) / 1000;
  studio.lastScrollTick = now;
  const pxPerSec = 8 + (Number($("#scroll-speed").value) - 1) * (52 / 9);
  studio.scrollY += pxPerSec * dt;
  const maxScroll = prompterMaxScroll();
  if (studio.scrollY >= maxScroll) {
    studio.scrollY = maxScroll;
    prompterText.style.transform = "translateY(" + (-studio.scrollY) + "px)";
    stopScrolling();
    return;
  }
  prompterText.style.transform = "translateY(" + (-studio.scrollY) + "px)";
  studio.scrollRaf = requestAnimationFrame(scrollLoop);
}
function startScrolling() {
  studio.scrolling = true;
  studio.lastScrollTick = performance.now();
  $("#prompter-toggle").textContent = "Pause scrolling";
  studio.scrollRaf = requestAnimationFrame(scrollLoop);
}
function stopScrolling() {
  studio.scrolling = false;
  if (studio.scrollRaf) cancelAnimationFrame(studio.scrollRaf);
  $("#prompter-toggle").textContent = "Start scrolling";
}
$("#prompter-toggle").addEventListener("click", () => {
  if (studio.scrolling) stopScrolling(); else startScrolling();
});
$("#prompter-top").addEventListener("click", () => {
  stopScrolling();
  studio.scrollY = 0;
  prompterText.style.transform = "translateY(0px)";
});

function pickMimeType() {
  if (typeof MediaRecorder === "undefined") return "";
  const candidates = [
    "video/mp4;codecs=avc1,mp4a.40.2",
    "video/mp4",
    "video/webm;codecs=vp9,opus",
    "video/webm;codecs=vp8,opus",
    "video/webm",
  ];
  for (const type of candidates) {
    if (MediaRecorder.isTypeSupported(type)) return type;
  }
  return "";
}

/* Recording goes through a canvas, NOT the raw camera stream.
   On some Android phones MediaRecorder fed directly with the camera
   stream (especially a portrait stream in Horizontal mode, or an
   unusual size/codec combo) writes black frames even though the
   live preview looks fine — the take comes out black and tiny.
   Drawing the preview video into a fixed-size canvas and recording
   canvas.captureStream() gives the encoder plain frames at a known
   size (1080x1920 vertical / 1920x1080 horizontal), which records
   reliably. Framing matches the preview: cover-fit, anchored
   slightly above centre, mirrored when the Mirror toggle is on. */
function drawRecordFrame() {
  const canvas = studio.recordCanvas, ctx = studio.recordCtx;
  const video = $("#camera-preview");
  if (!canvas || !ctx) return;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (video.readyState >= 2 && video.videoWidth > 0 && video.videoHeight > 0) {
    const scale = Math.max(canvas.width / video.videoWidth,
                           canvas.height / video.videoHeight);
    const dw = video.videoWidth * scale, dh = video.videoHeight * scale;
    const dx = (canvas.width - dw) / 2;
    const dy = (canvas.height - dh) * 0.3;
    ctx.save();
    if (studio.mirror) { ctx.translate(canvas.width, 0); ctx.scale(-1, 1); }
    ctx.drawImage(video, dx, dy, dw, dh);
    ctx.restore();
  }
}
function recordDrawLoop() {
  if (!studio.recording) return;
  drawRecordFrame();
  studio.drawRaf = requestAnimationFrame(recordDrawLoop);
}
function stopRecordPipeline() {
  if (studio.drawRaf) cancelAnimationFrame(studio.drawRaf);
  studio.drawRaf = null;
  if (studio.recordStream) {
    /* Stop only the canvas video track. The audio track belongs to
       the camera stream and must keep running for the next take. */
    studio.recordStream.getVideoTracks().forEach((t) => t.stop());
    studio.recordStream = null;
  }
  studio.recordCanvas = null;
  studio.recordCtx = null;
}
function buildRecordStream() {
  const vertical = studio.orientation === "vertical";
  const canvas = document.createElement("canvas");
  canvas.width = vertical ? 1080 : 1920;
  canvas.height = vertical ? 1920 : 1080;
  if (typeof canvas.captureStream !== "function") return null;
  studio.recordCanvas = canvas;
  studio.recordCtx = canvas.getContext("2d");
  /* Paint one real frame before the recorder starts so the take
     never begins with black frames. */
  drawRecordFrame();
  const stream = canvas.captureStream(30);
  studio.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  studio.recordStream = stream;
  return stream;
}

function beginRecording() {
  hideCameraError();
  if (!isStreamLive()) { setCameraUiLive(false); showCameraError("Camera is not live yet. Tap Open camera, wait until you see your face, then tap Record."); return; }
  if (typeof MediaRecorder === "undefined") {
    showCameraError("This browser cannot record video. Try Chrome on Android or a recent Safari on iPhone.");
    return;
  }
  studio.chunks = [];
  const recordStream = buildRecordStream() || studio.stream;
  const mimeType = pickMimeType();
  const recorderOptions = { videoBitsPerSecond: 12000000, audioBitsPerSecond: 128000 };
  if (mimeType) recorderOptions.mimeType = mimeType;
  try {
    try {
      studio.recorder = new MediaRecorder(recordStream, recorderOptions);
    } catch (e) {
      studio.recorder = mimeType
        ? new MediaRecorder(recordStream, { mimeType })
        : new MediaRecorder(recordStream);
    }
  } catch (err) {
    stopRecordPipeline();
    showCameraError("Recording could not start on this device. Try closing other camera apps and record again.");
    return;
  }
  studio.recorder.ondataavailable = (e) => {
    if (e.data && e.data.size > 0) studio.chunks.push(e.data);
  };
  studio.recorder.onstop = finishTake;
  studio.recording = true;
  studio.recorder.start(250);
  /* Keep painting camera frames into the canvas for the encoder. */
  studio.drawRaf = requestAnimationFrame(recordDrawLoop);
  studio.recStartedAt = Date.now();
  $("#rec-indicator").classList.remove("hidden");
  $("#record-start").disabled = true;
  $("#record-stop").disabled = false;
  const tick = () => {
    $("#rec-time").textContent = fmt((Date.now() - studio.recStartedAt) / 1000);
  };
  tick();
  studio.recInterval = setInterval(tick, 500);
  /* Restart the script from the top so the take and the words line up. */
  studio.scrollY = 0;
  prompterText.style.transform = "translateY(0px)";
  startScrolling();
}
function stopRecording() {
  if (studio.countingDown) { cancelCountdown(); return; }
  if (studio.recorder && studio.recording) studio.recorder.stop();
  studio.recording = false;
  clearInterval(studio.recInterval);
  $("#rec-indicator").classList.add("hidden");
  $("#record-start").disabled = !isStreamLive();
  $("#record-stop").disabled = true;
  stopScrolling();
}
function finishTake() {
  stopRecordPipeline();
  const type = (studio.recorder && studio.recorder.mimeType) || "video/webm";
  const blob = new Blob(studio.chunks, { type });
  if (!blob.size) {
    showCameraError("The recording came out empty. Please record the take again.");
    return;
  }
  if (studio.takeUrl) URL.revokeObjectURL(studio.takeUrl);
  studio.takeUrl = URL.createObjectURL(blob);
  const ext = type.indexOf("mp4") !== -1 ? "mp4" : "webm";
  const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-");
  const filename = "actorverse-take-" + stamp + "." + ext;

  const preview = $("#take-preview");
  preview.setAttribute("playsinline", "");
  preview.preload = "auto";
  preview.src = studio.takeUrl;
  preview.load();
  const download = $("#take-download");
  download.href = studio.takeUrl;
  download.setAttribute("download", filename);
  $("#take-meta").textContent =
    "Video file: " + filename + " · " + (blob.size / (1024 * 1024)).toFixed(2) + " MB · format " + ext.toUpperCase();
  $("#take-panel").classList.remove("hidden");
  $("#take-panel").scrollIntoView({ behavior: "smooth", block: "start" });
}
function startRecording() {
  hideCameraError();
  if (!isStreamLive()) { setCameraUiLive(false); showCameraError("Camera is not live yet. Tap Open camera, wait until you see your face, then tap Record."); return; }
  if (studio.recording || studio.countingDown) return;
  studio.countingDown = true;
  studio.scrollY = 0;
  prompterText.style.transform = "translateY(0px)";
  stopScrolling();
  $("#record-start").disabled = true;
  $("#record-stop").disabled = false;
  const overlay = $("#countdown");
  overlay.classList.remove("hidden");
  [3, 2, 1].forEach((n, i) => {
    studio.countdownTimers.push(setTimeout(() => {
      overlay.textContent = String(n);
      beep(660, 140);
    }, i * 800));
  });
  studio.countdownTimers.push(setTimeout(() => {
    overlay.classList.add("hidden");
    studio.countingDown = false;
    studio.countdownTimers = [];
    beep(990, 220);
    beginRecording();
  }, 3 * 800));
}
function cancelCountdown() {
  studio.countdownTimers.forEach((t) => clearTimeout(t));
  studio.countdownTimers = [];
  studio.countingDown = false;
  $("#countdown").classList.add("hidden");
  $("#record-start").disabled = !isStreamLive();
  $("#record-stop").disabled = true;
}
$("#record-start").addEventListener("click", startRecording);
$("#record-stop").addEventListener("click", stopRecording);
$("#take-discard").addEventListener("click", () => {
  if (studio.takeUrl) URL.revokeObjectURL(studio.takeUrl);
  studio.takeUrl = null;
  studio.chunks = [];
  $("#take-preview").removeAttribute("src");
  $("#take-panel").classList.add("hidden");
});

/* ---------- Daily practice checklist (localStorage) ---------- */
const DEFAULT_TASKS = [
  "Posture + mobility warm-up (10 min)",
  "Box breathing — 4 rounds",
  "Voice: humming + diction (10 min)",
  "Silent emotion practice on camera",
  "Read aloud 15 minutes (clean Urdu / dialogue)",
  "Record one 60-second self-tape in the Studio",
  "Watch the take back and note one fix",
];
function todayKey() {
  const d = new Date();
  return "actorverse-checklist-" + d.getFullYear() + "-" +
    String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
function loadTasks() {
  try {
    const raw = localStorage.getItem(todayKey());
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length) return parsed;
    }
  } catch (e) { /* storage unavailable: fall through to defaults */ }
  return DEFAULT_TASKS.map((text) => ({ text, done: false }));
}
let tasks = loadTasks();
function saveTasks() {
  try { localStorage.setItem(todayKey(), JSON.stringify(tasks)); } catch (e) { /* ignore */ }
}
function renderTasks() {
  const list = $("#checklist");
  list.innerHTML = "";
  tasks.forEach((task, i) => {
    const li = document.createElement("li");
    if (task.done) li.className = "done";
    const box = document.createElement("input");
    box.type = "checkbox";
    box.checked = task.done;
    box.id = "task-" + i;
    box.addEventListener("change", () => { tasks[i].done = box.checked; saveTasks(); renderTasks(); });
    const label = document.createElement("label");
    label.htmlFor = box.id;
    label.textContent = task.text;
    const del = document.createElement("button");
    del.className = "del";
    del.type = "button";
    del.textContent = "✕";
    del.setAttribute("aria-label", "Remove task: " + task.text);
    del.addEventListener("click", () => { tasks.splice(i, 1); saveTasks(); renderTasks(); });
    li.append(box, label, del);
    list.appendChild(li);
  });
  const done = tasks.filter((t) => t.done).length;
  const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
  $("#today-progress").style.width = pct + "%";
  $("#today-summary").textContent = tasks.length
    ? done + " of " + tasks.length + " done (" + pct + "%)" + (pct === 100 ? " — full day. Excellent." : "")
    : "No tasks yet. Add your first practice task below.";
  $("#stat-done").textContent = String(done);
}
$("#today-date").textContent = new Date().toLocaleDateString(undefined, {
  weekday: "long", day: "numeric", month: "long", year: "numeric",
});
$("#add-task-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("#add-task-input");
  const text = input.value.trim();
  if (!text) return;
  tasks.push({ text, done: false });
  input.value = "";
  saveTasks(); renderTasks();
});
$("#reset-day").addEventListener("click", () => {
  tasks = DEFAULT_TASKS.map((text) => ({ text, done: false }));
  saveTasks(); renderTasks();
});
renderTasks();
