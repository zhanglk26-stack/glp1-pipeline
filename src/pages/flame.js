// China GLP-1 Market Homepage — Landscape & Share + 2024–2029E Timeline
import '../../css/style.css';
import '../../css/flame.css';
import { mountSiteShell } from '../shared/site-shell.js';
import { escapeHtml, sanitizeUrl } from '../shared/utils.js';

const CAMP_META = {
  novo: { label: '诺和诺德', color: '#e07a5f' },
  lilly: { label: '礼来', color: '#d4a359' },
  china: { label: '中国原研', color: '#7d9b8a' },
  other: { label: '其他跨国', color: '#7d9b8a' },
};

const NEUTRAL_COLOR = '#6f665d';

const LANES = [
  { id: 'novo', label: '诺和诺德', color: '#e07a5f' },
  { id: 'lilly', label: '礼来', color: '#d4a359' },
  { id: 'china', label: '中国原研', color: '#7d9b8a' },
  { id: 'other', label: '其他跨国', color: '#7d9b8a' },
];

const YEARS = [
  { year: 2024, label: '2024' },
  { year: 2025, label: '2025' },
  { year: 2026, label: '2026' },
  { year: 2027, label: '2027E' },
  { year: 2028, label: '2028E+' },
];

const FILTER_LABELS = {
  all: '全部重点',
  duopoly: '只看礼来 vs 诺和',
  oral: '口服线',
  nextgen: '新靶点 · 强数据',
};

const KIND_MAP = {
  approval: { done: '获批', expected: '预期获批' },
  launch: { done: '上市', expected: '预期上市' },
  nrdl: { done: '医保', expected: '预期医保' },
  data: { done: '数据', expected: '预期读出' },
  nda: { done: 'NDA / 申报', expected: '预期 NDA' },
  milestone: { done: '节点', expected: '预期节点' },
};

const BENCHMARK_SEMA = 15;
const BENCHMARK_TIRZ = 22.5;
const BENCHMARK_MAX = 30;

const state = {
  data: null,
  productMap: new Map(),
  view: 'share',
  filter: 'all',
  shareDim: 'product',
  shareScope: 'overall',
  shareHighlight: null, // { key, scope, dim, camp, ids, label }
  activeWave: null, // evolution wave id currently selected
  waveHighlight: null, // { ids: [...], waveId }
  watchOpen: null, // null = auto, boolean = user choice
  drawerOpen: false,
  lastFocus: null,
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, Number(value) || 0));
}

function yearIndex(year) {
  const y = Number(year) || 2024;
  if (y <= 2024) return 0;
  if (y === 2025) return 1;
  if (y === 2026) return 2;
  if (y === 2027) return 3;
  return 4;
}

function passesFilter(p) {
  if (!p) return false;
  if (state.filter === 'all') return true;
  if (state.filter === 'duopoly') return p.camp === 'novo' || p.camp === 'lilly';
  if (state.filter === 'oral') return p.route === 'oral';
  if (state.filter === 'nextgen') return p.tier === 'nextgen';
  return true;
}

function eventPassesFilter(event) {
  if (state.filter === 'all') return true;
  const p = state.productMap.get(event.productId);
  if (state.filter === 'duopoly') return event.lane === 'novo' || event.lane === 'lilly';
  if (state.filter === 'oral') return p?.route === 'oral';
  if (state.filter === 'nextgen') return p?.tier === 'nextgen';
  return true;
}

// Keep registered-mark tokens (e.g. 穆优达® / （穆优达®）) from breaking across lines.
const REG_MARK_TOKEN = /([（(]?[^\s（）()<>]*®[）)]?)/g;

function protectRegisteredMarks(escapedText) {
  return escapedText.replace(REG_MARK_TOKEN, '<span class="glp-nowrap">$1</span>');
}

function isCardHighlighted(p) {
  const h = state.shareHighlight || state.waveHighlight;
  if (!h) return false;
  if (Array.isArray(h.ids) && h.ids.includes(p.id)) return true;
  if (h.camp && p.camp === h.camp) return true;
  return false;
}

function isAnyHighlightActive() {
  return Boolean(state.shareHighlight || state.waveHighlight);
}

/* ─── Rising embers (hero top only, motion-safe) ─── */
function initEmbers() {
  const host = document.getElementById('glpEmbers');
  if (!host) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return; // static background only — no particles

  const count = window.innerWidth < 640 ? 10 : 18;
  const frag = document.createDocumentFragment();
  for (let i = 0; i < count; i += 1) {
    const ember = document.createElement('span');
    ember.className = 'glp-ember';
    ember.style.left = `${(Math.random() * 100).toFixed(2)}%`;
    const size = (2 + Math.random() * 2).toFixed(1);
    ember.style.width = `${size}px`;
    ember.style.height = `${size}px`;
    ember.style.animationDuration = `${(9 + Math.random() * 9).toFixed(1)}s`;
    ember.style.animationDelay = `${(-Math.random() * 16).toFixed(1)}s`;
    ember.style.setProperty('--ember-alpha', (0.10 + Math.random() * 0.10).toFixed(2));
    ember.style.setProperty('--ember-drift', `${((Math.random() - 0.35) * 44).toFixed(0)}px`);
    frag.appendChild(ember);
  }
  host.appendChild(frag);
}

/* ─── Four waves: ceiling-jump curve + cards ─── */
function curveY(pct) {
  // 10% → y150, 30% → y50 (5px per percentage point)
  return 150 - ((pct - 10) / 20) * 100;
}

function renderCurve(data) {
  const host = document.getElementById('glpCurve');
  const waves = data?.evolution_waves;
  if (!host || !Array.isArray(waves) || waves.length < 4) return;

  // Pixel-fluid layout: 1 user unit = 1 css px, so label sizes stay readable
  // at every viewport instead of shrinking with the SVG.
  const padX = parseFloat(getComputedStyle(host).paddingLeft) + parseFloat(getComputedStyle(host).paddingRight);
  const W = Math.max(Math.round(host.clientWidth - padX), 300);
  const wide = W >= 700;
  const leftPad = wide ? 70 : 16;
  const rightPad = 20;
  const usable = W - leftPad - rightPad;
  const cell = usable / 4;
  const xs = [0, 1, 2, 3].map((i) => Math.round(leftPad + cell * (i + 0.5)));
  const H = wide ? 232 : 218;
  const baseline = 170;
  const titleY = 188;
  const windowY = 204;

  const fs = wide
    ? { value: 15, wave: 11.5, title: 13, window: 11, note: 10.5, axis: 12 }
    : { value: 13, wave: 10.5, title: 11.5, window: 10, note: 10, axis: 11 };

  const ys = waves.map((w) => curveY(Number(w.ceiling_pct) || 10));
  const [y1, y2, y3, y4] = ys;

  const solidPath = `M${xs[0]} ${y1} C${xs[0] + (xs[1] - xs[0]) * 0.42} ${y1}, ${xs[1] - (xs[1] - xs[0]) * 0.42} ${y2}, ${xs[1]} ${y2}`
    + ` C${xs[1] + (xs[2] - xs[1]) * 0.42} ${y2}, ${xs[2] - (xs[2] - xs[1]) * 0.42} ${y3}, ${xs[2]} ${y3}`;
  const oralPath = `M${xs[2]} ${y3} C${xs[2] + (xs[3] - xs[2]) * 0.42} ${y3}, ${xs[3] - (xs[3] - xs[2]) * 0.42} ${y4}, ${xs[3]} ${y4}`;
  const areaPath = `${solidPath} L${xs[2]} ${baseline} L${xs[0]} ${baseline} Z`;

  const gridPcts = [10, 20, 30];
  const gridHtml = gridPcts.map((pct) => {
    const y = curveY(pct);
    const label = wide
      ? `<text x="${leftPad - 12}" y="${y + 4}" text-anchor="end" fill="#8f8378" font-size="${fs.axis}">${pct}%</text>`
      : '';
    return `<line x1="${wide ? leftPad - 4 : 8}" y1="${y}" x2="${W - 8}" y2="${y}" stroke="rgba(245,209,136,0.13)" stroke-dasharray="4 6"/>${label}`;
  }).join('\n  ');

  const nodesHtml = waves.map((w, i) => {
    const x = xs[i];
    const y = ys[i];
    const isOral = i === 3;
    const dotFill = w.color || '#f0821e';
    const valueY = y - 16;
    const waveY = valueY - (wide ? 17 : 15);
    const half = Math.min(cell / 2, 90);
    return `<g class="glp-curve-node" data-wave="${escapeHtml(w.id)}" role="button" tabindex="0"
      aria-label="${escapeHtml(`${w.wave} ${w.title}，${w.ceiling_label}，点击筛选下方对应赛道`)}">
    <rect class="glp-node-hit" x="${Math.max(0, x - half)}" y="6" width="${half * 2}" height="${H - 12}" rx="8"/>
    <circle cx="${x}" cy="${y}" r="13" fill="${dotFill}" opacity="0.16"/>
    <circle class="glp-node-dot" cx="${x}" cy="${y}" r="7" fill="${dotFill}" stroke="#0e0b09" stroke-width="2"/>
    <text x="${x}" y="${valueY}" text-anchor="middle" fill="#f5d188" font-size="${fs.value}" font-weight="700">${escapeHtml(w.node_label)}</text>
    <text x="${x}" y="${waveY}" text-anchor="middle" fill="#b5a89b" font-size="${fs.wave}">${escapeHtml(w.wave)}</text>
    <text x="${x}" y="${titleY}" text-anchor="middle" fill="#f5f0ea" font-size="${fs.title}" font-weight="600">${escapeHtml(w.title)}</text>
    <text x="${x}" y="${windowY}" text-anchor="middle" fill="#8f8378" font-size="${fs.window}">${escapeHtml(w.launch_window)}</text>
    ${isOral && wide ? `<text x="${x}" y="${windowY + 15}" text-anchor="middle" fill="#8f8378" font-size="${fs.note}">虚线 = 便利性重构维度</text>` : ''}
  </g>`;
  }).join('\n  ');

  // Fade the area fill out just past the peak so there is no hard vertical edge.
  const fadeEnd = Math.min((xs[2] + 4) / W, 1);
  const fadeStart = Math.max((xs[2] - 90) / W, 0);
  const areaMask = `
    <linearGradient id="glpAreaFadeG" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${W}" y2="0">
      <stop offset="0" stop-color="#ffffff"/>
      <stop offset="${fadeStart.toFixed(4)}" stop-color="#ffffff"/>
      <stop offset="${fadeEnd.toFixed(4)}" stop-color="#000000"/>
    </linearGradient>
    <mask id="glpAreaMask">
      <rect x="0" y="0" width="${W}" height="${H}" fill="url(#glpAreaFadeG)"/>
    </mask>`;

  host.innerHTML = `
<svg class="glp-curve-svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid meet" role="img"
  aria-label="GLP-1 四大浪潮减重天花板演进曲线：单靶点 ~15%、双靶点 22.5%、三靶点复方 28.9%、口服 11–16.6%">
  <defs>
    <linearGradient id="glpCurveStroke" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#e0603c"/>
      <stop offset="42%" stop-color="#f0862e"/>
      <stop offset="74%" stop-color="#f2b44f"/>
      <stop offset="100%" stop-color="#f5d188"/>
    </linearGradient>
    <linearGradient id="glpCurveArea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f0862e" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#f0862e" stop-opacity="0"/>
    </linearGradient>
    <filter id="glpCurveGlow" x="-8%" y="-40%" width="116%" height="180%">
      <feGaussianBlur stdDeviation="3.4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    ${areaMask}
  </defs>
  ${gridHtml}
  <path d="${areaPath}" fill="url(#glpCurveArea)" mask="url(#glpAreaMask)"/>
  <path d="${solidPath}" fill="none" stroke="url(#glpCurveStroke)" stroke-width="3.5"
    stroke-linecap="round" filter="url(#glpCurveGlow)"/>
  <path d="${oralPath}" fill="none" stroke="#f2b44f" stroke-width="2.6" stroke-dasharray="7 7"
    stroke-linecap="round" opacity="0.9"/>
  <line x1="${wide ? leftPad - 4 : 8}" y1="${baseline}" x2="${W - 8}" y2="${baseline}" stroke="rgba(255,255,255,0.10)"/>
  ${nodesHtml}
</svg>`;

  host.querySelectorAll('.glp-curve-node').forEach((node) => {
    const waveId = node.getAttribute('data-wave');
    node.addEventListener('click', () => activateWave(waveId));
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateWave(waveId);
      }
    });
  });

  syncWaveUi();
}

function renderWaveCards(data) {
  const grid = document.getElementById('glpWaveGrid');
  const waves = data?.evolution_waves;
  if (!grid || !Array.isArray(waves)) return;

  grid.innerHTML = waves.map((w) => `
<button type="button" class="glp-wave-card" data-wave="${escapeHtml(w.id)}" aria-pressed="false" style="--wave-color:${escapeHtml(w.color || '#f0862e')}">
  <span class="glp-wave-top">
    <span class="glp-wave-badge">${escapeHtml(w.wave)}</span>
    <span class="glp-wave-window">${escapeHtml(w.launch_window)}</span>
  </span>
  <span class="glp-wave-name">
    <span class="glp-wave-title">${escapeHtml(w.title)}</span>
    <span class="glp-wave-ceiling">${escapeHtml(w.ceiling_label)}</span>
  </span>
  <span class="glp-wave-sub">${escapeHtml(w.subtitle)}</span>
  <span class="glp-wave-summary">${escapeHtml(w.summary)}</span>
  <span class="glp-wave-cta">${w.filter ? `点击筛选「${FILTER_LABELS[w.filter] || ''}」` : '点击高亮对应赛道'} →</span>
</button>`).join('');

  grid.querySelectorAll('.glp-wave-card').forEach((card) => {
    card.addEventListener('click', () => activateWave(card.getAttribute('data-wave')));
  });
}

function syncWaveUi() {
  const waves = state.data?.evolution_waves || [];
  const active = state.activeWave;
  const activeWave = waves.find((w) => w.id === active) || null;

  document.querySelectorAll('.glp-wave-card').forEach((card) => {
    const on = card.getAttribute('data-wave') === active;
    card.classList.toggle('is-active', on);
    card.setAttribute('aria-pressed', String(on));
    const cta = card.querySelector('.glp-wave-cta');
    if (cta) {
      const w = waves.find((item) => item.id === card.getAttribute('data-wave'));
      if (on) cta.textContent = '再次点击恢复「全部重点」 ↓';
      else if (w) cta.textContent = `${w.filter ? `点击筛选「${FILTER_LABELS[w.filter] || ''}」` : '点击高亮对应赛道'} →`;
    }
  });
  document.querySelectorAll('.glp-curve-node').forEach((node) => {
    node.classList.toggle('is-active', node.getAttribute('data-wave') === active);
  });

  const status = document.getElementById('glpWaveStatus');
  if (status) {
    if (activeWave) {
      const what = activeWave.filter
        ? `已筛选「${FILTER_LABELS[activeWave.filter]}」`
        : '已高亮下方对应卡片';
      status.textContent = `${activeWave.wave} · ${activeWave.title} — ${what}`;
      status.classList.add('is-active');
    } else {
      status.textContent = `当前：${FILTER_LABELS[state.filter]}`;
      status.classList.remove('is-active');
    }
  }
}

function clearWave() {
  state.activeWave = null;
  state.waveHighlight = null;
  setFilter('all');
}

function activateWave(waveId) {
  const waves = state.data?.evolution_waves || [];
  const wave = waves.find((w) => w.id === waveId);
  if (!wave) return;

  if (state.activeWave === waveId) {
    clearWave();
    return;
  }

  state.activeWave = waveId;
  state.shareHighlight = null;
  state.waveHighlight = null;
  state.watchOpen = null;

  // Waves link to the share/cards view — switch away from the timeline first
  if (state.view !== 'share') setView('share');

  if (wave.filter) {
    setFilter(wave.filter, { keepWave: true });
  } else {
    state.filter = 'all';
    document.querySelectorAll('[data-filter]').forEach((btn) => {
      const on = btn.getAttribute('data-filter') === 'all';
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    state.waveHighlight = { ids: Array.isArray(wave.highlight_ids) ? wave.highlight_ids : [], waveId };
    const matchesWatch = (state.data?.products || []).some(
      (p) => p.tier === 'watch' && isCardHighlighted(p),
    );
    if (matchesWatch) state.watchOpen = true;
    renderSharePanel();
    renderShareCards();
    updateFilterSummary();
  }

  syncWaveUi();

  const target = wave.scroll_target && document.getElementById(wave.scroll_target);
  if (target) {
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
  }
}

/* ─── KPIs ─── */
function renderKpis(data) {
  const container = document.getElementById('glpKpis');
  if (!container || !Array.isArray(data.kpis)) return;

  container.innerHTML = data.kpis.map((kpi) => `
<article class="glp-kpi-card">
  <div class="glp-kpi-top">
    <span class="glp-kpi-label">${escapeHtml(kpi.label)}</span>
    <span class="glp-kpi-badge">${escapeHtml(kpi.badge)}</span>
  </div>
  <div class="glp-kpi-value glp-tabular">${escapeHtml(kpi.value)}</div>
  <p class="glp-kpi-sub">${escapeHtml(kpi.sub)}</p>
</article>`).join('');
}

/* ─── Share panel ─── */
function getCurrentShare() {
  const scopes = state.data?.shareScenarios?.scopes || {};
  const scope = scopes[state.shareScope] || scopes.overall;
  if (!scope) return { scope: null, segments: [] };
  const segments = state.shareDim === 'camp' ? scope.by_camp : scope.by_product;
  return { scope, segments: segments || [] };
}

function syncShareControls() {
  document.querySelectorAll('[data-share-dim]').forEach((btn) => {
    const active = btn.getAttribute('data-share-dim') === state.shareDim;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  document.querySelectorAll('[data-share-scope]').forEach((btn) => {
    const active = btn.getAttribute('data-share-scope') === state.shareScope;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
}

function renderSharePanel() {
  const barEl = document.getElementById('glpShareBar');
  const legendEl = document.getElementById('glpShareLegend');
  const subtitleEl = document.getElementById('shareSubtitle');
  const noteEl = document.getElementById('glpShareNote');
  const disclaimerEl = document.getElementById('glpShareDisclaimer');
  if (!barEl || !legendEl || !state.data?.shareScenarios) return;

  syncShareControls();
  const { scope, segments } = getCurrentShare();
  if (!scope) return;

  if (subtitleEl) {
    subtitleEl.textContent = `${scope.subtitle} · ${state.shareDim === 'camp' ? '按阵营' : '按产品'}`;
  }

  const selectedSeg = state.shareHighlight
    ? segments.find((s) => s.id === state.shareHighlight.key)
    : null;

  barEl.innerHTML = segments.map((seg) => {
    const color = seg.camp ? CAMP_META[seg.camp].color : NEUTRAL_COLOR;
    const selected = selectedSeg && selectedSeg.id === seg.id;
    const dimmed = Boolean(state.shareHighlight) && !selected;
    const showLabel = seg.pct >= 6;
    const wideLabel = seg.pct >= 20;
    const label = `${seg.label} ${seg.range}`;
    return `<button type="button" class="glp-share-seg ${seg.camp ? '' : 'is-neutral'} ${selected ? 'is-selected' : ''} ${dimmed ? 'is-dimmed' : ''}" style="flex:${seg.pct} 1 0%;background:${color}" data-share-seg="${escapeHtml(seg.id)}" data-wide="${wideLabel}" aria-pressed="${selected}" aria-label="${escapeHtml(label)}" title="${escapeHtml(label)}">${showLabel ? escapeHtml(seg.label) : ''}</button>`;
  }).join('');

  legendEl.innerHTML = segments.map((seg) => {
    const color = seg.camp ? CAMP_META[seg.camp].color : NEUTRAL_COLOR;
    const selected = selectedSeg && selectedSeg.id === seg.id;
    return `<button type="button" class="glp-legend-btn ${selected ? 'is-selected' : ''}" data-share-seg="${escapeHtml(seg.id)}" aria-pressed="${selected}">
  <span class="glp-legend-swatch" style="background:${color}" aria-hidden="true"></span>
  <span>${escapeHtml(seg.label)}</span>
  <span class="glp-legend-range glp-tabular">${escapeHtml(seg.range)}</span>
</button>`;
  }).join('');

  if (noteEl) {
    noteEl.textContent = selectedSeg
      ? `${selectedSeg.note} 已高亮下方对应卡片，再次点击任意段可取消。`
      : scope.note;
  }
  if (disclaimerEl) {
    disclaimerEl.textContent = `${state.data.shareScenarios.disclaimer} 口径更新：${state.data.shareScenarios.updated}。`;
  }
}

function toggleShareHighlight(segId) {
  const { segments } = getCurrentShare();
  const seg = segments.find((s) => s.id === segId);
  if (!seg) return;
  state.activeWave = null;
  state.waveHighlight = null;
  const same = state.shareHighlight
    && state.shareHighlight.key === segId
    && state.shareHighlight.scope === state.shareScope
    && state.shareHighlight.dim === state.shareDim;
  if (same) {
    state.shareHighlight = null;
  } else {
    state.shareHighlight = {
      key: segId,
      scope: state.shareScope,
      dim: state.shareDim,
      camp: seg.camp || null,
      ids: seg.productIds || [],
      label: seg.label,
    };
    const matchesWatch = state.data.products.some(
      (p) => p.tier === 'watch' && isCardHighlighted(p),
    );
    if (matchesWatch) state.watchOpen = true;
  }
  renderSharePanel();
  renderShareCards();
  syncWaveUi();
}

/* ─── Cards ─── */
function getGroupProducts(group) {
  return (state.data?.products || [])
    .filter((p) => p.home_group === group && passesFilter(p))
    .sort((a, b) => (a.home_order || 99) - (b.home_order || 99));
}

function renderCardBar(p) {
  if (p.tier === 'hero' && p.scale_bar) {
    const pct = clamp(p.scale_bar.pct, 2, 100);
    return `<div class="glp-bar-wrap">
  <div class="glp-bar-track" aria-hidden="true"><span class="glp-bar-fill" style="width:${pct}%"></span></div>
  <div class="glp-bar-label">${escapeHtml(p.scale_bar.label)}</div>
</div>`;
  }
  if (p.tier !== 'nextgen') return '';

  if (typeof p.efficacy_pct === 'number') {
    const width = clamp((p.efficacy_pct / BENCHMARK_MAX) * 100, 2, 100);
    let vsText = '低于司美基准 ~15%';
    if (p.efficacy_pct > BENCHMARK_TIRZ) vsText = '超越替尔泊肽基准 ~22.5%';
    else if (p.efficacy_pct >= 21) vsText = '逼近替尔泊肽基准 ~22.5%';
    else if (p.efficacy_pct > BENCHMARK_SEMA) vsText = '超越司美基准 ~15%，仍低于替尔泊肽 ~22.5%';
    return `<div class="glp-bar-wrap">
  <div class="glp-bar-track" aria-hidden="true">
    <span class="glp-bar-fill" style="width:${width}%"></span>
    <span class="glp-bar-ref" style="left:50%"></span>
    <span class="glp-bar-ref" style="left:75%"></span>
  </div>
  <div class="glp-bar-label">${escapeHtml(vsText)}</div>
</div>`;
  }

  return `<div class="glp-bar-wrap">
  <div class="glp-bar-track is-pending" aria-hidden="true">
    <span class="glp-bar-ref" style="left:50%"></span>
    <span class="glp-bar-ref" style="left:75%"></span>
  </div>
  <div class="glp-bar-label">减重峰值待读出 · 虚线为司美 ~15% / 替尔泊肽 ~22.5% 基准</div>
</div>`;
}

function renderCard(p) {
  const camp = CAMP_META[p.camp] || CAMP_META.china;
  const highlighted = isCardHighlighted(p);
  const muted = isAnyHighlightActive() && !highlighted;
  const cardMetric = p.card_metric || {
    value: p.metric_primary || '',
    unit: p.metric_unit || '',
    note: p.metric_secondary || '',
  };

  return `<button type="button" class="glp-card ${highlighted ? 'is-highlighted' : ''} ${muted ? 'is-muted' : ''}" data-product-id="${escapeHtml(p.id)}" data-camp="${escapeHtml(p.camp)}" aria-label="查看 ${escapeHtml(p.name)} 详情">
  <span class="glp-card-top">
    <span class="glp-camp-dot" style="background:${camp.color}" aria-hidden="true"></span>
    <span class="glp-card-name">${escapeHtml(p.name)}</span>
    <span class="glp-card-status">${escapeHtml(p.status_label || '')}</span>
  </span>
  <span class="glp-card-company">${escapeHtml(p.company)}${p.brand ? ` · ${escapeHtml(p.brand)}` : ''}</span>
  <span class="glp-card-metric">
    <span class="glp-card-metric-value glp-tabular">${escapeHtml(cardMetric.value)}</span>
    <span class="glp-card-metric-unit">${escapeHtml(cardMetric.unit)}</span>
  </span>
  <span class="glp-card-note">${escapeHtml(cardMetric.note)}</span>
  ${renderCardBar(p)}
  <span class="glp-card-foot">
    <span class="glp-card-window">${escapeHtml(p.launch_label || '')}</span>
    <span class="glp-card-arrow" aria-hidden="true">详情 →</span>
  </span>
</button>`;
}

function fillGroup(gridId, group, emptyMessage = '') {
  const grid = document.getElementById(gridId);
  if (!grid) return { count: 0, grid: null };
  const items = getGroupProducts(group);
  const head = grid.previousElementSibling;
  grid.hidden = false;
  grid.innerHTML = items.map(renderCard).join('');
  if (items.length > 0) {
    if (head && head.classList.contains('glp-group-head')) head.hidden = false;
  } else {
    if (head && head.classList.contains('glp-group-head')) head.hidden = true;
    if (emptyMessage) {
      grid.innerHTML = `<div class="glp-empty">${escapeHtml(emptyMessage)}</div>`;
    } else {
      grid.hidden = true;
    }
  }
  return { count: items.length, grid };
}

function applyWatchVisibility(watchCount) {
  const toggle = document.getElementById('watchToggle');
  const panel = document.getElementById('watchPanel');
  const label = document.getElementById('watchToggleLabel');
  const icon = document.querySelector('.glp-watch-icon');
  const section = document.querySelector('.glp-watch');
  if (!toggle || !panel || !label) return;

  if (section) section.hidden = watchCount === 0;
  if (watchCount === 0) {
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    label.textContent = '展开二线原研与追赶观察（0 款）';
    if (icon) icon.textContent = '+';
    return;
  }

  const open = Boolean(state.watchOpen);
  panel.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  label.textContent = `${open ? '收起' : '展开'}二线原研与追赶观察（${watchCount} 款）`;
  if (icon) icon.textContent = open ? '−' : '+';
}

function renderShareCards() {
  if (!state.data) return;

  const heroMainCount = (state.data.products || [])
    .filter((p) => (p.tier === 'hero') && passesFilter(p)).length;
  const nextgenMainCount = (state.data.products || [])
    .filter((p) => (p.tier === 'nextgen') && passesFilter(p)).length;
  const watchCount = (state.data.products || [])
    .filter((p) => (p.tier === 'watch') && passesFilter(p)).length;

  // auto-open watch panel when filter leaves few main cards and watch matches exist
  if (state.watchOpen === null) {
    state.watchOpen = state.filter !== 'all' && watchCount > 0 && (heroMainCount + nextgenMainCount) < 3;
  }

  const injectEmpty = state.filter === 'all'
    ? ''
    : `「${FILTER_LABELS[state.filter]}」筛选下暂无注射三强匹配，切换筛选查看。`;
  const oralEmpty = state.filter === 'all'
    ? ''
    : `「${FILTER_LABELS[state.filter]}」筛选下暂无口服双雄匹配，切换筛选查看。`;
  const r1 = fillGroup('heroInjectGrid', 'inject_trio', injectEmpty);
  const r2 = fillGroup('heroOralGrid', 'oral_duo', oralEmpty);
  if (r1.count === 0 && r2.count === 0) {
    r1.grid.hidden = false;
    r2.grid.hidden = true;
    r1.grid.innerHTML = `<div class="glp-empty">「${escapeHtml(FILTER_LABELS[state.filter])}」筛选下无在售主角匹配，请查看下方「下一代破局者」或切换筛选。</div>`;
  }

  const g1 = fillGroup('nextgenGlobalGrid', 'nextgen_global');
  const g2 = fillGroup('nextgenChinaGrid', 'nextgen_china');
  if (g1.count === 0 && g2.count === 0) {
    g1.grid.hidden = false;
    g1.grid.innerHTML = state.filter === 'oral'
      ? '<div class="glp-empty">「口服线」筛选下下一代破局者暂无主展示品种；口服二线（HRS-7535 / HDM1002 / BGM0504 口服片）已在下方折叠区展开，另有 Orforglipron 与口服司美格鲁肽在售。</div>'
      : `<div class="glp-empty">「${escapeHtml(FILTER_LABELS[state.filter])}」筛选下暂无匹配的下一代破局者。</div>`;
  }

  const watchGrid = document.getElementById('watchPanel');
  if (watchGrid) {
    const watchItems = getGroupProducts('watch');
    watchGrid.innerHTML = watchItems.map(renderCard).join('');
  }
  applyWatchVisibility(watchCount);

  const heroesCount = document.getElementById('heroesCount');
  if (heroesCount) {
    const totalHero = (state.data.products || []).filter((p) => p.tier === 'hero').length;
    heroesCount.textContent = `当前显示 ${r1.count + r2.count} / ${totalHero} 款`;
  }
  const nextgenCount = document.getElementById('nextgenCount');
  if (nextgenCount) {
    const totalNextgen = (state.data.products || []).filter((p) => p.tier === 'nextgen').length;
    nextgenCount.textContent = `当前显示 ${g1.count + g2.count} / ${totalNextgen} 款`;
  }
  updateFilterSummary();
}

/* ─── Timeline ─── */
function renderTimeline() {
  const host = document.getElementById('glpTimeline');
  if (!host || !state.data?.timelineEvents) return;

  const events = state.data.timelineEvents
    .filter(eventPassesFilter)
    .slice()
    .sort((a, b) => String(a.dateLabel).localeCompare(String(b.dateLabel), 'zh-CN'));

  if (events.length === 0) {
    host.innerHTML = '<div class="glp-empty" style="border:0;padding:30px 16px">该筛选下暂无时间轴节点。</div>';
    updateFilterSummary();
    return;
  }

  const activeLanes = LANES
    .map((lane) => ({ ...lane, events: events.filter((e) => e.lane === lane.id) }))
    .filter((lane) => lane.events.length > 0);

  const headHtml = `<div class="glp-tl-row glp-tl-head">
  <div class="glp-tl-lane">公司泳道</div>
  ${YEARS.map((y) => `<div class="glp-tl-year">${escapeHtml(y.label)}</div>`).join('')}
</div>`;

  const rowsHtml = activeLanes.map((lane) => {
    const cells = YEARS.map((y, idx) => {
      const cellEvents = lane.events.filter((e) => yearIndex(e.year) === idx);
      if (cellEvents.length === 0) {
        return `<div class="glp-tl-cell" data-year="${y.label}"><span class="glp-tl-empty" aria-hidden="true">—</span></div>`;
      }
      const nodes = cellEvents.map((ev) => {
        const kind = (KIND_MAP[ev.type] || KIND_MAP.milestone)[ev.status === 'expected' ? 'expected' : 'done'];
        const label = `${ev.dateLabel} ${kind}：${ev.title}`;
        return `<button type="button" class="glp-tl-node" data-event-id="${escapeHtml(ev.id)}" data-product-id="${escapeHtml(ev.productId)}" data-status="${escapeHtml(ev.status)}" style="--camp-color:${lane.color}" aria-label="${escapeHtml(label)}">
  <span class="glp-tl-dot ${ev.status === 'expected' ? 'is-expected' : ''}" aria-hidden="true"></span>
  <span class="glp-tl-node-body">
    <span class="glp-tl-node-kicker">${escapeHtml(ev.dateLabel)} · ${escapeHtml(kind)}</span>
    <span class="glp-tl-node-title">${protectRegisteredMarks(escapeHtml(ev.title))}</span>
  </span>
</button>`;
      }).join('');
      return `<div class="glp-tl-cell" data-year="${y.label}">${nodes}</div>`;
    }).join('');

    return `<div class="glp-tl-row glp-tl-lane-row" data-lane="${escapeHtml(lane.id)}">
  <div class="glp-tl-lane"><span class="glp-tl-lane-dot" style="background:${lane.color}" aria-hidden="true"></span><span class="glp-tl-lane-label">${escapeHtml(lane.label)}</span><span class="glp-tl-count">${lane.events.length}</span></div>
  ${cells}
</div>`;
  }).join('');

  host.innerHTML = headHtml + rowsHtml;

  host.querySelectorAll('.glp-tl-node').forEach((node) => {
    const eventId = node.getAttribute('data-event-id');
    const ev = state.data.timelineEvents.find((e) => e.id === eventId);
    if (!ev) return;
    node.addEventListener('click', () => openDrawer(ev.productId));
    node.addEventListener('mouseenter', () => showTooltip(ev, node));
    node.addEventListener('mouseleave', hideTooltip);
    node.addEventListener('focusin', () => showTooltip(ev, node));
    node.addEventListener('focusout', hideTooltip);
  });

  updateFilterSummary();
}

/* ─── Tooltip ─── */
function showTooltip(ev, anchor) {
  const tip = document.getElementById('glpTooltip');
  if (!tip || state.drawerOpen) return;
  const expected = ev.status === 'expected';
  tip.innerHTML = `<span class="glp-tooltip-title">${escapeHtml(ev.dateLabel)} · ${protectRegisteredMarks(escapeHtml(ev.title))}${expected ? '（预期）' : ''}</span><span class="glp-tooltip-note">${escapeHtml(ev.note)}</span>`;
  tip.hidden = false;

  const rect = anchor.getBoundingClientRect();
  const tipRect = tip.getBoundingClientRect();
  let left = rect.left + rect.width / 2 - tipRect.width / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - tipRect.width - 8));
  let top = rect.top - tipRect.height - 8;
  if (top < 8) top = Math.min(window.innerHeight - tipRect.height - 8, rect.bottom + 8);
  tip.style.left = `${Math.round(left)}px`;
  tip.style.top = `${Math.round(Math.max(8, top))}px`;
}

function hideTooltip() {
  const tip = document.getElementById('glpTooltip');
  if (tip) tip.hidden = true;
}

/* ─── Filter summary ─── */
function updateFilterSummary() {
  const el = document.getElementById('glpFilterSummary');
  if (!el || !state.data) return;
  if (state.view === 'timeline') {
    const total = state.data.timelineEvents.length;
    const shown = state.data.timelineEvents.filter(eventPassesFilter).length;
    el.textContent = `时间轴显示 ${shown} / ${total} 个节点 · ${FILTER_LABELS[state.filter]}`;
  } else {
    const all = state.data.products || [];
    const mainTotal = all.filter((p) => p.tier === 'hero' || p.tier === 'nextgen').length;
    const mainShown = all.filter((p) => (p.tier === 'hero' || p.tier === 'nextgen') && passesFilter(p)).length;
    const watchShown = all.filter((p) => p.tier === 'watch' && passesFilter(p)).length;
    el.textContent = `主展示 ${mainShown} / ${mainTotal} 款 · 二线观察 ${watchShown} 款 · ${FILTER_LABELS[state.filter]}`;
  }
}

/* ─── Drawer ─── */
function renderDrawerBody(p) {
  const camp = CAMP_META[p.camp] || CAMP_META.china;
  const routeLabel = p.route === 'oral' ? '口服' : '注射';
  const hasPct = typeof p.efficacy_pct === 'number';
  const width = hasPct ? clamp((p.efficacy_pct / BENCHMARK_MAX) * 100, 2, 100) : 0;

  const benchHtml = `<section>
  <h3 class="glp-drawer-section-label">临床减重数据 vs 现有双王基准</h3>
  <div class="glp-bench">
    <div class="glp-bench-head">
      <span class="glp-bench-value glp-tabular">${hasPct ? `-${escapeHtml(String(p.efficacy_pct))}%` : '—'}</span>
      <span class="glp-bench-label">${escapeHtml(p.efficacy_metric_label || (hasPct ? '减重峰值' : '公开峰值待读出'))}</span>
    </div>
    <div class="glp-bench-track ${hasPct ? '' : 'is-pending'}" aria-hidden="true">
      ${hasPct ? `<span class="glp-bar-fill" style="width:${width}%;background:${camp.color}"></span>` : ''}
      <span class="glp-bar-ref" style="left:${(BENCHMARK_SEMA / BENCHMARK_MAX) * 100}%"></span>
      <span class="glp-bar-ref" style="left:${(BENCHMARK_TIRZ / BENCHMARK_MAX) * 100}%"></span>
    </div>
    <div class="glp-bench-scale"><span>0%</span><span>司美 ~15%</span><span>替尔泊肽 ~22.5%</span><span>30%</span></div>
    <p class="glp-bench-note">${escapeHtml(p.efficacy_highlight || '')} 基准：司美格鲁肽 STEP 68 周 ~15%，替尔泊肽 52 周 ~22.5%；不同试验周期与人群不可直接横向比较，仅供量级参考。</p>
  </div>
</section>`;

  const timelineHtml = (p.timeline || []).length
    ? `<section>
  <h3 class="glp-drawer-section-label">中 / 美关键里程碑</h3>
  <ul class="glp-drawer-timeline">${p.timeline.map((t) => `<li>${escapeHtml(t)}</li>`).join('')}</ul>
</section>`
    : '';

  const sourcesHtml = (p.sources || [])
    .map((s) => ({ label: s.label, url: sanitizeUrl(s.url) }))
    .filter((s) => s.url !== '#')
    .map((s) => `<a href="${s.url}" target="_blank" rel="noopener noreferrer" class="glp-drawer-source"><span>${escapeHtml(s.label)}</span><span class="glp-drawer-source-arrow" aria-hidden="true">↗</span></a>`)
    .join('');

  return `<div class="glp-drawer-facts">
  <div class="glp-drawer-fact"><span class="glp-drawer-fact-label">靶点</span><span class="glp-drawer-fact-value">${escapeHtml(p.targets || '—')}</span></div>
  <div class="glp-drawer-fact"><span class="glp-drawer-fact-label">阶段 / 状态</span><span class="glp-drawer-fact-value">${escapeHtml(p.status_label || '—')}</span></div>
  <div class="glp-drawer-fact"><span class="glp-drawer-fact-label">给药</span><span class="glp-drawer-fact-value">${escapeHtml(routeLabel)}</span></div>
</div>
${benchHtml}
${timelineHtml}
<section>
  <h3 class="glp-drawer-section-label">份额口径说明</h3>
  <p class="glp-drawer-text">${escapeHtml(p.share_note || '')}</p>
</section>
<section>
  <h3 class="glp-drawer-section-label">对当前三强格局的冲击点</h3>
  <p class="glp-drawer-text">${escapeHtml(p.impact_note || p.efficacy_highlight || '')}</p>
</section>
${sourcesHtml ? `<section><h3 class="glp-drawer-section-label">公开核验来源</h3><div class="glp-drawer-sources">${sourcesHtml}</div></section>` : ''}`;
}

function openDrawer(productId) {
  const p = state.productMap.get(productId);
  const drawer = document.getElementById('glpDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  const campEl = document.getElementById('drawerCamp');
  const titleEl = document.getElementById('drawerTitle');
  const subEl = document.getElementById('drawerSub');
  const bodyEl = document.getElementById('drawerBody');
  const actionsEl = document.getElementById('drawerActions');
  if (!p || !drawer || !backdrop || !campEl || !titleEl || !subEl || !bodyEl || !actionsEl) return;

  hideTooltip();
  state.lastFocus = document.activeElement;
  const camp = CAMP_META[p.camp] || CAMP_META.china;

  const campCompany = p.company && p.company !== camp.label
    ? `${camp.label} · ${p.company}`
    : camp.label;
  campEl.innerHTML = `<span class="glp-camp-dot" style="background:${camp.color}" aria-hidden="true"></span><span>${escapeHtml(campCompany)}</span>`;
  titleEl.textContent = p.name;
  subEl.textContent = [p.brand, p.targets].filter(Boolean).join(' · ');
  bodyEl.innerHTML = renderDrawerBody(p);
  bodyEl.scrollTop = 0;
  actionsEl.innerHTML = `<a href="/pipeline" class="glp-btn glp-btn-primary">前往 /pipeline 查看全量 56 款 →</a><a href="/competitor-analysis" class="glp-btn glp-btn-secondary">深度竞品对标</a>`;
  drawer.style.setProperty('--camp-color', camp.color);

  state.drawerOpen = true;
  backdrop.hidden = false;
  document.body.style.overflow = 'hidden';
  window.requestAnimationFrame(() => {
    if (!state.drawerOpen) return;
    backdrop.classList.add('is-open');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    drawer.focus({ preventScroll: true });
  });
}

function closeDrawer() {
  if (!state.drawerOpen) return;
  const drawer = document.getElementById('glpDrawer');
  const backdrop = document.getElementById('drawerBackdrop');
  state.drawerOpen = false;
  backdrop?.classList.remove('is-open');
  drawer?.classList.remove('is-open');
  drawer?.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
  window.setTimeout(() => {
    if (!state.drawerOpen && backdrop) backdrop.hidden = true;
  }, 220);
  if (state.lastFocus && typeof state.lastFocus.focus === 'function') {
    state.lastFocus.focus({ preventScroll: true });
  }
  state.lastFocus = null;
}

/* ─── Views / filters ─── */
function setView(view) {
  state.view = view === 'timeline' ? 'timeline' : 'share';
  document.querySelectorAll('[data-view]').forEach((tab) => {
    const active = tab.getAttribute('data-view') === state.view;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('[data-view-panel]').forEach((panel) => {
    panel.hidden = panel.getAttribute('data-view-panel') !== state.view;
  });
  hideTooltip();
  if (state.view === 'timeline') {
    renderTimeline();
  } else {
    renderSharePanel();
    renderShareCards();
  }
  updateFilterSummary();
}

function setFilter(filter, { keepWave = false } = {}) {
  state.filter = FILTER_LABELS[filter] ? filter : 'all';
  state.shareHighlight = null;
  state.watchOpen = null;
  if (!keepWave) {
    state.waveHighlight = null;
    state.activeWave = null;
  }
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    const active = btn.getAttribute('data-filter') === state.filter;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });
  if (state.view === 'timeline') {
    renderTimeline();
  } else {
    renderSharePanel();
    renderShareCards();
  }
  updateFilterSummary();
  syncWaveUi();
}

/* ─── Sources ─── */
function renderSources(data) {
  const host = document.getElementById('glpSourcesList');
  if (!host || !Array.isArray(data.sources_summary)) return;

  host.innerHTML = data.sources_summary.map((s) => {
    const safeUrl = sanitizeUrl(s.url);
    if (safeUrl === '#') {
      return `<div class="glp-source-link"><span class="glp-source-name">${escapeHtml(s.name)}</span><span class="glp-source-scope">${escapeHtml(s.scope)}</span></div>`;
    }
    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="glp-source-link">
  <span class="glp-source-name">${escapeHtml(s.name)} ↗</span>
  <span class="glp-source-scope">${escapeHtml(s.scope)}</span>
</a>`;
  }).join('');
}

/* ─── Event bindings ─── */
function bindEvents() {
  // View tabs
  document.querySelectorAll('[data-view]').forEach((tab) => {
    tab.addEventListener('click', () => setView(tab.getAttribute('data-view')));
  });

  // Filter chips
  document.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => setFilter(btn.getAttribute('data-filter')));
  });

  // Share dimension / scope
  document.querySelectorAll('[data-share-dim]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const dim = btn.getAttribute('data-share-dim') === 'camp' ? 'camp' : 'product';
      if (state.shareDim === dim) return;
      state.shareDim = dim;
      state.shareHighlight = null;
      state.waveHighlight = null;
      state.activeWave = null;
      renderSharePanel();
      renderShareCards();
      syncWaveUi();
    });
  });
  document.querySelectorAll('[data-share-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const scope = btn.getAttribute('data-share-scope');
      if (!state.data?.shareScenarios?.scopes?.[scope] || state.shareScope === scope) return;
      state.shareScope = scope;
      state.shareHighlight = null;
      state.waveHighlight = null;
      state.activeWave = null;
      renderSharePanel();
      renderShareCards();
      syncWaveUi();
    });
  });

  // Share bar & legend segment clicks (delegated)
  const handleShareClick = (e) => {
    const segBtn = e.target.closest('[data-share-seg]');
    if (!segBtn) return;
    toggleShareHighlight(segBtn.getAttribute('data-share-seg'));
  };
  document.getElementById('glpShareBar')?.addEventListener('click', handleShareClick);
  document.getElementById('glpShareLegend')?.addEventListener('click', handleShareClick);

  // Card clicks (delegated)
  document.addEventListener('click', (e) => {
    const card = e.target.closest('.glp-card[data-product-id]');
    if (!card) return;
    openDrawer(card.getAttribute('data-product-id'));
  });

  // Watch toggle
  document.getElementById('watchToggle')?.addEventListener('click', () => {
    const panel = document.getElementById('watchPanel');
    const isOpen = panel ? !panel.hidden : false;
    state.watchOpen = !isOpen;
    const watchCount = (state.data?.products || [])
      .filter((p) => p.tier === 'watch' && passesFilter(p)).length;
    applyWatchVisibility(watchCount);
  });

  // Drawer close
  document.getElementById('drawerClose')?.addEventListener('click', closeDrawer);
  document.getElementById('drawerBackdrop')?.addEventListener('click', closeDrawer);

  // Keyboard: Esc + drawer focus trap
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.drawerOpen) closeDrawer();
      else hideTooltip();
      return;
    }
    if (e.key === 'Tab' && state.drawerOpen) {
      const drawer = document.getElementById('glpDrawer');
      if (!drawer) return;
      const focusables = Array.from(drawer.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'));
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === drawer)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Hide tooltip on scroll
  window.addEventListener('scroll', hideTooltip, { passive: true });
  document.querySelector('.glp-timeline-scroll')?.addEventListener('scroll', hideTooltip, { passive: true });

  // Curve layout is pixel-fluid — re-render it when the container width changes
  let curveResizeTimer = 0;
  let lastCurveWidth = 0;
  window.addEventListener('resize', () => {
    const host = document.getElementById('glpCurve');
    if (!host) return;
    const w = Math.round(host.clientWidth);
    if (w === lastCurveWidth) return;
    lastCurveWidth = w;
    clearTimeout(curveResizeTimer);
    curveResizeTimer = window.setTimeout(() => {
      if (state.data) renderCurve(state.data);
    }, 160);
  }, { passive: true });
}

async function init() {
  mountSiteShell();
  bindEvents();
  initEmbers();

  try {
    const resp = await fetch('/data/china-market.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    state.data = data;
    state.productMap = new Map((data.products || []).map((p) => [p.id, p]));

    const updatedEl = document.getElementById('heroLastUpdated');
    if (updatedEl) updatedEl.textContent = data?.metadata?.last_updated || '2026-12-27';
    const footerUpdated = document.getElementById('lastUpdated');
    if (footerUpdated) footerUpdated.textContent = data?.metadata?.last_updated || '2026-12-27';

    renderKpis(data);
    renderCurve(data);
    renderWaveCards(data);
    syncWaveUi();
    renderSharePanel();
    renderShareCards();
    renderSources(data);
    setView('share');
  } catch (err) {
    console.error('Failed to load china-market.json:', err);
    const grid = document.getElementById('heroInjectGrid');
    if (grid) {
      grid.hidden = false;
      grid.innerHTML = '<div class="glp-empty">市场数据加载失败，请刷新页面重试。</div>';
    }
  }
}

document.addEventListener('DOMContentLoaded', init);
