// Shared site shell: navigation header + footer
import { escapeHtml } from './utils.js';

export const NAV_ITEMS = [
  { key: 'index', href: '/', label: '市场燃脂' },
  { key: 'pipeline', href: '/pipeline', label: '全部管线' },
  { key: 'competitor-analysis', href: '/competitor-analysis', label: '竞品分析' },
  { key: 'visualization', href: '/visualization', label: '气泡全景' },
  { key: 'predictor', href: '/predictor', label: '智能匹配' },
  { key: 'about', href: '/about', label: '关于' },
];

function getShellTheme(activePage, bodyTheme) {
  if (bodyTheme === 'flame' || activePage === 'index') return 'flame';
  if (bodyTheme === 'obsidian' || activePage === 'competitor-analysis') return 'obsidian';
  return 'light';
}

function renderNavLinks(activePage, theme, mobile = false) {
  return NAV_ITEMS.map(({ key, href, label }) => {
    const active = key === activePage;
    if (theme === 'flame') {
      if (mobile) {
        return `<a href="${href}" class="block px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${active ? 'text-[#f5f0ea] bg-white/5 border border-white/10' : 'text-[#b5a89b] hover:text-[#f5f0ea] hover:bg-white/5'}">${label}</a>`;
      }
      return `<a href="${href}" class="text-sm font-semibold whitespace-nowrap transition-colors relative py-1 ${active ? 'text-[#f5f0ea] flame-nav-active' : 'text-[#b5a89b] hover:text-[#f5f0ea]'}">${label}</a>`;
    }

    if (theme === 'obsidian') {
      if (mobile) {
        return `<a href="${href}" class="block px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${active ? 'text-cyan-300 bg-cyan-400/10' : 'text-slate-300 hover:bg-white/5'}">${label}</a>`;
      }
      return `<a href="${href}" class="text-sm font-semibold whitespace-nowrap transition-colors ${active ? 'text-cyan-300' : 'text-slate-300 hover:text-cyan-300'}">${label}</a>`;
    }

    if (mobile) {
      return `<a href="${href}" class="block px-3 py-2 rounded-lg ${active ? 'text-slate-900 font-semibold bg-slate-50' : 'text-slate-600 font-semibold hover:bg-slate-50'}">${label}</a>`;
    }
    return `<a href="${href}" class="${active ? 'text-slate-900' : 'text-slate-600'} hover:text-blue-600 font-semibold whitespace-nowrap text-sm transition-colors">${label}</a>`;
  }).join('');
}

function renderHeader(activePage, theme, tagline = '') {
  if (theme === 'flame') {
    return `
<nav class="flame-site-nav sticky top-0 z-50">
  <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex justify-between h-16 items-center gap-4">
      <div class="flex items-center gap-3 min-w-0">
        <a href="/" class="flex items-center gap-2.5 font-bold text-xl tracking-tight text-[#f5f0ea] hover:text-[#d4a359] transition-colors whitespace-nowrap">
          <span class="flame-brand-mark" aria-hidden="true"></span>
          <span>GLP-1 <span class="flame-brand-accent">China</span></span>
        </a>
        ${tagline ? `<span class="hidden xl:inline-block text-xs border-l border-white/10 pl-3 py-0.5 text-[#b5a89b] font-medium whitespace-nowrap">${escapeHtml(tagline)}</span>` : ''}
      </div>
      <div class="hidden md:flex items-center gap-6 lg:gap-7">${renderNavLinks(activePage, theme)}</div>
      <div class="md:hidden">
        <button id="mobileMenuBtn" class="p-2 text-[#b5a89b] hover:text-[#f5f0ea] hover:bg-white/5 rounded-lg transition-colors" type="button" aria-expanded="false" aria-controls="mobileMenu" aria-label="切换导航菜单">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</nav>
<div id="mobileMenu" class="hidden md:hidden flame-mobile-menu px-4 py-3 space-y-1">${renderNavLinks(activePage, theme, true)}</div>`;
  }

  if (theme === 'obsidian') {
    return `
<nav class="bg-[#05070a]/85 backdrop-blur-lg border-b border-white/10 sticky top-0 z-50">
  <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex justify-between h-16 items-center gap-4">
      <div class="flex items-center gap-4 min-w-0">
        <a href="/" class="font-bold text-xl tracking-tight text-white hover:text-cyan-300 transition-colors whitespace-nowrap">GLP-1 <span class="text-cyan-400">Pipeline</span></a>
      </div>
      <div class="hidden md:flex items-center gap-6 lg:gap-7">${renderNavLinks(activePage, theme)}</div>
      <div class="md:hidden">
        <button id="mobileMenuBtn" class="p-2 text-slate-300 hover:bg-white/10 rounded-lg transition-colors" type="button" aria-expanded="false" aria-controls="mobileMenu" aria-label="切换导航菜单">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</nav>
<div id="mobileMenu" class="hidden md:hidden bg-[#0a0d12] border-b border-white/10 px-4 py-3 space-y-1">${renderNavLinks(activePage, theme, true)}</div>`;
  }

  const taglineHtml = tagline
    ? `<span class="hidden xl:block text-xs border-l border-slate-200 pl-4 py-1 font-bold whitespace-nowrap" style="color: #1e293b !important;">${escapeHtml(tagline)}</span>`
    : '';

  return `
<nav class="bg-white/80 backdrop-blur-lg border-b border-slate-200/80 sticky top-0 z-50">
  <div class="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8">
    <div class="flex justify-between h-16 items-center gap-4">
      <div class="flex items-center gap-4 min-w-0">
        <a href="/" class="font-bold text-xl tracking-tight text-slate-900 hover:text-blue-600 transition-colors whitespace-nowrap">GLP-1 <span class="text-blue-600">Pipeline</span></a>
        ${taglineHtml}
      </div>
      <div class="hidden md:flex items-center gap-6 lg:gap-7">${renderNavLinks(activePage, theme)}</div>
      <div class="md:hidden">
        <button id="mobileMenuBtn" class="p-2 text-slate-600" type="button" aria-expanded="false" aria-controls="mobileMenu" aria-label="切换导航菜单">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16m-7 6h7"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</nav>
<div id="mobileMenu" class="hidden md:hidden bg-white border-b border-slate-200 px-4 py-3 space-y-1">${renderNavLinks(activePage, theme, true)}</div>`;
}

function renderFooter(type = 'simple', theme = 'light') {
  if (theme === 'flame') {
    return `
<footer class="flame-site-footer mt-16 py-10">
  <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 text-center">
    <p class="text-[#b5a89b] text-xs">&copy; 2026 GLP-1 Pipeline Tracker · 数据截至 <span id="lastUpdated">2026-12-27</span></p>
    <p class="text-[#8f8378] text-xs mt-2">信息源自财报、监管公告、临床试验登记及券商公开测算，仅供研究参考，不构成医疗或投资建议。</p>
  </div>
</footer>`;
  }

  if (theme === 'obsidian') {
    return `
<footer class="bg-[#05070a] border-t border-white/10 mt-12 py-8">
  <div class="max-w-[1400px] mx-auto px-4 text-center">
    <p class="text-slate-400 text-xs">&copy; 2026 GLP-1 Pipeline Tracker. All rights reserved.</p>
  </div>
</footer>`;
  }

  if (type === 'data') {
    return `
<footer class="bg-white border-t border-slate-200 mt-12 py-8">
  <div class="max-w-[1400px] mx-auto px-4 text-center">
    <p class="text-slate-400 text-xs">&copy; 2026 GLP-1 Pipeline Tracker. 数据最后更新: <span id="lastUpdated">--</span></p>
    <p class="text-slate-300 text-[10px] mt-2">数据来源于公开披露信息，仅供学术交流与参考，不作为医疗或投资依据。</p>
  </div>
</footer>`;
  }

  return `
<footer class="bg-white border-t border-slate-200 mt-12 py-8">
  <div class="max-w-[1400px] mx-auto px-4 text-center">
    <p class="text-slate-400 text-xs">&copy; 2026 GLP-1 Pipeline Tracker. All rights reserved.</p>
  </div>
</footer>`;
}

function bindMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const menu = document.getElementById('mobileMenu');
  if (!btn || !menu) return;
  btn.addEventListener('click', () => {
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    menu.classList.toggle('hidden');
  });
}

export function mountSiteShell() {
  const body = document.body;
  const activePage = body?.dataset?.page || 'index';
  const footerType = body?.dataset?.footer || 'simple';
  const tagline = body?.dataset?.tagline || '';
  const theme = getShellTheme(activePage, body?.dataset?.theme || '');

  const headerHost = document.getElementById('siteHeader');
  const footerHost = document.getElementById('siteFooter');

  if (headerHost) headerHost.innerHTML = renderHeader(activePage, theme, tagline);
  if (footerHost) footerHost.innerHTML = renderFooter(footerType, theme);

  bindMobileMenu();
}
