// ── State ──
const state = {
  dates: new Set(),
  activities: new Set(),
};

// ── Screen navigation ──
function showScreen(id) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

// ── Confetti ──
const canvas = document.getElementById('confetti-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
let animating = false;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', resizeCanvas);

function launchConfetti(count = 120) {
  const colors = ['#38b2ac', '#4fd1c5', '#81e6d9', '#ffd700', '#ff6b9d', '#a7f3d0', '#ffffff'];
  for (let i = 0; i < count; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height * 0.4 - 20,
      w: Math.random() * 10 + 5,
      h: Math.random() * 6 + 3,
      color: colors[Math.floor(Math.random() * colors.length)],
      vx: (Math.random() - 0.5) * 6,
      vy: Math.random() * 4 + 2,
      rot: Math.random() * 360,
      vr: (Math.random() - 0.5) * 12,
      opacity: 1,
    });
  }
  if (!animating) {
    animating = true;
    animateConfetti();
  }
}

function animateConfetti() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  particles = particles.filter((p) => p.opacity > 0 && p.y < canvas.height + 20);

  for (const p of particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.12;
    p.rot += p.vr;
    p.opacity -= 0.004;

    ctx.save();
    ctx.globalAlpha = Math.max(0, p.opacity);
    ctx.translate(p.x, p.y);
    ctx.rotate((p.rot * Math.PI) / 180);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }

  if (particles.length > 0) {
    requestAnimationFrame(animateConfetti);
  } else {
    animating = false;
  }
}

// ── Running No button ──
const btnNo = document.getElementById('btn-no');
const inviteBtns = document.querySelector('.invite-btns');
let noInitialized = false;

function initRunningNo() {
  if (noInitialized) return;
  noInitialized = true;

  const containerRect = () => inviteBtns.getBoundingClientRect();

  function moveNo(e) {
    const rect = containerRect();
    const btnRect = btnNo.getBoundingClientRect();
    const maxX = rect.width - btnRect.width - 4;
    const maxY = rect.height - btnRect.height - 4;

    btnNo.style.left = `${Math.max(0, Math.random() * maxX)}px`;
    btnNo.style.top = `${Math.max(0, Math.random() * maxY)}px`;
  }

  btnNo.addEventListener('mouseenter', moveNo);
  btnNo.addEventListener('mouseover', moveNo);
  btnNo.addEventListener('click', (e) => {
    e.preventDefault();
    moveNo();
  });
  btnNo.addEventListener('touchstart', (e) => {
    e.preventDefault();
    moveNo();
  }, { passive: false });

  inviteBtns.addEventListener('mousemove', (e) => {
    const rect = containerRect();
    const btnRect = btnNo.getBoundingClientRect();
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    const btnX = parseFloat(btnNo.style.left || '0') + btnRect.width / 2;
    const btnY = parseFloat(btnNo.style.top || '0') + btnRect.height / 2;
    const dist = Math.hypot(relX - btnX, relY - btnY);
    if (dist < 90) moveNo();
  });

  moveNo();
}

// ── Multi-select helpers ──
function setupMultiSelect(containerId, stateKey, nextBtnId) {
  const container = document.getElementById(containerId);
  const nextBtn = document.getElementById(nextBtnId);

  container.querySelectorAll('.option-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const val = chip.dataset.value;
      if (state[stateKey].has(val)) {
        state[stateKey].delete(val);
        chip.classList.remove('selected');
      } else {
        state[stateKey].add(val);
        chip.classList.add('selected');
      }
      nextBtn.disabled = state[stateKey].size === 0;
    });
  });
}

// ── Event handlers ──
document.getElementById('btn-yes').addEventListener('click', () => {
  launchConfetti(150);
  showScreen('screen-celebrate-1');
});

document.getElementById('btn-to-dates').addEventListener('click', () => {
  showScreen('screen-dates');
});

document.getElementById('btn-dates-next').addEventListener('click', () => {
  const dates = [...state.dates].join(', ');
  document.getElementById('selected-dates-preview').textContent = `You picked: ${dates}`;
  launchConfetti(100);
  showScreen('screen-celebrate-2');
});

document.getElementById('btn-to-activities').addEventListener('click', () => {
  showScreen('screen-activities');
});

document.getElementById('btn-submit').addEventListener('click', async () => {
  const dates = [...state.dates];
  const activities = [...state.activities];

  try {
    await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dates, activities }),
    });
  } catch {
    /* offline is ok */
  }

  const summary = document.getElementById('final-summary');
  summary.innerHTML = `
    <h3>📅 Dates</h3>
    <p>${dates.join(', ')}</p>
    <h3>🎯 Activities</h3>
    <p>${activities.join(', ')}</p>
  `;

  launchConfetti(200);
  showScreen('screen-final');
});

// ── Init ──
setupMultiSelect('date-options', 'dates', 'btn-dates-next');
setupMultiSelect('activity-options', 'activities', 'btn-submit');

const inviteObserver = new MutationObserver(() => {
  if (document.getElementById('screen-invite').classList.contains('active')) {
    initRunningNo();
  }
});
inviteObserver.observe(document.getElementById('app'), {
  attributes: true,
  subtree: true,
  attributeFilter: ['class'],
});

initRunningNo();
