// --- STATE VARIABLES ---
let yesScale = 1;
let currentBookSpread = 0;
let noAngle = 0;
let initialNoPos = null;

let btnNo, secIntro, leftPageEl, rightPageEl, btnPrevSpread, btnNextSpread, bookPageNumEl, doneContainerEl, bookEl;

// --- WEB AUDIO API: RETRO CHIPTUNE PLAYER ---
const NOTES = {
  'C4': 261.63, 'D4': 293.66, 'E4': 329.63, 'F4': 349.23, 'G4': 392.00, 'A4': 440.00, 'Bb4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'D5': 587.33, 'E5': 659.25, 'F5': 698.46, 'G5': 783.99, 'A5': 880.00
};

const MELODY = [
  { note: 'C4', dur: 0.75 }, { note: 'C4', dur: 0.25 }, { note: 'D4', dur: 1.0 }, { note: 'C4', dur: 1.0 }, { note: 'F4', dur: 1.0 }, { note: 'E4', dur: 2.0 },
  { note: 'C4', dur: 0.75 }, { note: 'C4', dur: 0.25 }, { note: 'D4', dur: 1.0 }, { note: 'C4', dur: 1.0 }, { note: 'G4', dur: 1.0 }, { note: 'F4', dur: 2.0 },
  { note: 'C4', dur: 0.75 }, { note: 'C4', dur: 0.25 }, { note: 'C5', dur: 1.0 }, { note: 'A4', dur: 1.0 }, { note: 'F4', dur: 1.0 }, { note: 'E4', dur: 1.0 }, { note: 'D4', dur: 2.0 },
  { note: 'Bb4', dur: 0.75 }, { note: 'Bb4', dur: 0.25 }, { note: 'A4', dur: 1.0 }, { note: 'F4', dur: 1.0 }, { note: 'G4', dur: 1.0 }, { note: 'F4', dur: 2.0 }
];

let audioCtx = null;
let currentNoteIndex = 0;
let isMusicPlaying = false;
let nextNoteTimeout = null;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playTone(freq, duration) {
  if (!audioCtx) return;
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();

  osc.type = 'triangle';
  osc.frequency.value = freq;

  const now = audioCtx.currentTime;
  gainNode.gain.setValueAtTime(0, now);
  gainNode.gain.linearRampToValueAtTime(0.12, now + 0.03);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + duration - 0.02);

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + duration);
}

function playNextMelodyNote() {
  if (!isMusicPlaying) return;

  const item = MELODY[currentNoteIndex];
  const freq = NOTES[item.note];
  const tempo = 125;
  const beatDuration = 60 / tempo;
  const duration = item.dur * beatDuration;

  playTone(freq, duration);

  currentNoteIndex = (currentNoteIndex + 1) % MELODY.length;
  nextNoteTimeout = setTimeout(playNextMelodyNote, duration * 1000);
}

function startMusic() {
  initAudio();
  if (isMusicPlaying) return;
  isMusicPlaying = true;
  document.getElementById('music-toggle').classList.remove('hidden');
  updateMusicToggleButton();
  playNextMelodyNote();
}

function toggleMusic() {
  if (isMusicPlaying) {
    isMusicPlaying = false;
    clearTimeout(nextNoteTimeout);
  } else {
    isMusicPlaying = true;
    playNextMelodyNote();
  }
  updateMusicToggleButton();
}

function updateMusicToggleButton() {
  const icon = document.getElementById('music-icon');
  const btn = document.getElementById('music-toggle');
  if (isMusicPlaying) {
    icon.className = 'fa-solid fa-volume-high';
    btn.classList.add('playing');
  } else {
    icon.className = 'fa-solid fa-volume-xmark';
    btn.classList.remove('playing');
  }
}

// Page flip sound effect
function playPageFlipSound() {
  initAudio();
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gainNode = audioCtx.createGain();
  const now = audioCtx.currentTime;

  osc.type = 'sine';
  osc.frequency.setValueAtTime(950, now);
  osc.frequency.exponentialRampToValueAtTime(250, now + 0.06);

  gainNode.gain.setValueAtTime(0.08, now);
  gainNode.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

  osc.connect(gainNode);
  gainNode.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

// Done chime level-up
function playDoneSound() {
  initAudio();
  if (!audioCtx) return;
  const now = audioCtx.currentTime;

  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.setValueAtTime(520, now + 0.08);
  osc.frequency.setValueAtTime(650, now + 0.16);
  osc.frequency.setValueAtTime(800, now + 0.24);

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.4);
}

// Nether Portal traveling hum
function playNetherPortalSound() {
  initAudio();
  if (!audioCtx) return;

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const filter = audioCtx.createBiquadFilter();
  const gain = audioCtx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(75, now);
  osc.frequency.linearRampToValueAtTime(160, now + 1.0);
  osc.frequency.linearRampToValueAtTime(85, now + 2.2);

  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(180, now);
  filter.frequency.exponentialRampToValueAtTime(1400, now + 1.0);
  filter.frequency.exponentialRampToValueAtTime(220, now + 2.2);
  filter.Q.value = 6;

  gain.gain.setValueAtTime(0.01, now);
  gain.gain.linearRampToValueAtTime(0.14, now + 0.5);
  gain.gain.linearRampToValueAtTime(0.14, now + 1.7);
  gain.gain.linearRampToValueAtTime(0.001, now + 2.2);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 2.2);
}

// Gun shot laser sweep
function playValorantShotSound(timeOffset) {
  if (!audioCtx) return;
  const now = audioCtx.currentTime + timeOffset;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(650, now);
  osc.frequency.exponentialRampToValueAtTime(80, now + 0.1);

  gain.gain.setValueAtTime(0.12, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(now);
  osc.stop(now + 0.1);
}

// Valorant ACE low gong chime + metallic ring
function playValorantAceSound() {
  initAudio();
  if (!audioCtx) return;
  const now = audioCtx.currentTime;

  const oscLow = audioCtx.createOscillator();
  const gainLow = audioCtx.createGain();
  oscLow.type = 'triangle';
  oscLow.frequency.setValueAtTime(147.02, now); // D3
  oscLow.frequency.linearRampToValueAtTime(125, now + 1.8);
  gainLow.gain.setValueAtTime(0.24, now);
  gainLow.gain.exponentialRampToValueAtTime(0.001, now + 2.2);

  const oscHigh = audioCtx.createOscillator();
  const gainHigh = audioCtx.createGain();
  oscHigh.type = 'sine';
  oscHigh.frequency.setValueAtTime(880, now); // A5 ring
  gainHigh.gain.setValueAtTime(0.14, now);
  gainHigh.gain.exponentialRampToValueAtTime(0.001, now + 1.6);

  oscLow.connect(gainLow);
  gainLow.connect(audioCtx.destination);
  oscHigh.connect(gainHigh);
  gainHigh.connect(audioCtx.destination);

  oscLow.start(now);
  oscLow.stop(now + 2.2);
  oscHigh.start(now);
  oscHigh.stop(now + 1.6);
}


// --- PARTICLE GENERATION & ANIMATION ---
const FLOWER_COLORS = ['#FFC6FF', '#FFADAD', '#CAFFBF', '#9BF6FF', '#FFD6A5', '#FFF0F5'];

function getFlowerSVG(fillColor) {
  return `
    <svg viewBox="0 0 100 100" class="flower-svg">
      <circle cx="50" cy="50" r="12" fill="#FFE5A3"/>
      <path d="M 50,20 C 45,20 40,35 50,38 C 60,35 55,20 50,20 Z" fill="${fillColor}"/>
      <path d="M 50,80 C 45,80 40,65 50,62 C 60,65 55,80 50,80 Z" fill="${fillColor}"/>
      <path d="M 20,50 C 20,45 35,40 38,50 C 35,60 20,55 20,50 Z" fill="${fillColor}"/>
      <path d="M 80,50 C 80,45 65,40 62,50 C 65,60 80,55 80,50 Z" fill="${fillColor}"/>
      <path d="M 29,29 C 25,33 37,41 41,38 C 37,30 33,25 29,29 Z" fill="${fillColor}"/>
      <path d="M 71,71 C 75,67 63,59 59,62 C 63,70 67,75 71,71 Z" fill="${fillColor}"/>
      <path d="M 29,71 C 25,67 37,59 41,62 C 37,70 33,75 29,71 Z" fill="${fillColor}"/>
      <path d="M 71,29 C 75,33 63,41 59,38 C 63,30 67,25 71,29 Z" fill="${fillColor}"/>
    </svg>
  `;
}

const HAMBURGER_SVG = `
  <svg viewBox="0 0 100 100" class="hamburger-svg">
    <path d="M 15,50 C 15,25 85,25 85,50 Z" fill="#E89B5F"/>
    <ellipse cx="35" cy="35" rx="1.5" ry="3" transform="rotate(30 35 35)" fill="#FFF3CD"/>
    <ellipse cx="50" cy="30" rx="1.5" ry="3" transform="rotate(-15 50 30)" fill="#FFF3CD"/>
    <ellipse cx="65" cy="36" rx="1.5" ry="3" transform="rotate(20 65 36)" fill="#FFF3CD"/>
    <ellipse cx="42" cy="42" rx="1.5" ry="3" transform="rotate(-40 42 42)" fill="#FFF3CD"/>
    <ellipse cx="58" cy="42" rx="1.5" ry="3" transform="rotate(10 58 42)" fill="#FFF3CD"/>
    <path d="M 10,50 Q 18,46 25,50 Q 32,54 40,50 Q 48,46 55,50 Q 62,54 70,50 Q 78,46 85,50 Q 90,50 90,53 C 90,57 10,57 10,53 Z" fill="#52B788"/>
    <rect x="12" y="55" width="76" height="5" rx="2.5" fill="#E63946"/>
    <polygon points="12,60 88,60 84,67 50,71 16,67" fill="#FFC300"/>
    <rect x="14" y="66" width="72" height="12" rx="6" fill="#6B4B3E"/>
    <path d="M 15,78 C 15,88 85,88 85,78 Z" fill="#D0854C"/>
  </svg>
`;

function createParticle(type, mode = 'falling') {
  const container = document.getElementById('bg-interactive');
  if (!container) return;

  const particle = document.createElement('div');
  particle.className = `particle ${mode}`;

  if (type === 'flower') {
    const randomColor = FLOWER_COLORS[Math.floor(Math.random() * FLOWER_COLORS.length)];
    particle.innerHTML = getFlowerSVG(randomColor);
  } else {
    particle.innerHTML = HAMBURGER_SVG;
  }

  const size = Math.floor(Math.random() * 25) + 35;
  const startLeft = Math.random() * 100;
  const duration = Math.random() * 3 + 4;
  const drift = Math.floor(Math.random() * 60) - 30;

  particle.style.setProperty('--size', `${size}px`);
  particle.style.left = `${startLeft}%`;

  if (mode === 'falling') {
    const delay = Math.random() * -6;
    particle.style.animationDelay = `${delay}s`;
    particle.style.setProperty('--duration', `${duration}s`);
    particle.style.setProperty('--drift', `${drift}px`);
  }

  const rx = (Math.random() * 40 - 20);
  const ry = (Math.random() * 40 - 20);
  particle.style.setProperty('--hover-x', `${rx}px`);
  particle.style.setProperty('--hover-y', `${ry}px`);

  container.appendChild(particle);
}

function initIntroParticles() {
  for (let i = 0; i < 20; i++) {
    createParticle('flower', 'falling');
    createParticle('burger', 'falling');
  }
}


// --- NETHER PORTAL (GIF-based, no canvas needed) ---
// The portal is now a self-animating GIF. We just show/hide the overlay.
function startNetherPortalAnimation() {
  // No-op: portal.gif animates itself automatically
}

function stopNetherPortalAnimation() {
  // No-op: GIF stops when element is hidden
}


// --- PAGE ROUTING / TRANSITIONS ---
function goToSection(nextSectionId) {
  const activeSec = document.querySelector('.section.active');
  const nextSec = document.getElementById(nextSectionId);

  if (activeSec) {
    activeSec.classList.remove('active');
    activeSec.classList.add('hidden');
  }

  setTimeout(() => {
    if (nextSec) {
      nextSec.classList.remove('hidden');
      nextSec.classList.add('active');

      if (nextSectionId === 'sec-book') {
        initMinecraftBook();
      } else if (nextSectionId === 'sec-ending') {
        injectFrameFlowers();
        triggerConfettiBurst(120);
      }
    }
  }, 400);
}


// --- ESCAPING PHYSICS FOR THE NO BUTTON ---
function escapeNoButton() {
  // Grow "Sí" button noticeably — 0.18 per trigger
  yesScale += 0.18;
  const btnYes = document.getElementById('btn-yes');
  if (btnYes) {
    btnYes.style.transform = `scale(${yesScale})`;
    btnYes.style.fontSize = `${1 + (yesScale - 1) * 0.35}rem`;
  }

  // Capture starting coordinates relative to the screen on first hover
  if (!initialNoPos && btnNo) {
    const rect = btnNo.getBoundingClientRect();
    initialNoPos = {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height
    };
  }

  if (initialNoPos && btnNo) {
    // Jump randomly in all directions (displacement is 112px, roughly 3cm)
    const theta = Math.random() * 2 * Math.PI;
    const jumpDist = 112;

    const rawX = initialNoPos.x + Math.cos(theta) * jumpDist;
    const rawY = initialNoPos.y + Math.sin(theta) * jumpDist;

    // Boundary constraint margins (60px from screen edges)
    const padding = 60;
    const minX = padding;
    const maxX = window.innerWidth - initialNoPos.width - padding;
    const minY = padding;
    const maxY = window.innerHeight - initialNoPos.height - padding;

    const targetX = Math.max(minX, Math.min(maxX, rawX));
    const targetY = Math.max(minY, Math.min(maxY, rawY));

    // Translate relative to the original document flow position
    const offsetX = targetX - initialNoPos.x;
    const offsetY = targetY - initialNoPos.y;

    btnNo.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
  }
}


// --- MINECRAFT BOOK PAGES DATA ---
const BOOK_PAGES_DATA = [
  {
    left: `
      <div class="mc-title">PARA: FLOR</div>
      <!-- SVG 9x8 Symmetrical Minecraft Pixel Heart -->
      <svg class="mc-pixel-heart" viewBox="0 0 9 8">
        <rect x="1" y="0" width="2" height="1" fill="#ff2244"/>
        <rect x="6" y="0" width="2" height="1" fill="#ff2244"/>
        <rect x="0" y="1" width="4" height="1" fill="#ff2244"/>
        <rect x="5" y="1" width="4" height="1" fill="#ff2244"/>
        <rect x="0" y="2" width="9" height="1" fill="#ff2244"/>
        <rect x="0" y="3" width="9" height="1" fill="#ff2244"/>
        <rect x="1" y="4" width="7" height="1" fill="#ff2244"/>
        <rect x="2" y="5" width="5" height="1" fill="#ff2244"/>
        <rect x="3" y="6" width="3" height="1" fill="#ff2244"/>
        <rect x="4" y="7" width="1" height="1" fill="#ff2244"/>
      </svg>
      <br>
      <div class="mc-para" style="text-align: center;">Espero que este sea un lindo regalo de cumpleaños.</div>
    `,
    right: `
      <div class="mc-title">DE: NYNY</div>
      <div class="mc-para" style="font-size: 1.35rem; margin-top: 15px;">
        Este libro contiene algunos pensamientos sobre ti y lo genial que es compartir el tiempo contigo.
      </div>
      <div class="mc-para" style="font-size: 1.35rem; margin-top: 20px; font-style: italic; text-align: center;">
        Usa los botones de abajo para pasar las páginas.
      </div>
    `
  },
  {
    left: `
      <div class="mc-title">¡Hola Flor!</div>
      <div class="mc-para">
        Hoy es un día increíble porque es tu cumpleaños.
      </div>
      <div class="mc-para">
        Quería prepararte algo diferente y especial. Una página web llena de cosas que te gusten (¡Hamburguesas, gatitos y mas jiji!).
      </div>
    `,
    right: `
      <div class="mc-title">Nuestra Amistad</div>
      <div class="mc-para">
        Es super divertido hablar contigo y pasar ratos hablando o jugando. Haces que las tardes aburridas sean divertidas y me sacas muchas sonrisas.
      </div>
      <div class="mc-para">
        Valoro muchísimo tenerte como amiga. ¡Eres increible y muy cariñosa!
      </div>
    `
  },
  {
    left: `
      <div class="mc-title">¡Cerrar Libro!</div>
      <div class="mc-para">
        Hemos compartido algunas partidas tanto en Roblox como en Valorant.
      </div>
      <div class="mc-para">
        Siguiente parada: ¡echemos un vistazo a esos momentos memorables!
      </div>
    `,
    right: `
      <div class="mc-title">Último Paso</div>
      <div class="mc-para">
        Cuando estés lista, haz clic en el botón de abajo "Listo" para cerrar este libro de Minecraft y continuar hacia tu sorpresa final.
      </div>
      <div class="mc-signature">Nyny &lt;3</div>
    `
  }
];

function initMinecraftBook() {
  currentBookSpread = 0;
  renderBookSpread();
}

function renderBookSpread() {
  const spread = BOOK_PAGES_DATA[currentBookSpread];
  if (leftPageEl && rightPageEl) {
    leftPageEl.innerHTML = spread.left;
    rightPageEl.innerHTML = spread.right;
  }

  const leftNum = currentBookSpread * 2 + 1;
  const rightNum = currentBookSpread * 2 + 2;
  if (bookPageNumEl) {
    bookPageNumEl.innerText = `Pág. ${leftNum}-${rightNum} de 6`;
  }

  if (btnPrevSpread) {
    if (currentBookSpread === 0) {
      btnPrevSpread.classList.add('hidden');
    } else {
      btnPrevSpread.classList.remove('hidden');
    }
  }

  if (btnNextSpread && doneContainerEl) {
    if (currentBookSpread === BOOK_PAGES_DATA.length - 1) {
      btnNextSpread.classList.add('hidden');
      doneContainerEl.classList.remove('hidden');
    } else {
      btnNextSpread.classList.remove('hidden');
      doneContainerEl.classList.add('hidden');
    }
  }
}


// --- DYNAMIC GUNSHOT DECAL SPANNER (VALORANT) ---
function spawnBulletImpact(x, y) {
  const valOverlay = document.getElementById('valorant-transition');
  if (!valOverlay) return;

  playValorantShotSound(0);

  const flash = document.createElement('div');
  flash.className = 'bullet-flash';
  flash.style.left = `${x - 45}px`;
  flash.style.top = `${y - 45}px`;
  valOverlay.appendChild(flash);

  const hole = document.createElement('div');
  hole.className = 'bullet-hole';
  valOverlay.appendChild(hole);

  // Set coordinates center
  hole.style.left = `${x - 13}px`;
  hole.style.top = `${y - 13}px`;

  setTimeout(() => {
    flash.remove();
  }, 160);
}


// --- LIGHTWEIGHT CANVAS CONFETTI SYSTEM ---
let confettiCanvas = null;
let confettiCtx = null;
let confettiActive = false;
const confettiParticles = [];
const CONFETTI_COLORS = ['#FFC6FF', '#FFADAD', '#CAFFBF', '#9BF6FF', '#FFD6A5', '#FF3F6C', '#FFD166', '#06D6A0', '#118AB2'];

function setupConfettiCanvas() {
  if (confettiCanvas) return;

  confettiCanvas = document.createElement('canvas');
  confettiCanvas.className = 'confetti-canvas';
  document.body.appendChild(confettiCanvas);
  confettiCtx = confettiCanvas.getContext('2d');

  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();
}

function resizeConfettiCanvas() {
  if (confettiCanvas) {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
}

class ConfettiParticle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.size = Math.random() * 7 + 5;
    this.color = CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)];
    this.speedX = Math.random() * 12 - 6;
    this.speedY = Math.random() * -12 - 5;
    this.gravity = 0.28;
    this.rotation = Math.random() * 360;
    this.rotationSpeed = Math.random() * 8 - 4;
    this.opacity = 1;
    this.type = Math.random() > 0.35 ? 'circle' : 'heart';
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.speedY += this.gravity;
    this.rotation += this.rotationSpeed;

    if (this.speedY > 2) {
      this.opacity -= 0.015;
    }
  }

  draw() {
    if (this.opacity <= 0 || !confettiCtx) return;

    confettiCtx.save();
    confettiCtx.translate(this.x, this.y);
    confettiCtx.rotate((this.rotation * Math.PI) / 180);
    confettiCtx.globalAlpha = this.opacity;
    confettiCtx.fillStyle = this.color;

    if (this.type === 'circle') {
      confettiCtx.beginPath();
      confettiCtx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
      confettiCtx.fill();
    } else {
      confettiCtx.beginPath();
      const d = this.size;
      confettiCtx.moveTo(0, d / 4);
      confettiCtx.quadraticCurveTo(-d / 2, -d / 2, -d, d / 4);
      confettiCtx.quadraticCurveTo(-d, d, 0, d * 1.5);
      confettiCtx.quadraticCurveTo(d, d, d, d / 4);
      confettiCtx.quadraticCurveTo(d / 2, -d / 2, 0, d / 4);
      confettiCtx.fill();
    }

    confettiCtx.restore();
  }
}

function triggerConfettiBurst(count = 80) {
  setupConfettiCanvas();

  const originX = window.innerWidth / 2;
  const originY = window.innerHeight * 0.8;

  for (let i = 0; i < count; i++) {
    confettiParticles.push(new ConfettiParticle(originX, originY));
    if (Math.random() > 0.6) {
      confettiParticles.push(new ConfettiParticle(50, window.innerHeight * 0.7));
    }
    if (Math.random() > 0.6) {
      confettiParticles.push(new ConfettiParticle(window.innerWidth - 50, window.innerHeight * 0.7));
    }
  }

  if (!confettiActive) {
    confettiActive = true;
    animateConfetti();
  }
}

function animateConfetti() {
  if (!confettiActive || !confettiCtx || !confettiCanvas) return;

  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

  for (let i = confettiParticles.length - 1; i >= 0; i--) {
    const p = confettiParticles[i];
    p.update();
    p.draw();

    if (p.opacity <= 0 || p.y > window.innerHeight) {
      confettiParticles.splice(i, 1);
    }
  }

  if (confettiParticles.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    confettiActive = false;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  }
}


// --- DOMContentLoaded INITIALIZATION ---
window.addEventListener('DOMContentLoaded', () => {
  btnNo = document.getElementById('btn-no');
  secIntro = document.getElementById('sec-intro');
  leftPageEl = document.getElementById('page-left-content');
  rightPageEl = document.getElementById('page-right-content');
  btnPrevSpread = document.getElementById('btn-book-prev');
  btnNextSpread = document.getElementById('btn-book-next');
  bookPageNumEl = document.getElementById('book-page-num');
  doneContainerEl = document.getElementById('mc-done-container');
  bookEl = document.getElementById('minecraft-book');

  initIntroParticles();

  // --- WELCOME CARD EVENT LISTENERS ---
  const btnYes = document.getElementById('btn-yes');
  if (btnYes) {
    btnYes.addEventListener('click', () => {
      playDoneSound();

      // Immediately fade out the welcome glass card to hide text/buttons
      const glassCard = document.querySelector('.glass-card');
      if (glassCard) {
        glassCard.style.opacity = '0';
        glassCard.style.pointerEvents = 'none';
        glassCard.style.transition = 'opacity 0.4s ease';
      }

      const portalOverlay = document.getElementById('portal-transition');
      if (portalOverlay) {
        portalOverlay.classList.remove('hidden');

        // Step 1 (t=0s): Fade in the portal GIF at normal size over the original pink background
        portalOverlay.classList.add('active-portal');

        // Step 2 (t=1.5s): Start zooming INTO the portal — GIF grows massively (scale 20)
        setTimeout(() => {
          portalOverlay.classList.add('entering-portal');
        }, 1500);

        // Step 3 (t=3.2s): We're "inside" the portal. 
        // The circle mask GROWS from center to cover everything in dark purple-black.
        // Play nether hum + screen shake
        setTimeout(() => {
          portalOverlay.classList.add('active-transition');
          playNetherPortalSound();
          document.body.classList.add('screen-shake');
        }, 3200);

        // Step 4 (t=3.6s): Swap sections BEHIND the black mask (user sees nothing yet)
        setTimeout(() => {
          const activeSec = document.querySelector('.section.active');
          const nextSec = document.getElementById('sec-book');
          if (activeSec && nextSec) {
            activeSec.classList.remove('active');
            activeSec.classList.add('hidden');
            nextSec.classList.remove('hidden');
            nextSec.classList.add('active');
          }
          initMinecraftBook();
          startMusic();
          document.body.classList.remove('screen-shake');
          // Remove entering-portal so the portal stops scaling (now hidden behind mask anyway)
          portalOverlay.classList.remove('entering-portal');
          portalOverlay.classList.remove('active-portal');
        }, 3700);

        // Step 5 (t=5.0s): Remove the circle mask — it SHRINKS back to 0%, revealing book cleanly
        setTimeout(() => {
          portalOverlay.classList.remove('active-transition');
        }, 5000);

        // Step 6 (t=6.3s): Fully hide the overlay element
        setTimeout(() => {
          portalOverlay.classList.add('hidden');
          stopNetherPortalAnimation();
        }, 6300);
      }
    });
  }

  // Escaping click dodger: ONLY trigger when cursor is directly over the button
  if (btnNo) {
    btnNo.addEventListener('mouseenter', () => {
      escapeNoButton();
    });
  }

  // --- MINECRAFT BOOK NAVIGATION LISTENERS ---
  if (btnPrevSpread) {
    btnPrevSpread.addEventListener('click', () => {
      if (currentBookSpread > 0) {
        currentBookSpread--;
        playPageFlipSound();

        if (bookEl) {
          bookEl.style.transform = 'rotateY(-5deg) scale(0.98)';
          setTimeout(() => {
            bookEl.style.transform = 'rotateY(0deg) scale(1)';
          }, 150);
        }
        renderBookSpread();
      }
    });
  }

  if (btnNextSpread) {
    btnNextSpread.addEventListener('click', () => {
      if (currentBookSpread < BOOK_PAGES_DATA.length - 1) {
        currentBookSpread++;
        playPageFlipSound();

        if (bookEl) {
          bookEl.style.transform = 'rotateY(5deg) scale(0.98)';
          setTimeout(() => {
            bookEl.style.transform = 'rotateY(0deg) scale(1)';
          }, 150);
        }
        renderBookSpread();
      }
    });
  }

  // Close Book done button (Triggers Valorant shooting screen sequence)
  const btnBookDone = document.getElementById('btn-book-done');
  if (btnBookDone) {
    btnBookDone.addEventListener('click', () => {
      if (bookEl) {
        bookEl.style.transform = 'scale(0.01) rotateY(90deg)';
        bookEl.style.opacity = '0';
      }

      setTimeout(() => {
        const valOverlay = document.getElementById('valorant-transition');
        if (valOverlay) {
          valOverlay.classList.remove('hidden');
          valOverlay.classList.add('active');

          const shotsCount = 10;
          for (let i = 0; i < shotsCount; i++) {
            setTimeout(() => {
              const padding = 120;
              const rx = Math.random() * (window.innerWidth - padding * 2) + padding;
              const ry = Math.random() * (window.innerHeight - padding * 2) + padding;

              spawnBulletImpact(rx, ry);
            }, i * 145);
          }

          setTimeout(() => {
            playValorantAceSound();
          }, shotsCount * 145 + 180);

          setTimeout(() => {
            const activeSec = document.querySelector('.section.active');
            const nextSec = document.getElementById('sec-memories');
            if (activeSec && nextSec) {
              activeSec.classList.remove('active');
              activeSec.classList.add('hidden');
              nextSec.classList.remove('hidden');
              nextSec.classList.add('active');
            }
            // Trigger card slide-in after section is visible
            setTimeout(() => {
              const cards = document.querySelectorAll('.memory-card');
              if (cards[0]) cards[0].classList.add('slide-in-left');
              if (cards[1]) cards[1].classList.add('slide-in-right');
            }, 80);
          }, shotsCount * 145 + 2000);

          setTimeout(() => {
            valOverlay.classList.remove('active');
            valOverlay.classList.add('hidden');

            const decals = valOverlay.querySelectorAll('.bullet-hole, .bullet-flash');
            decals.forEach(d => d.remove());

            if (bookEl) {
              bookEl.style.transform = '';
              bookEl.style.opacity = '';
            }
          }, shotsCount * 145 + 2600);
        }
      }, 500);
    });
  }

  // --- PHASE 3: GAME MEMORIES ---
  const btnToCat = document.getElementById('btn-to-cat');
  if (btnToCat) {
    btnToCat.addEventListener('click', () => {
      playDoneSound();

      const catWrapper = document.querySelector('.cat-wrapper');
      const letter = document.getElementById('mouth-letter');
      const catBody = document.getElementById('cat-body-group');

      if (catWrapper && letter && catBody) {
        // Gato starts visible and closer (scale 0.72), envelope starts flying offscreen
        catWrapper.setAttribute('class', 'cat-wrapper cat-far');
        letter.setAttribute('class', 'hover-envelope flying');
        catBody.classList.add('visible');

        goToSection('sec-cat');

        // 1. Envelope flight starts
        setTimeout(() => {
          letter.setAttribute('class', 'hover-envelope caught');
        }, 400);

        // 2. Gato catches envelope, plays tick, and starts walking zoom animation
        setTimeout(() => {
          playPageFlipSound();
          catWrapper.setAttribute('class', 'cat-wrapper cat-close cat-walking');
        }, 1400);

        // 3. Gato arrives, stops walking wobble, and wiggles envelope
        setTimeout(() => {
          catWrapper.setAttribute('class', 'cat-wrapper cat-close');
          letter.classList.add('idle-float');
        }, 2600);
      } else {
        goToSection('sec-cat');
      }
    });
  }

  // --- PHASE 3.5: CUTE INTERACTIVE CAT ---
  const catInteractive = document.getElementById('cat-interactive');
  if (catInteractive) {
    catInteractive.addEventListener('click', () => {
      const letter = document.getElementById('mouth-letter');
      if (letter) {
        letter.classList.remove('idle-float');
      }

      playDoneSound();
      catInteractive.classList.add('cat-jump-reaction');

      if (letter) {
        letter.style.transform = 'scale(2.8) rotate(720deg) translate(-20px, -45px)';
        letter.style.opacity = '0';
      }

      setTimeout(() => {
        goToSection('sec-ending');

        setTimeout(() => {
          catInteractive.classList.remove('cat-jump-reaction');
          if (letter) {
            letter.style.transform = '';
            letter.style.opacity = '';
          }
        }, 700);
      }, 650);
    });
  }

  // --- PHASE 4: FINAL SURPRISE CONFETTI ---
  const btnConfetti = document.getElementById('btn-confetti');
  if (btnConfetti) {
    btnConfetti.addEventListener('click', () => {
      playTone(523.25, 0.15);
      playTone(659.25, 0.15);
      triggerConfettiBurst(100);
    });
  }

  // --- MUSIC CONTROL ---
  const musicToggle = document.getElementById('music-toggle');
  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      toggleMusic();
    });
  }

  // --- CURSOR TRAIL & CLICK BURST ---
  initCursorTrail();

  // Single item on plain click (no drag)
  document.addEventListener('click', (e) => {
    spawnOneBurst(e.clientX, e.clientY);
  });

  // Continuous spawn while holding the button down and dragging
  let isDragging = false;
  let dragThrottle = 0;
  document.addEventListener('mousedown', () => { isDragging = true; });
  document.addEventListener('mouseup', () => { isDragging = false; });
  document.addEventListener('mousemove', (e) => {
    if (!isDragging) return;
    const now = Date.now();
    if (now - dragThrottle < 80) return; // spawn every ~80ms while dragging
    dragThrottle = now;
    spawnOneBurst(e.clientX, e.clientY);
  });
});

// ============================================================
// CURSOR TRAIL SYSTEM
// ============================================================
let trailCanvas = null;
let trailCtx = null;
const trailParticles = [];

function initCursorTrail() {
  trailCanvas = document.createElement('canvas');
  trailCanvas.className = 'cursor-trail-canvas';
  document.body.appendChild(trailCanvas);
  trailCtx = trailCanvas.getContext('2d');
  resizeTrailCanvas();
  window.addEventListener('resize', resizeTrailCanvas);
  document.addEventListener('mousemove', onMouseMoveTrail);
  animateTrail();
}

function resizeTrailCanvas() {
  if (trailCanvas) {
    trailCanvas.width = window.innerWidth;
    trailCanvas.height = window.innerHeight;
  }
}

const TRAIL_COLORS = ['#FFB7B2', '#FF8EA1', '#FFC6FF', '#FFD6A5', '#CAFFBF', '#9BF6FF', '#FFD166', '#FF3F6C'];

function onMouseMoveTrail(e) {
  // Spawn 2-3 particles per move event for a dense trail
  const count = Math.floor(Math.random() * 2) + 2;
  for (let i = 0; i < count; i++) {
    trailParticles.push({
      x: e.clientX + (Math.random() * 12 - 6),
      y: e.clientY + (Math.random() * 12 - 6),
      r: Math.random() * 5 + 3,
      color: TRAIL_COLORS[Math.floor(Math.random() * TRAIL_COLORS.length)],
      vx: (Math.random() - 0.5) * 1.5,
      vy: Math.random() * -1.5 - 0.5,
      life: 1.0,
      decay: Math.random() * 0.04 + 0.03
    });
  }
}

function animateTrail() {
  if (!trailCtx || !trailCanvas) return;
  trailCtx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

  for (let i = trailParticles.length - 1; i >= 0; i--) {
    const p = trailParticles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.06; // gentle gravity
    p.life -= p.decay;

    if (p.life <= 0) {
      trailParticles.splice(i, 1);
      continue;
    }

    trailCtx.save();
    trailCtx.globalAlpha = p.life;
    trailCtx.fillStyle = p.color;
    trailCtx.beginPath();
    trailCtx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
    trailCtx.fill();
    trailCtx.restore();
  }

  requestAnimationFrame(animateTrail);
}

// ============================================================
// CLICK BURST SYSTEM (pixel heart / hamburger / flower)
// ============================================================
const BURST_PIXEL_HEART_SVG = `<svg viewBox="0 0 9 8" xmlns="http://www.w3.org/2000/svg">
  <rect x="1" y="0" width="2" height="1" fill="#ff2244"/>
  <rect x="6" y="0" width="2" height="1" fill="#ff2244"/>
  <rect x="0" y="1" width="4" height="1" fill="#ff2244"/>
  <rect x="5" y="1" width="4" height="1" fill="#ff2244"/>
  <rect x="0" y="2" width="9" height="1" fill="#ff2244"/>
  <rect x="0" y="3" width="9" height="1" fill="#ff2244"/>
  <rect x="1" y="4" width="7" height="1" fill="#ff2244"/>
  <rect x="2" y="5" width="5" height="1" fill="#ff2244"/>
  <rect x="3" y="6" width="3" height="1" fill="#ff2244"/>
  <rect x="4" y="7" width="1" height="1" fill="#ff2244"/>
</svg>`;

const BURST_FLOWER_COLORS = ['#FFC6FF', '#FFADAD', '#CAFFBF', '#9BF6FF', '#FFD6A5'];

function getBurstFlowerSVG() {
  const c = BURST_FLOWER_COLORS[Math.floor(Math.random() * BURST_FLOWER_COLORS.length)];
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
    <circle cx="50" cy="50" r="12" fill="#FFE5A3"/>
    <path d="M50,20 C45,20 40,35 50,38 C60,35 55,20 50,20Z" fill="${c}"/>
    <path d="M50,80 C45,80 40,65 50,62 C60,65 55,80 50,80Z" fill="${c}"/>
    <path d="M20,50 C20,45 35,40 38,50 C35,60 20,55 20,50Z" fill="${c}"/>
    <path d="M80,50 C80,45 65,40 62,50 C65,60 80,55 80,50Z" fill="${c}"/>
  </svg>`;
}

const BURST_BURGER_SVG = `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <path d="M15,50 C15,25 85,25 85,50Z" fill="#E89B5F"/>
  <path d="M10,50 Q50,44 90,50 Q90,57 10,57Z" fill="#52B788"/>
  <rect x="12" y="55" width="76" height="5" rx="2" fill="#E63946"/>
  <rect x="14" y="66" width="72" height="12" rx="6" fill="#6B4B3E"/>
  <path d="M15,78 C15,88 85,88 85,78Z" fill="#D0854C"/>
</svg>`;

// Spawn exactly ONE random burst item at (x, y)
function spawnOneBurst(cx, cy) {
  const types = ['heart', 'flower', 'burger'];
  const type = types[Math.floor(Math.random() * types.length)];
  const el = document.createElement('div');
  el.className = 'click-burst';

  const rot = (Math.random() * 60 - 30);
  el.style.setProperty('--burst-rot', `${rot}deg`);
  el.style.left = `${cx - 20}px`;
  el.style.top = `${cy - 20}px`;

  if (type === 'heart') {
    el.innerHTML = BURST_PIXEL_HEART_SVG;
  } else if (type === 'flower') {
    el.innerHTML = getBurstFlowerSVG();
  } else {
    el.innerHTML = BURST_BURGER_SVG;
  }

  document.body.appendChild(el);
  setTimeout(() => el.remove(), 1300);
}

// Legacy alias kept for safety (no longer wired to click)
function spawnClickBurst(e) {
  spawnOneBurst(e.clientX, e.clientY);
}
