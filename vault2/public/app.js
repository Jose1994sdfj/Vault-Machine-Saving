// ─── PALETA ───────────────────────────────────────────────────────────────────
const P = {
  ink:    '#0021B2', ink2:  '#002BE7', slate: '#2E3F4D',
  steel:  '#1a3a5c', cyan:  '#00F0FF', green: '#00E676',
  greenBg:'#0A2E1A', blue:  '#71B8F2', muted: '#71B8F2',
  dim:    '#3a6a9a', text:  '#f0f8ff',
};

// ─── STATE ────────────────────────────────────────────────────────────────────
const STORE = 'vault_v3';
let allState = {};
let currentReto = null;
let filterMode  = 'all';
let charts      = {};

function loadAll()  { try { allState = JSON.parse(localStorage.getItem(STORE)) || {}; } catch { allState = {}; } }
function saveAll()  { localStorage.setItem(STORE, JSON.stringify(allState)); }
function getState(id) { return allState[id] || {}; }
function setDay(id, day, val) {
  if (!allState[id]) allState[id] = {};
  val ? allState[id][day] = true : delete allState[id][day];
  saveAll();
}

const fmt = n => '$' + Math.abs(n).toLocaleString('es-MX');

function getSummary(reto) {
  const st   = getState(reto.id);
  const done = reto.days.filter(d => st[d.d]);
  const saved = done.reduce((s, d) => s + d.total, 0);
  const pct   = saved / reto.goal * 100;
  return { done: done.length, saved, remaining: reto.goal - saved, pct };
}

// ─── SCREENS ──────────────────────────────────────────────────────────────────
function show(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
  document.getElementById(id).classList.remove('hidden');
  window.scrollTo(0, 0);
}

// ─── ONBOARDING ───────────────────────────────────────────────────────────────
function hasSeenOnboarding() { return localStorage.getItem('vault_onboarded') === '1'; }
function markOnboarded()     { localStorage.setItem('vault_onboarded', '1'); }

function renderOnboarding() {
  show('onboardingScreen');
  let step = 0;
  const steps = [
    {
      icon: '💰',
      title: 'Ahorra dinero de verdad,\nsin complicarte',
      body: 'Elige una meta y marca un día a la vez. Sin bancos, sin apps raras. Solo tú y tu dinero.',
      cta: 'Siguiente',
    },
    {
      icon: '📅',
      title: 'Un día a la vez,\ndurante 100 días',
      body: 'Cada día aparta una cantidad. La app te dice cuánto toca hoy. Solo tienes que marcarlo.',
      cta: 'Siguiente',
    },
    {
      icon: '🏆',
      title: 'Llega a tu meta\ny celebra',
      body: 'Al final de 100 días tienes tu dinero completo. Muchos lo logran — tú también puedes.',
      cta: 'Elegir mi reto',
    },
  ];

  function renderStep() {
    const s = steps[step];
    document.getElementById('obIcon').textContent  = s.icon;
    document.getElementById('obTitle').textContent = s.title;
    document.getElementById('obBody').textContent  = s.body;
    document.getElementById('obCta').textContent   = s.cta;
    document.querySelectorAll('.ob-dot').forEach((d, i) =>
      d.classList.toggle('active', i === step)
    );
  }

  document.getElementById('obCta').onclick = () => {
    if (step < steps.length - 1) { step++; renderStep(); }
    else { markOnboarded(); renderSelector(); show('selectorScreen'); }
  };
  document.getElementById('obSkip').onclick = () => {
    markOnboarded(); renderSelector(); show('selectorScreen');
  };

  renderStep();
}

// ─── SELECTOR ────────────────────────────────────────────────────────────────
function renderSelector() {
  const grid = document.getElementById('selGrid');
  grid.innerHTML = '';
  RETOS.forEach(reto => {
    const { done, saved, pct } = getSummary(reto);
    const started = done > 0;
    const card = document.createElement('div');
    card.className = 'sel-card';
    card.innerHTML = `
      <div class="sel-card-emoji">${reto.emoji}</div>
      <div class="sel-card-amount">${reto.label}</div>
      <div class="sel-card-desc">${reto.desc}</div>
      <div class="sel-card-progress">
        <div class="sel-bar-track">
          <div class="sel-bar-fill" style="width:${pct.toFixed(1)}%;background:${reto.color}"></div>
        </div>
        <div class="sel-bar-meta">
          <span>${done} días</span>
          <span style="color:${reto.color}">${pct.toFixed(1)}%</span>
        </div>
      </div>
      ${started ? `<div class="sel-card-badge">EN PROGRESO</div>` : ''}
    `;
    card.addEventListener('click', () => openReto(reto));
    grid.appendChild(card);
  });
}

// ─── OPEN RETO ───────────────────────────────────────────────────────────────
function openReto(reto) {
  currentReto = reto;
  filterMode  = 'all';
  document.documentElement.style.setProperty('--accent', reto.color);
  show('mainScreen');
  switchTab('home');
}

// ─── TABS ─────────────────────────────────────────────────────────────────────
function switchTab(tab) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === tab));
  document.querySelectorAll('.tab-pane').forEach(p => p.classList.toggle('active', p.id === 'tab-' + tab));
  if (tab === 'home')  renderHome();
  if (tab === 'grid')  renderGrid();
  if (tab === 'list')  renderList();
  if (tab === 'chart') renderCharts();
  if (tab === 'stats') renderStats();
}

document.querySelectorAll('.tab').forEach(btn =>
  btn.addEventListener('click', () => switchTab(btn.dataset.tab))
);

// ─── HOME TAB (pantalla principal del día) ────────────────────────────────────
function renderHome() {
  const { done, saved, remaining, pct } = getSummary(currentReto);
  const st      = getState(currentReto.id);
  const todayIdx = done; // próximo día pendiente = index done
  const today   = currentReto.days.find(d => !st[d.d]);
  const streak  = calcStreak();

  // Topbar
  document.getElementById('homeTitle').textContent = currentReto.name;
  document.getElementById('homeDay').textContent   = `${done}/100`;

  // Anillo SVG
  const r = 54, circ = 2 * Math.PI * r;
  const offset = circ - (pct / 100) * circ;
  document.getElementById('ringCircle').style.strokeDashoffset = offset.toFixed(1);
  document.getElementById('ringCircle').style.stroke = currentReto.color;
  document.getElementById('ringPct').textContent    = pct.toFixed(1) + '%';
  document.getElementById('ringSaved').textContent  = fmt(saved);
  document.getElementById('ringLabel').textContent  = `de ${fmt(currentReto.goal)}`;

  // Streak
  document.getElementById('streakVal').textContent  = streak;
  document.getElementById('streakDays').textContent = streak === 1 ? 'día seguido' : 'días seguidos';

  // Card del día
  if (today) {
    document.getElementById('todayCard').classList.remove('hidden');
    document.getElementById('todayDone').classList.add('hidden');
    document.getElementById('todayNum').textContent  = String(today.d).padStart(2, '0');
    document.getElementById('todayAmt').textContent  = fmt(today.total);
    document.getElementById('todayEq').textContent   = today.parts.map(fmt).join(' + ');
    document.getElementById('btnPay').onclick = () => {
      setDay(currentReto.id, today.d, true);
      checkMilestone(done + 1);
      renderHome();
    };
  } else {
    document.getElementById('todayCard').classList.add('hidden');
    document.getElementById('todayDone').classList.remove('hidden');
  }

  // Meta
  document.getElementById('heroGoal').textContent      = fmt(currentReto.goal);
  document.getElementById('heroRemaining').textContent = fmt(remaining);
  document.getElementById('heroDaysLeft').textContent  = `${100 - done} días restantes`;
}

function calcStreak() {
  const st   = getState(currentReto.id);
  const done = currentReto.days.filter(d => st[d.d]).map(d => d.d).sort((a,b)=>b-a);
  if (!done.length) return 0;
  let streak = 1, prev = done[0];
  for (let i = 1; i < done.length; i++) {
    if (prev - done[i] === 1) { streak++; prev = done[i]; }
    else break;
  }
  return streak;
}

// ─── MILESTONES ───────────────────────────────────────────────────────────────
const MILESTONES = {
  1:   { title: '¡Primer día!',      msg: 'El primer paso es el más difícil. Ya lo diste.',          icon: '⚡' },
  10:  { title: '10 días',           msg: 'Una semana y media de constancia. Vas bien.',              icon: '🔥' },
  25:  { title: '¡25% logrado!',     msg: 'Llegaste al primer cuarto. La mayoría se rinde antes.',   icon: '💪' },
  50:  { title: '¡Mitad del reto!',  msg: '50 días marcados. Estás en el punto de no retorno.',      icon: '🎯' },
  75:  { title: '¡75% completado!',  msg: 'Ya casi. El final se ve desde aquí.',                     icon: '🚀' },
  100: { title: '¡META ALCANZADA!',  msg: `Ahorraste ${fmt(currentReto ? currentReto.goal : 0)} en 100 días. Increíble.`, icon: '🏆' },
};

function checkMilestone(doneCount) {
  const m = MILESTONES[doneCount];
  if (!m) return;
  const { saved } = getSummary(currentReto);
  showCelebration(m, saved);
}

function showCelebration(m, saved) {
  document.getElementById('celIcon').textContent  = m.icon;
  document.getElementById('celTitle').textContent = m.title;
  document.getElementById('celMsg').textContent   = m.msg;
  document.getElementById('celSaved').textContent = fmt(saved);
  document.getElementById('celebrationScreen').classList.remove('hidden');

  document.getElementById('celShare').onclick  = () => shareProgress(saved);
  document.getElementById('celClose').onclick  = () => {
    document.getElementById('celebrationScreen').classList.add('hidden');
  };
}

// ─── COMPARTIR ────────────────────────────────────────────────────────────────
function shareProgress(saved) {
  const { done, pct } = getSummary(currentReto);
  const text = `💰 Llevo ${fmt(saved)} ahorrados en mi reto Vault de ${currentReto.label}\n` +
               `📅 Día ${done}/100 — ${pct.toFixed(1)}% completado\n` +
               `🚀 vault.app`;
  if (navigator.share) {
    navigator.share({ title: 'Mi progreso en Vault', text }).catch(() => {});
  } else {
    const wa = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(wa, '_blank');
  }
}

document.getElementById('btnShare').addEventListener('click', () => {
  const { saved } = getSummary(currentReto);
  shareProgress(saved);
});

// ─── GRID ─────────────────────────────────────────────────────────────────────
function renderGrid() {
  const grid = document.getElementById('daysGrid');
  grid.innerHTML = '';
  const st = getState(currentReto.id);

  document.getElementById('filterBtn').textContent =
    `MOSTRAR: ${filterMode === 'all' ? 'TODOS' : filterMode === 'pending' ? 'PENDIENTES' : 'PAGADOS'}`;

  let days = currentReto.days;
  if (filterMode === 'pending') days = days.filter(d => !st[d.d]);
  if (filterMode === 'done')    days = days.filter(d =>  st[d.d]);

  days.forEach(day => {
    const done = !!st[day.d];
    const cell = document.createElement('div');
    cell.className = 'day-cell' + (done ? ' done' : '');
    cell.innerHTML = `<span class="dc-num">${String(day.d).padStart(2,'0')}</span><span class="dc-amt">${fmt(day.total)}</span>`;
    cell.addEventListener('click', () => openModal(day.d));
    grid.appendChild(cell);
  });
}

document.getElementById('filterBtn').addEventListener('click', () => {
  filterMode = filterMode === 'all' ? 'pending' : filterMode === 'pending' ? 'done' : 'all';
  renderGrid();
});

// ─── LIST ─────────────────────────────────────────────────────────────────────
function renderList() {
  const container = document.getElementById('weekList');
  container.innerHTML = '';
  const st = getState(currentReto.id);
  for (let w = 0; w < 10; w++) {
    const weekDays = currentReto.days.slice(w * 10, w * 10 + 10);
    const wTotal = weekDays.reduce((s,d) => s + d.total, 0);
    const wDone  = weekDays.filter(d => st[d.d]).reduce((s,d) => s + d.total, 0);
    const block  = document.createElement('div');
    block.className = 'week-block';
    block.innerHTML = `
      <div class="week-hdr">
        <span class="week-hdr-label">SEMANA ${w+1} · DÍAS ${w*10+1}–${w*10+10}</span>
        <span class="week-hdr-total">${fmt(wDone)} / ${fmt(wTotal)}</span>
      </div>`;
    weekDays.forEach(day => {
      const done = !!st[day.d];
      const row  = document.createElement('div');
      row.className = 'list-row' + (done ? ' done' : '');
      row.innerHTML = `
        <span class="lr-num">${String(day.d).padStart(2,'0')}</span>
        <div class="lr-info">
          <div class="lr-amt">${fmt(day.total)}</div>
          <div class="lr-eq">${day.parts.map(fmt).join(' + ')}</div>
        </div>
        <div class="lr-check">${done ? '✓' : ''}</div>`;
      row.addEventListener('click', () => openModal(day.d));
      block.appendChild(row);
    });
    container.appendChild(block);
  }
}

// ─── CHARTS ──────────────────────────────────────────────────────────────────
function destroyCharts() {
  Object.values(charts).forEach(c => { try { c.destroy(); } catch{} });
  charts = {};
}

function renderCharts() {
  destroyCharts();
  const st    = getState(currentReto.id);
  const color = currentReto.color;
  const labels = currentReto.days.map(d => d.d % 10 === 0 ? `D${d.d}` : '');
  const font   = { family: "'Share Tech Mono', monospace", size: 10 };

  let cum = 0;
  const accumData = currentReto.days.map(d => { if (st[d.d]) cum += d.total; return cum; });
  const idealData = currentReto.days.map((_,i) => Math.round(currentReto.goal * (i+1) / 100));

  charts.accum = new Chart(document.getElementById('chartAccum'), {
    type: 'line',
    data: { labels, datasets: [
      { label:'Ahorrado', data:accumData, borderColor:P.green, backgroundColor:P.green+'18', fill:true, tension:0.3, pointRadius:0, borderWidth:2 },
      { label:'Meta ideal', data:idealData, borderColor:P.steel, borderDash:[4,4], fill:false, tension:0, pointRadius:0, borderWidth:1 }
    ]},
    options: { responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ labels:{ color:P.muted, font, boxWidth:12 }}},
      scales:{
        x:{ ticks:{ color:P.dim, font }, grid:{ color:P.steel }},
        y:{ ticks:{ color:P.dim, font, callback: v => '$'+(v/1000).toFixed(0)+'K' }, grid:{ color:P.steel }}
      }
    }
  });

  charts.daily = new Chart(document.getElementById('chartDaily'), {
    type: 'bar',
    data: { labels, datasets: [{
      label:'Monto del día', data:currentReto.days.map(d => d.total),
      backgroundColor:currentReto.days.map(d => st[d.d] ? P.green : P.steel), borderWidth:0
    }]},
    options: { responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ display:false }},
      scales:{
        x:{ ticks:{ color:P.dim, font }, grid:{ display:false }},
        y:{ ticks:{ color:P.dim, font, callback: v => fmt(v) }, grid:{ color:P.steel }}
      }
    }
  });

  const wTot  = Array.from({length:10},(_,w) => currentReto.days.slice(w*10,w*10+10).reduce((s,d)=>s+d.total,0));
  const wDone = Array.from({length:10},(_,w) => currentReto.days.slice(w*10,w*10+10).filter(d=>st[d.d]).reduce((s,d)=>s+d.total,0));
  charts.weekly = new Chart(document.getElementById('chartWeekly'), {
    type:'bar',
    data:{ labels:Array.from({length:10},(_,i)=>`S${i+1}`), datasets:[
      { label:'Pagado',    data:wDone,                       backgroundColor:P.cyan,  borderWidth:0 },
      { label:'Pendiente', data:wTot.map((t,i)=>t-wDone[i]), backgroundColor:P.steel, borderWidth:0 }
    ]},
    options:{ responsive:true, maintainAspectRatio:false,
      plugins:{ legend:{ labels:{ color:P.muted, font, boxWidth:12 }}},
      scales:{
        x:{ stacked:true, ticks:{ color:P.muted, font }, grid:{ display:false }},
        y:{ stacked:true, ticks:{ color:P.dim, font, callback: v=>'$'+(v/1000).toFixed(0)+'K' }, grid:{ color:P.steel }}
      }
    }
  });
}

// ─── STATS ────────────────────────────────────────────────────────────────────
function renderStats() {
  const st = getState(currentReto.id);
  const { done, saved, remaining, pct } = getSummary(currentReto);
  const avg    = done > 0 ? Math.round(saved / done) : 0;
  const maxDay = currentReto.days.reduce((mx,d) => d.total > mx.total ? d : mx, currentReto.days[0]);
  const minDay = currentReto.days.reduce((mn,d) => d.total < mn.total ? d : mn, currentReto.days[0]);

  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-brick"><div class="sb-label">COMPLETADO</div><div class="sb-val" style="color:var(--accent)">${pct.toFixed(1)}%</div></div>
    <div class="stat-brick"><div class="sb-label">DÍAS PAGADOS</div><div class="sb-val" style="color:${P.green}">${done}</div></div>
    <div class="stat-brick"><div class="sb-label">PROMEDIO/DÍA</div><div class="sb-val" style="color:${P.blue}">${fmt(avg)}</div></div>
    <div class="stat-brick"><div class="sb-label">DÍAS RESTANTES</div><div class="sb-val">${100 - done}</div></div>
    <div class="stat-brick"><div class="sb-label">DÍA MÁS ALTO</div><div class="sb-val">${fmt(maxDay.total)}</div></div>
    <div class="stat-brick"><div class="sb-label">DÍA MÁS BAJO</div><div class="sb-val">${fmt(minDay.total)}</div></div>
  `;

  const heatmap = document.getElementById('heatmap');
  heatmap.innerHTML = '';
  currentReto.days.forEach(day => {
    const cell = document.createElement('div');
    cell.className = 'hm-cell' + (st[day.d] ? ' done' : '');
    cell.title = `Día ${day.d}: ${fmt(day.total)}`;
    cell.addEventListener('click', () => openModal(day.d));
    heatmap.appendChild(cell);
  });

  const np = document.getElementById('nextPending');
  np.innerHTML = '';
  const pending = currentReto.days.filter(d => !st[d.d]).slice(0, 5);
  if (!pending.length) {
    np.innerHTML = `<div class="completed-msg">🏆 RETO COMPLETADO — META ALCANZADA</div>`;
  } else {
    pending.forEach(day => {
      const el = document.createElement('div');
      el.className = 'next-item';
      el.innerHTML = `<span class="ni-day">DÍA ${String(day.d).padStart(2,'0')}</span><span class="ni-amt">${fmt(day.total)}</span><span class="ni-arrow">→</span>`;
      el.addEventListener('click', () => openModal(day.d));
      np.appendChild(el);
    });
  }
}

// ─── MODAL ────────────────────────────────────────────────────────────────────
let modalDay = null;

function openModal(dayNum) {
  modalDay = dayNum;
  const day    = currentReto.days.find(d => d.d === dayNum);
  const isDone = !!getState(currentReto.id)[dayNum];

  document.getElementById('modalBadge').textContent = `DÍA ${String(dayNum).padStart(2,'0')}`;
  document.getElementById('modalTicker').textContent = isDone ? '■ PAGADO' : '○ PENDIENTE';
  document.getElementById('modalAmt').textContent    = day.total.toLocaleString('es-MX');
  document.getElementById('modalEq').textContent     = day.parts.map(fmt).join(' + ') + ' = ' + fmt(day.total);
  document.getElementById('modalPay').classList.toggle('hidden', isDone);
  document.getElementById('modalUndo').classList.toggle('hidden', !isDone);
  document.getElementById('modal').querySelector('.modal-panel').classList.toggle('is-done', isDone);
  document.getElementById('modal').classList.remove('hidden');
}

function closeModal() { document.getElementById('modal').classList.add('hidden'); modalDay = null; }

document.getElementById('modalClose').addEventListener('click', closeModal);
document.getElementById('modalBg').addEventListener('click', closeModal);
document.getElementById('modalPay').addEventListener('click', () => {
  if (!modalDay) return;
  const prevDone = getSummary(currentReto).done;
  setDay(currentReto.id, modalDay, true);
  closeModal();
  checkMilestone(prevDone + 1);
  switchTab('home');
});
document.getElementById('modalUndo').addEventListener('click', () => {
  if (!modalDay) return;
  setDay(currentReto.id, modalDay, false);
  closeModal();
  switchTab(document.querySelector('.tab.active').dataset.tab);
});

// ─── BACK ─────────────────────────────────────────────────────────────────────
document.getElementById('backBtn').addEventListener('click', () => {
  destroyCharts();
  currentReto = null;
  document.documentElement.style.setProperty('--accent', '#00F0FF');
  renderSelector();
  show('selectorScreen');
});

// ─── INIT ─────────────────────────────────────────────────────────────────────
loadAll();

window.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const splash = document.getElementById('splash');
    splash.classList.add('out');
    setTimeout(() => {
      splash.remove();
      if (!hasSeenOnboarding()) renderOnboarding();
      else { renderSelector(); show('selectorScreen'); }
    }, 400);
  }, 1500);
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}));
}
