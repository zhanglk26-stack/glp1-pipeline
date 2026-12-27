// China GLP-1 Competitive Flame Atlas (Home Page)
import '../../css/style.css';
import '../../css/flame.css';
import { mountSiteShell } from '../shared/site-shell.js';
import { escapeHtml, sanitizeUrl } from '../shared/utils.js';

const state = {
  data: null,
  indication: 'all', // all | obesity | diabetes
  scope: 'all', // all | approved
  mobileColumn: 'all', // all | single_inject | dual_inject | next_gen | oral
  highlightedCol: null,
};

function initEmberCanvas() {
  const canvas = document.getElementById('emberCanvas');
  if (!canvas) return;
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let width = 0;
  let height = 0;
  let embers = [];
  let rafId = 0;

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function spawnEmber(randomY = false) {
    return {
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + 10 + Math.random() * 40,
      radius: 1 + Math.random() * 2.4,
      speedY: 0.25 + Math.random() * 0.72,
      driftX: (Math.random() - 0.5) * 0.36,
      alpha: 0.16 + Math.random() * 0.52,
      hue: 16 + Math.random() * 34, // lava red-orange to amber gold
      phase: Math.random() * Math.PI * 2,
    };
  }

  function setup() {
    resize();
    const count = width < 640 ? 22 : 42;
    embers = Array.from({ length: count }, () => spawnEmber(true));
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < embers.length; i += 1) {
      const e = embers[i];
      e.y -= e.speedY;
      e.x += e.driftX + Math.sin(e.phase + e.y * 0.012) * 0.2;
      if (e.y < -16 || e.x < -16 || e.x > width + 16) {
        embers[i] = spawnEmber(false);
        continue;
      }
      const fadeTop = Math.min(1, e.y / (height * 0.35));
      const a = e.alpha * fadeTop;
      const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.radius * 3.4);
      g.addColorStop(0, `hsla(${e.hue + 14}, 100%, 84%, ${a})`);
      g.addColorStop(0.4, `hsla(${e.hue}, 96%, 56%, ${a * 0.65})`);
      g.addColorStop(1, `hsla(${e.hue - 8}, 90%, 40%, 0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!reduced) {
      rafId = window.requestAnimationFrame(drawFrame);
    }
  }

  setup();
  drawFrame();

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      if (reduced) drawFrame();
    }, 150);
  });

  window.addEventListener('beforeunload', () => {
    if (rafId) window.cancelAnimationFrame(rafId);
  });
}

function renderKpis(data) {
  const container = document.getElementById('flameKpis');
  if (!container || !data?.kpis) return;

  const approvedCount = (data.products || []).filter((p) => p.market_status === 'approved').length;
  const totalCount = (data.products || []).length;

  container.innerHTML = data.kpis.map((kpi) => {
    let val = kpi.value;
    if (kpi.id === 'approved_china') val = `${approvedCount} 席`;
    if (kpi.id === 'tracked_players') val = `${totalCount} 席`;
    const widthPct = Math.max(24, Math.min(100, Number(kpi.heat) || 60));

    return `
<article class="flame-kpi-card">
  <div class="flame-kpi-line" style="width:${widthPct}%"></div>
  <div class="flame-kpi-top">
    <span class="flame-kpi-label">${escapeHtml(kpi.label)}</span>
    <span class="flame-kpi-badge">${escapeHtml(kpi.badge)}</span>
  </div>
  <div class="flame-kpi-value flame-tabular">${escapeHtml(val)}</div>
  <p class="flame-kpi-sub">${escapeHtml(kpi.sub)}</p>
</article>`;
  }).join('');
}

function renderEvolution(data) {
  const curveEl = document.getElementById('flameCurve');
  const gridEl = document.getElementById('flameWaveGrid');
  if (!data?.evolution_waves) return;

  if (curveEl) {
    curveEl.innerHTML = `
<svg class="flame-curve-svg" viewBox="0 0 1200 136" preserveAspectRatio="xMidYMid meet" role="img" aria-label="GLP-1 四大浪潮减重天花板与商业节奏演进曲线">
  <defs>
    <linearGradient id="flameStrokeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#dc2626"/>
      <stop offset="36%" stop-color="#f97316"/>
      <stop offset="68%" stop-color="#fef08a"/>
      <stop offset="100%" stop-color="#fb923c"/>
    </linearGradient>
    <linearGradient id="flameAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
      <stop offset="0%" stop-color="#f97316" stop-opacity="0.34"/>
      <stop offset="55%" stop-color="#dc2626" stop-opacity="0.14"/>
      <stop offset="100%" stop-color="#dc2626" stop-opacity="0"/>
    </linearGradient>
    <filter id="flameGlow" x="-10%" y="-40%" width="120%" height="180%">
      <feGaussianBlur stdDeviation="4" result="blur"/>
      <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <line x1="60" y1="108" x2="1140" y2="108" stroke="rgba(249,115,22,0.18)" stroke-dasharray="4 6"/>
  <line x1="60" y1="70" x2="1140" y2="70" stroke="rgba(249,115,22,0.14)" stroke-dasharray="4 6"/>
  <line x1="60" y1="32" x2="1140" y2="32" stroke="rgba(250,204,21,0.18)" stroke-dasharray="4 6"/>
  <text x="52" y="112" text-anchor="end" fill="#c69f7d" font-size="11">10%</text>
  <text x="52" y="74" text-anchor="end" fill="#c69f7d" font-size="11">20%</text>
  <text x="52" y="36" text-anchor="end" fill="#fde68a" font-size="11">30%</text>
  <path d="M160 88 C290 88, 340 60, 470 59 C600 58, 650 31, 780 31 C860 31, 900 80, 1040 82 L1040 120 L160 120 Z" fill="url(#flameAreaGrad)"/>
  <path d="M160 88 C290 88, 340 60, 470 59 C600 58, 650 31, 780 31" fill="none" stroke="url(#flameStrokeGrad)" stroke-width="4" stroke-linecap="round" filter="url(#flameGlow)"/>
  <path d="M780 31 C865 31, 915 82, 1040 82" fill="none" stroke="#fbbf24" stroke-width="2.5" stroke-dasharray="6 6" stroke-linecap="round" opacity="0.85"/>
  <g>
    <circle cx="160" cy="88" r="7" fill="#dc2626" stroke="#fef08a" stroke-width="2"/>
    <text x="160" y="74" text-anchor="middle" fill="#fed7aa" font-size="12" font-weight="700">~15% 单靶</text>
    <text x="160" y="126" text-anchor="middle" fill="#c69f7d" font-size="11">2009–2026 基盘</text>
  </g>
  <g>
    <circle cx="470" cy="59" r="8" fill="#f97316" stroke="#fef08a" stroke-width="2"/>
    <text x="470" y="44" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">22.5% 双靶</text>
    <text x="470" y="126" text-anchor="middle" fill="#c69f7d" font-size="11">2024–2027 主升浪</text>
  </g>
  <g>
    <circle cx="780" cy="31" r="9.5" fill="#facc15" stroke="#ffffff" stroke-width="2"/>
    <text x="780" y="17" text-anchor="middle" fill="#fef08a" font-size="13" font-weight="800">28.9% 三靶/复方巅峰</text>
    <text x="780" y="126" text-anchor="middle" fill="#fde68a" font-size="11">2026–2028+ 破限</text>
  </g>
  <g>
    <circle cx="1040" cy="82" r="7.5" fill="#fb923c" stroke="#fef08a" stroke-width="2"/>
    <text x="1040" y="68" text-anchor="middle" fill="#fde68a" font-size="12" font-weight="700">11–16.6% 口服</text>
    <text x="1040" y="126" text-anchor="middle" fill="#c69f7d" font-size="11">便利性破局新赛道</text>
  </g>
</svg>`;
  }

  if (gridEl) {
    gridEl.innerHTML = data.evolution_waves.map((wave) => `
<button type="button" class="flame-wave-card" data-jump-col="${escapeHtml(wave.id)}">
  <div class="flame-wave-top">
    <span class="flame-wave-badge">${escapeHtml(wave.wave)} · ${escapeHtml(wave.launch_window)}</span>
    <span>${escapeHtml(wave.subtitle)}</span>
  </div>
  <div class="flame-wave-name">
    <span>${escapeHtml(wave.title)}</span>
    <span class="flame-wave-ceiling flame-tabular">${escapeHtml(wave.ceiling_label)}</span>
  </div>
  <div class="flame-wave-bar-track">
    <div class="flame-wave-bar-fill" style="width:${Number(wave.share_bar) || 60}%;background:linear-gradient(90deg, ${escapeHtml(wave.color)}, #fef08a)"></div>
  </div>
  <p class="flame-wave-summary">${escapeHtml(wave.summary)}</p>
</button>`).join('');

    gridEl.querySelectorAll('[data-jump-col]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const colId = btn.getAttribute('data-jump-col');
        if (!colId) return;
        state.highlightedCol = colId;
        if (window.innerWidth < 1100) {
          state.mobileColumn = colId;
        }
        renderMobileTabs();
        renderMatrix();
        const targetCol = document.querySelector(`[data-col-id="${colId}"]`);
        if (targetCol) {
          targetCol.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
        window.setTimeout(() => {
          if (state.highlightedCol === colId) {
            state.highlightedCol = null;
            document.querySelector(`[data-col-id="${colId}"]`)?.classList.remove('is-highlighted');
          }
        }, 2000);
      });
    });
  }
}

function getFilteredProducts() {
  const all = state.data?.products || [];
  return all.filter((p) => {
    if (state.scope === 'approved' && p.market_status !== 'approved') return false;
    if (state.indication !== 'all' && !(p.indications || []).includes(state.indication)) return false;
    return true;
  });
}

function renderMobileTabs() {
  const host = document.getElementById('flameMobileTabs');
  if (!host || !state.data?.columns) return;

  const tabs = [
    { id: 'all', label: '全部' },
    ...state.data.columns.map((c) => ({ id: c.id, label: c.shortLabel || c.title })),
  ];

  host.innerHTML = tabs.map((t) => `
<button type="button" class="flame-mobile-tab ${state.mobileColumn === t.id ? 'is-active' : ''}" data-mobile-col="${escapeHtml(t.id)}">${escapeHtml(t.label)}</button>`).join('');

  host.querySelectorAll('[data-mobile-col]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.mobileColumn = btn.getAttribute('data-mobile-col') || 'all';
      renderMobileTabs();
      renderMatrix();
    });
  });
}

function getBadgeClass(badge) {
  if (badge === 'disclosure') return 'badge-disclosure';
  if (badge === 'launch') return 'badge-launch';
  if (badge === 'pipeline') return 'badge-pipeline';
  return 'badge-estimate';
}

function renderCard(p, rankNumber) {
  const heat = Math.max(12, Math.min(100, Number(p.heat_score) || 45));
  const heatRatio = (heat / 100).toFixed(2);
  const isPipeline = p.market_status === 'pipeline';
  const isHot = heat >= 80 && !isPipeline;
  const isCool = heat < 28 && !isPipeline;
  const isTop = rankNumber <= 2;
  const tagsHtml = (p.tags || []).slice(0, 2)
    .map((t) => `<span class="flame-tag">${escapeHtml(t)}</span>`)
    .join('');

  return `
<button type="button" class="flame-card ${isHot ? 'is-hot' : ''} ${isCool ? 'is-cool' : ''} ${isPipeline ? 'is-pipeline' : ''}" style="--heat-ratio:${heatRatio}" data-product-id="${escapeHtml(p.id)}" aria-label="查看 ${escapeHtml(p.name)} 详情">
  <div class="flame-card-row-top">
    <span class="flame-rank ${isTop ? 'is-top' : ''} flame-tabular">${isPipeline ? 'P' : '#'}${rankNumber}</span>
    <span class="flame-launch-date">${escapeHtml(p.launch_label)}</span>
  </div>
  <div class="flame-card-title-row">
    <h4 class="flame-card-name">${escapeHtml(p.name)}</h4>
    <span class="flame-data-badge ${getBadgeClass(p.data_badge)}">${escapeHtml(p.data_badge_label)}</span>
  </div>
  <p class="flame-card-brand">${escapeHtml(p.brand)} · ${escapeHtml(p.company)}</p>
  <div class="flame-card-metric-box">
    <span class="flame-metric-primary flame-tabular">${escapeHtml(p.metric_primary)}</span>
    <span class="flame-metric-unit">${escapeHtml(p.metric_unit)}</span>
  </div>
  <p class="flame-metric-secondary">${escapeHtml(p.metric_secondary)}</p>
  <div class="flame-energy-track" aria-hidden="true">
    <div class="flame-energy-fill" style="width:${heat}%"></div>
  </div>
  <div class="flame-card-foot">
    <div class="flame-tags">${tagsHtml}</div>
    <span class="flame-card-arrow" aria-hidden="true">详情 →</span>
  </div>
</button>`;
}

function renderMatrix() {
  const grid = document.getElementById('flameMatrixGrid');
  if (!grid || !state.data?.columns) return;

  const filtered = getFilteredProducts();

  grid.innerHTML = state.data.columns.map((col) => {
    const colProducts = filtered
      .filter((p) => p.column === col.id)
      .sort((a, b) => (a.rank_order || 99) - (b.rank_order || 99));

    const approved = colProducts.filter((p) => p.market_status === 'approved');
    const pipeline = colProducts.filter((p) => p.market_status === 'pipeline');
    const hiddenMobile = state.mobileColumn !== 'all' && state.mobileColumn !== col.id;
    const highlighted = state.highlightedCol === col.id;

    let bodyHtml = '';

    if (approved.length > 0) {
      bodyHtml += `<div class="flame-tier-divider">已上市 · 市场份额 / 销售额</div>`;
      bodyHtml += `<div class="flame-card-stack">${approved.map((p, idx) => renderCard(p, idx + 1)).join('')}</div>`;
    } else if (state.scope === 'approved') {
      bodyHtml += `
<div class="flame-tier-divider">已上市 · 市场份额 / 销售额</div>
<div class="flame-empty-card">
  该赛道中国大陆暂未有产品上市<br/>
  ${col.id === 'next_gen' ? '（CagriSema 已于 2026.12 美国获批，切换「全部梯队」查看冲刺阵列）' : '请切换筛选条件查看其他产品'}
</div>`;
    }

    if (pipeline.length > 0 && state.scope === 'all') {
      bodyHtml += `<div class="flame-tier-divider is-pipeline">冲刺上市 · 未来梯队</div>`;
      bodyHtml += `<div class="flame-card-stack">${pipeline.map((p, idx) => renderCard(p, idx + 1)).join('')}</div>`;
    }

    const insightHtml = col.insight_text ? `
<div class="flame-col-insight">
  <div class="flame-col-insight-box">
    <h4 class="flame-col-insight-title">◆ ${escapeHtml(col.insight_title || '赛道研判')}</h4>
    <p class="flame-col-insight-text">${escapeHtml(col.insight_text)}</p>
    ${col.insight_link ? `<a href="${escapeHtml(col.insight_link)}" class="flame-col-insight-link">${escapeHtml(col.insight_cta || '查看更多 →')}</a>` : ''}
  </div>
</div>` : '';

    return `
<section class="flame-column ${hiddenMobile ? 'is-hidden-mobile' : ''} ${highlighted ? 'is-highlighted' : ''}" data-col-id="${escapeHtml(col.id)}" style="--col-accent:${escapeHtml(col.accent)};--col-accent-soft:${escapeHtml(col.accentSoft)};--col-glow:${escapeHtml(col.glow)}">
  <div class="flame-col-head">
    <div class="flame-col-head-top">
      <h3 class="flame-col-title">${escapeHtml(col.title)}</h3>
      <span class="flame-col-count flame-tabular">${approved.length} 上市 / ${colProducts.length} 席</span>
    </div>
    <p class="flame-col-sub">${escapeHtml(col.subtitle)}</p>
    <span class="flame-col-trend">${escapeHtml(col.trendTag)}</span>
  </div>
  ${bodyHtml}
  ${insightHtml}
</section>`;
  }).join('');

  grid.querySelectorAll('[data-product-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-product-id');
      if (id) openDetailModal(id);
    });
  });

  const counterEl = document.getElementById('matrixFilterSummary');
  if (counterEl) {
    const approvedCount = filtered.filter((p) => p.market_status === 'approved').length;
    const pipelineCount = filtered.filter((p) => p.market_status === 'pipeline').length;
    counterEl.textContent = `当前展示 ${filtered.length} 席（已上市 ${approvedCount} · 冲刺梯队 ${pipelineCount}）`;
  }
}

function renderSources(data) {
  const host = document.getElementById('flameSourcesList');
  if (!host || !data?.sources_summary) return;

  host.innerHTML = data.sources_summary.map((s) => {
    const safeUrl = sanitizeUrl(s.url);
    return `
<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="flame-source-link">
  <span class="flame-source-name">${escapeHtml(s.name)} ↗</span>
  <span class="flame-source-scope">${escapeHtml(s.scope)}</span>
</a>`;
  }).join('');
}

function openDetailModal(productId) {
  const p = (state.data?.products || []).find((item) => item.id === productId);
  const backdrop = document.getElementById('flameModalBackdrop');
  const titleEl = document.getElementById('flameModalTitle');
  const subEl = document.getElementById('flameModalSub');
  const bodyEl = document.getElementById('flameModalBody');
  if (!p || !backdrop || !titleEl || !subEl || !bodyEl) return;

  titleEl.textContent = p.name;
  subEl.textContent = `${p.brand} · ${p.company} · ${p.targets}`;

  const timelineHtml = (p.timeline || []).map((t) => `<li>${escapeHtml(t)}</li>`).join('');
  const sourcesHtml = (p.sources || []).map((s) => {
    const safeUrl = sanitizeUrl(s.url);
    if (safeUrl === '#') return '';
    return `<a href="${safeUrl}" target="_blank" rel="noopener noreferrer" class="flame-source-link"><span class="flame-source-name">${escapeHtml(s.label)} ↗</span></a>`;
  }).join('');

  bodyEl.innerHTML = `
<div class="flame-modal-metric-panel">
  <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:6px">
    <span class="flame-modal-label" style="margin:0">${escapeHtml(p.launch_label)}</span>
    <span class="flame-data-badge ${getBadgeClass(p.data_badge)}">${escapeHtml(p.data_badge_label)}</span>
  </div>
  <div style="display:flex;align-items:baseline;gap:8px;flex-wrap:wrap">
    <span class="flame-metric-primary flame-tabular" style="font-size:28px">${escapeHtml(p.metric_primary)}</span>
    <span class="flame-metric-unit" style="font-size:13px">${escapeHtml(p.metric_unit)}</span>
  </div>
  <p class="flame-metric-secondary" style="margin-top:6px;font-size:13px">${escapeHtml(p.metric_secondary)}</p>
  <div class="flame-energy-track" style="margin-top:12px">
    <div class="flame-energy-fill" style="width:${Math.max(12, Math.min(100, Number(p.heat_score) || 45))}%"></div>
  </div>
</div>

<div>
  <div class="flame-modal-label">核心临床亮点</div>
  <p class="flame-modal-text">${escapeHtml(p.efficacy_highlight)}</p>
</div>

<div>
  <div class="flame-modal-label">市场份额与数据口径说明</div>
  <p class="flame-modal-text">${escapeHtml(p.share_note)}</p>
</div>

${timelineHtml ? `<div><div class="flame-modal-label">中/美关键里程碑</div><ul class="flame-timeline">${timelineHtml}</ul></div>` : ''}

${sourcesHtml ? `<div><div class="flame-modal-label">公开核验来源</div><div style="display:flex;flex-direction:column;gap:8px">${sourcesHtml}</div></div>` : ''}

<div class="flame-modal-actions">
  <a href="/pipeline" class="flame-btn-primary">前往全部 56 款管线库 →</a>
  <a href="/competitor-analysis" class="flame-btn-secondary">查看深度竞品对标</a>
</div>`;

  backdrop.classList.remove('is-hidden');
  document.body.style.overflow = 'hidden';
}

function closeDetailModal() {
  const backdrop = document.getElementById('flameModalBackdrop');
  if (!backdrop) return;
  backdrop.classList.add('is-hidden');
  document.body.style.overflow = '';
}

function bindFiltersAndModal() {
  document.querySelectorAll('[data-indication]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.indication = btn.getAttribute('data-indication') || 'all';
      document.querySelectorAll('[data-indication]').forEach((el) => {
        el.classList.toggle('is-active', el === btn);
      });
      renderMatrix();
    });
  });

  document.querySelectorAll('[data-scope]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.scope = btn.getAttribute('data-scope') || 'all';
      document.querySelectorAll('[data-scope]').forEach((el) => {
        el.classList.toggle('is-active', el === btn);
      });
      renderMatrix();
    });
  });

  document.getElementById('flameModalClose')?.addEventListener('click', closeDetailModal);
  document.getElementById('flameModalBackdrop')?.addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeDetailModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDetailModal();
  });
}

async function init() {
  mountSiteShell();
  initEmberCanvas();
  bindFiltersAndModal();

  try {
    const resp = await fetch('/data/china-market.json');
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    state.data = data;

    const updatedEl = document.getElementById('heroLastUpdated');
    if (updatedEl) updatedEl.textContent = data?.metadata?.last_updated || '2026-12-27';
    const footerUpdated = document.getElementById('lastUpdated');
    if (footerUpdated) footerUpdated.textContent = data?.metadata?.last_updated || '2026-12-27';

    renderKpis(data);
    renderEvolution(data);
    renderMobileTabs();
    renderMatrix();
    renderSources(data);
  } catch (err) {
    console.error('Failed to load china-market.json:', err);
    const grid = document.getElementById('flameMatrixGrid');
    if (grid) {
      grid.innerHTML = '<div class="flame-empty-card" style="grid-column:1/-1;padding:32px">市场数据加载失败，请刷新页面重试。</div>';
    }
  }
}

document.addEventListener('DOMContentLoaded', init);
