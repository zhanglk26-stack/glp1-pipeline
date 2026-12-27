import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  normalizeStage, getStageWeight, isApprovedStage, isChineseCompany,
  getStageClass, getLastUpdated, normalizeIndicationValue,
  parseApprovalDateValue, compareProductsByApprovalDate, getCompanyType,
} from '../src/shared/constants.js';
import { NAV_ITEMS } from '../src/shared/site-shell.js';

describe('normalizeStage', () => {
  it('returns approved for 已上市', () => assert.equal(normalizeStage('已上市'), 'approved'));
  it('returns nda for NDA', () => assert.equal(normalizeStage('NDA'), 'nda'));
  it('returns phase3 for III期', () => assert.equal(normalizeStage('III期'), 'phase3'));
  it('returns phase2 for II期', () => assert.equal(normalizeStage('II期'), 'phase2'));
  it('returns phase1 for I期', () => assert.equal(normalizeStage('I期'), 'phase1'));
  it('returns preclinical for 临床前', () => assert.equal(normalizeStage('临床前'), 'preclinical'));
  it('returns discontinued for 终止', () => assert.equal(normalizeStage('终止研发'), 'discontinued'));
  it('returns unknown for empty', () => assert.equal(normalizeStage(''), 'unknown'));
  it('returns unknown for null', () => assert.equal(normalizeStage(null), 'unknown'));
});

describe('getStageWeight', () => {
  it('approved has highest weight', () => assert.equal(getStageWeight('已上市'), 6));
  it('preclinical has low weight', () => assert.equal(getStageWeight('临床前'), 1));
});

describe('isApprovedStage', () => {
  it('returns true for 已上市', () => assert.ok(isApprovedStage('已上市')));
  it('returns false for III期', () => assert.ok(!isApprovedStage('III期')));
});

describe('isChineseCompany', () => {
  it('returns true for Chinese company', () => assert.ok(isChineseCompany('信达生物')));
  it('returns false for foreign company', () => assert.ok(!isChineseCompany('诺和诺德')));
  it('returns false for null', () => assert.ok(!isChineseCompany(null)));
});

describe('getStageClass', () => {
  it('returns stage-approved for approved', () => assert.equal(getStageClass('已上市'), 'stage-approved'));
  it('returns stage-nda for NDA', () => assert.equal(getStageClass('NDA'), 'stage-nda'));
});

describe('getLastUpdated', () => {
  it('returns metadata.last_updated', () => assert.equal(getLastUpdated({ metadata: { last_updated: '2026-04-17' } }), '2026-04-17'));
  it('returns -- for missing', () => assert.equal(getLastUpdated({}), '--'));
});

describe('normalizeIndicationValue', () => {
  it('maps NASH to MASH', () => assert.equal(normalizeIndicationValue('NASH'), 'MASH'));
  it('keeps 肥胖', () => assert.equal(normalizeIndicationValue('肥胖'), '肥胖'));
});

describe('parseApprovalDateValue', () => {
  it('parses year and month', () => assert.equal(parseApprovalDateValue('2026年3月'), 202603));
  it('returns null for empty', () => assert.equal(parseApprovalDateValue('-'), null));
  it('returns null for 预计', () => assert.equal(parseApprovalDateValue('预计2027年'), null));
});

describe('compareProductsByApprovalDate', () => {
  it('sorts earlier date first (asc)', () => {
    const a = { approval_date: '2026年3月' };
    const b = { approval_date: '2026年6月' };
    assert.ok(compareProductsByApprovalDate(a, b, 'asc') < 0);
  });
});

describe('getCompanyType', () => {
  it('identifies international', () => assert.equal(getCompanyType('诺和诺德'), 'international'));
  it('identifies biosimilar', () => assert.equal(getCompanyType('华东医药'), 'biosimilar'));
  it('identifies domestic_innovator', () => assert.equal(getCompanyType('信达生物'), 'domestic_innovator'));
});


describe('china-market.json integrity', () => {
  const dataPath = resolve(process.cwd(), 'data/china-market.json');
  const market = JSON.parse(readFileSync(dataPath, 'utf-8'));
  const byId = new Map(market.products.map((p) => [p.id, p]));
  const mainTiers = ['hero', 'nextgen', 'watch'];

  it('has metadata last_updated and homepage focus metadata', () => {
    assert.equal(market.metadata.last_updated, '2026-12-27');
    assert.ok(market.metadata.title.includes('三分天下'));
    assert.ok(market.metadata.home_focus.includes('/pipeline'));
    assert.ok(Array.isArray(market.kpis) && market.kpis.length === 4);
  });

  it('assigns every product a valid tier, camp, route and home group', () => {
    assert.equal(market.products.length, 30);
    const validTiers = new Set(['hero', 'nextgen', 'watch', 'archive']);
    const validCamps = new Set(['novo', 'lilly', 'china', 'other']);
    const validRoutes = new Set(['inject', 'oral']);
    const validGroups = new Set([
      'inject_trio', 'oral_duo', 'nextgen_global', 'nextgen_china', 'watch', 'archive',
    ]);
    for (const p of market.products) {
      assert.ok(p.id && p.name && p.company, `missing identity for ${p.id}`);
      assert.ok(validTiers.has(p.tier), `invalid tier for ${p.id}`);
      assert.ok(validCamps.has(p.camp), `invalid camp for ${p.id}`);
      assert.ok(validRoutes.has(p.route), `invalid route for ${p.id}`);
      assert.ok(validGroups.has(p.home_group), `invalid home_group for ${p.id}`);
      assert.ok(['approved', 'pipeline'].includes(p.market_status), `invalid status for ${p.id}`);
      assert.ok(p.metric_primary && p.launch_label, `missing metric/launch for ${p.id}`);
      assert.ok(p.efficacy_highlight && p.share_note, `missing rigor copy for ${p.id}`);
      if (mainTiers.includes(p.tier)) {
        assert.ok(p.card_metric?.value && p.card_metric?.unit, `missing card_metric for ${p.id}`);
        assert.ok(p.status_label && p.impact_note, `missing status/impact for ${p.id}`);
      }
      for (const s of p.sources || []) {
        assert.match(s.url, /^https?:\/\//, `bad source URL on ${p.id}: ${s.url}`);
      }
    }
  });

  it('keeps exactly 5 hero, 8 nextgen, 5 watch and leaves generics/old drugs in archive', () => {
    assert.equal(market.products.filter((p) => p.tier === 'hero').length, 5);
    assert.equal(market.products.filter((p) => p.tier === 'nextgen').length, 8);
    assert.equal(market.products.filter((p) => p.tier === 'watch').length, 5);
    assert.equal(market.products.filter((p) => p.tier === 'archive').length, 12);

    const heroIds = market.products.filter((p) => p.tier === 'hero').map((p) => p.id).sort();
    assert.deepEqual(heroIds, [
      'mazdutide', 'oral-semaglutide', 'orforglipron', 'semaglutide-inj', 'tirzepatide',
    ]);
    const nextgenIds = market.products.filter((p) => p.tier === 'nextgen').map((p) => p.id).sort();
    assert.deepEqual(nextgenIds, [
      'amycretin-inj', 'bgm0504', 'cagrisema', 'hrs9531', 'maritide', 'ray1225', 'retatrutide', 'ubt251',
    ]);
    const watchIds = market.products.filter((p) => p.tier === 'watch').map((p) => p.id).sort();
    assert.deepEqual(watchIds, ['bgm0504-oral', 'ecnoglutide', 'hdm1002', 'hrs-7535', 'survodutide']);

    const removedIds = [
      'dulaglutide', 'liraglutide', 'loxenatide', 'beinaglutide', 'pb-119',
      'exenatide-lixi', 'sema-biosimilars', 'gzr18',
    ];
    for (const id of removedIds) {
      assert.equal(byId.get(id).tier, 'archive', `${id} should stay off the homepage`);
    }
    for (const p of market.products.filter((item) => mainTiers.includes(item.tier))) {
      assert.ok(!removedIds.includes(p.id), `${p.id} should not be in a homepage tier`);
    }
  });

  it('defines shareScenarios with three scopes summing to 100 and valid product links', () => {
    assert.ok(market.shareScenarios.disclaimer.includes('仅供趋势参考'));
    assert.deepEqual(Object.keys(market.shareScenarios.scopes).sort(), ['diabetes', 'obesity', 'overall']);
    for (const [scopeKey, scope] of Object.entries(market.shareScenarios.scopes)) {
      assert.equal(scope.by_product.length, 4, `${scopeKey} by_product segments`);
      assert.deepEqual(
        scope.by_product.map((s) => s.label),
        ['司美格鲁肽', '替尔泊肽', '玛仕度肽', '其他原研'],
      );
      assert.equal(scope.by_camp.length, 3, `${scopeKey} by_camp segments`);
      assert.deepEqual(
        scope.by_camp.map((s) => s.id),
        ['novo', 'lilly', 'china'],
      );
      for (const dim of ['by_product', 'by_camp']) {
        const total = scope[dim].reduce((sum, seg) => sum + seg.pct, 0);
        assert.equal(total, 100, `${scopeKey}.${dim} should sum to 100`);
        for (const seg of scope[dim]) {
          assert.ok(seg.pct > 0 && seg.range.includes('%') && seg.note, `bad segment in ${scopeKey}.${dim}`);
          assert.ok(Array.isArray(seg.productIds) && seg.productIds.length > 0);
          for (const id of seg.productIds) {
            assert.ok(byId.has(id), `unknown product ${id} in ${scopeKey}.${dim}`);
          }
        }
      }
    }
  });

  it('defines timelineEvents across 4 lanes and 2024–2028 windows with done and expected nodes', () => {
    const events = market.timelineEvents;
    assert.ok(Array.isArray(events) && events.length >= 25);
    const ids = new Set();
    const validLanes = new Set(['novo', 'lilly', 'china', 'other']);
    const validTypes = new Set(['approval', 'launch', 'nrdl', 'data', 'nda', 'milestone']);
    const years = new Set();
    for (const ev of events) {
      assert.ok(ev.id && !ids.has(ev.id), `duplicate/missing event id ${ev.id}`);
      ids.add(ev.id);
      assert.ok(validLanes.has(ev.lane), `invalid lane on ${ev.id}`);
      assert.ok(validTypes.has(ev.type), `invalid type on ${ev.id}`);
      assert.ok(['done', 'expected'].includes(ev.status), `invalid status on ${ev.id}`);
      assert.ok(ev.year >= 2024 && ev.year <= 2028, `out-of-range year on ${ev.id}`);
      assert.ok(ev.dateLabel && ev.title && ev.note, `missing copy on ${ev.id}`);
      const product = byId.get(ev.productId);
      assert.ok(product, `unknown product on ${ev.id}`);
      assert.equal(ev.lane, product.camp, `lane should match product camp on ${ev.id}`);
      years.add(ev.year);
    }
    assert.deepEqual([...years].sort(), [2024, 2025, 2026, 2027, 2028]);
    for (const lane of validLanes) {
      assert.ok(events.some((ev) => ev.lane === lane), `lane ${lane} has events`);
    }
    assert.ok(events.some((ev) => ev.status === 'done'));
    assert.ok(events.some((ev) => ev.status === 'expected'));
  });

  it('defines four evolution waves whose ceilings and links match real product data', () => {
    const waves = market.evolution_waves;
    assert.ok(Array.isArray(waves) && waves.length === 4, 'exactly 4 evolution waves');
    assert.deepEqual(waves.map((w) => w.id), ['single_inject', 'dual_inject', 'next_gen', 'oral']);
    assert.deepEqual(waves.map((w) => w.node_label), ['~15%', '22.5%', '28.9%', '11–16.6%']);
    const validFilters = new Set([null, 'all', 'duopoly', 'oral', 'nextgen']);
    for (const w of waves) {
      assert.ok(w.wave && w.title && w.launch_window && w.ceiling_label && w.summary, `missing copy on ${w.id}`);
      assert.ok(w.color && /^#[0-9a-f]{6}$/i.test(w.color), `bad color on ${w.id}`);
      assert.ok(validFilters.has(w.filter ?? null), `bad filter on ${w.id}`);
      assert.ok(w.scroll_target, `missing scroll_target on ${w.id}`);
      for (const id of w.highlight_ids || []) {
        assert.ok(byId.has(id), `unknown highlight product ${id} on ${w.id}`);
      }
    }
    // Numbers must match product efficacy data — no invented ceilings
    assert.equal(byId.get('semaglutide-inj').efficacy_pct, 14.9); // ~15% benchmark
    assert.equal(byId.get('tirzepatide').efficacy_pct, 22.5);
    assert.equal(byId.get('retatrutide').efficacy_pct, 28.9);
    assert.equal(byId.get('oral-semaglutide').efficacy_pct, 16.6);
    assert.equal(byId.get('hrs-7535').efficacy_pct, 11.1);
    // Oral wave must filter to the oral route; next_gen wave to nextgen tier
    assert.equal(waves.find((w) => w.id === 'oral').filter, 'oral');
    assert.equal(waves.find((w) => w.id === 'next_gen').filter, 'nextgen');
    // The scroll targets must exist on the homepage
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    for (const w of waves) {
      assert.ok(html.includes(`id="${w.scroll_target}"`), `scroll target ${w.scroll_target} missing from index.html`);
    }
  });

  it('keeps pipeline.json at 56 products and pipeline.html present', () => {
    const pipeline = JSON.parse(readFileSync(resolve(process.cwd(), 'data/pipeline.json'), 'utf-8'));
    assert.equal(pipeline.products.length, 56);
    assert.ok(existsSync(resolve(process.cwd(), 'pipeline.html')));
  });

  it('keeps the /pipeline entry on the homepage and README', () => {
    const html = readFileSync(resolve(process.cwd(), 'index.html'), 'utf-8');
    assert.ok(html.includes('href="/pipeline"'));
    assert.ok(html.includes('56 款'));
    const readme = readFileSync(resolve(process.cwd(), 'README.md'), 'utf-8');
    assert.ok(readme.includes('shareScenarios'));
    assert.ok(readme.includes('timelineEvents'));
  });
});

describe('site navigation', () => {
  it('exposes expected top-level routes including /pipeline', () => {
    const hrefs = NAV_ITEMS.map((item) => item.href);
    assert.ok(hrefs.includes('/'));
    assert.ok(hrefs.includes('/pipeline'));
    assert.ok(hrefs.includes('/competitor-analysis'));
    assert.ok(hrefs.includes('/visualization'));
    assert.ok(hrefs.includes('/predictor'));
    assert.ok(hrefs.includes('/about'));
  });

  it('labels the homepage nav item 市场格局 (not 市场燃脂)', () => {
    const indexItem = NAV_ITEMS.find((item) => item.key === 'index');
    assert.equal(indexItem.label, '市场格局');
    assert.ok(!NAV_ITEMS.some((item) => item.label === '市场燃脂'));
  });
});
