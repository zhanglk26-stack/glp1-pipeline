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

  it('has metadata last_updated and 4 columns', () => {
    assert.equal(market.metadata.last_updated, '2026-12-27');
    assert.equal(market.columns.length, 4);
    assert.deepEqual(
      market.columns.map((c) => c.id),
      ['single_inject', 'dual_inject', 'next_gen', 'oral'],
    );
  });

  it('has valid product entries with real http(s) source URLs', () => {
    assert.ok(market.products.length >= 25);
    const validCols = new Set(market.columns.map((c) => c.id));
    for (const p of market.products) {
      assert.ok(p.id && p.name && p.company, `missing identity for ${p.id}`);
      assert.ok(validCols.has(p.column), `invalid column for ${p.id}`);
      assert.ok(['approved', 'pipeline'].includes(p.market_status), `invalid status for ${p.id}`);
      assert.ok(p.metric_primary && p.launch_label, `missing metric/launch for ${p.id}`);
      for (const s of p.sources || []) {
        assert.match(s.url, /^https?:\/\//, `bad source URL on ${p.id}: ${s.url}`);
      }
    }
  });

  it('keeps pipeline.json at 56 products and pipeline.html present', () => {
    const pipeline = JSON.parse(readFileSync(resolve(process.cwd(), 'data/pipeline.json'), 'utf-8'));
    assert.equal(pipeline.products.length, 56);
    assert.ok(existsSync(resolve(process.cwd(), 'pipeline.html')));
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
});
