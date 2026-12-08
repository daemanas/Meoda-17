const assert = require('node:assert/strict');
const { test } = require('node:test');
const { gameEntryExists } = require('../src/services/gameAssetService');

test('only game folders with an HTML entry point can be published', () => {
  assert.equal(gameEntryExists('snake'), true);
  assert.equal(gameEntryExists('missing-game'), false);
  assert.equal(gameEntryExists('../server'), false);
});
