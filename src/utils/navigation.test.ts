import test from 'node:test';
import assert from 'node:assert/strict';
import { isSubPageHash, resolvePageFromHash } from './navigation';

test('resolvePageFromHash routes #mission and #master-plan to distinct pages', () => {
  assert.equal(resolvePageFromHash('#mission'), 'mission');
  assert.equal(resolvePageFromHash('#master-plan'), 'master-plan');
  assert.equal(resolvePageFromHash('#services'), 'home');
  assert.equal(resolvePageFromHash('#top'), 'home');
  assert.equal(resolvePageFromHash(''), 'home');
});

test('isSubPageHash detects both #mission and #master-plan exclusively', () => {
  assert.equal(isSubPageHash('#mission'), true);
  assert.equal(isSubPageHash('#master-plan'), true);
  assert.equal(isSubPageHash('#contact'), false);
  assert.equal(isSubPageHash(''), false);
});
