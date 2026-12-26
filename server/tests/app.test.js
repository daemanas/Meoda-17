const assert = require('node:assert/strict');
const { test } = require('node:test');
const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../src/app');
const Game = require('../src/models/Game');
const GameScore = require('../src/models/GameScore');
const ApiError = require('../src/utils/ApiError');

test('health endpoint reports API availability', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
  assert.equal(response.body.data.uptime >= 0, true);
});

test('protected user and admin routes require authentication', async () => {
  const playStatus = await request(app).get('/api/play/session');
  const adminDashboard = await request(app).get('/api/admin/dashboard');

  assert.equal(playStatus.status, 401);
  assert.equal(adminDashboard.status, 401);
});

test('independent HTML5 game entry point is served', async () => {
  const response = await request(app).get('/games/snake/index.html');

  assert.equal(response.status, 200);
  assert.match(response.headers['content-type'], /text\/html/i);
});

test('payment and wallet endpoints are not available', async () => {
  const paths = [
    '/api/payment/create-order',
    '/api/payment/verify-payment',
    '/api/wallet',
    '/api/withdraw',
    '/api/transactions',
  ];

  for (const path of paths) {
    const response = await request(app).get(path);
    assert.equal(response.status, 404, `${path} should not be registered`);
  }
});

test('verification resend validates the email before sending', async () => {
  const response = await request(app)
    .post('/api/auth/resend-verification')
    .send({ email: 'not-an-email' });

  assert.equal(response.status, 400);
});

test('registration rejects an email address used as a username', async () => {
  const response = await request(app).post('/api/auth/register').send({
    username: 'player@example.com',
    email: 'player@example.com',
    password: 'ExamplePassword123!',
  });

  assert.equal(response.status, 400);
});

test('game detail loads its leaderboard and async errors reach Express', async () => {
  const originalFindOne = Game.findOne;
  const originalFind = Game.find;
  const originalAggregate = GameScore.aggregate;
  const gameId = new mongoose.Types.ObjectId();

  try {
    Game.findOne = () => ({
      populate() {
        return this;
      },
      lean: async () => ({ _id: gameId, slug: 'test-game', category: null }),
    });
    Game.find = () => ({
      select() {
        return this;
      },
      limit() {
        return this;
      },
      lean: async () => [],
    });
    GameScore.aggregate = async () => [];

    const response = await request(app).get('/api/games/test-game');
    assert.equal(response.status, 200);
    assert.deepEqual(response.body.data.leaderboard, []);

    Game.findOne = () => ({
      populate() {
        return this;
      },
      lean: async () => {
        throw ApiError.notFound('Game not found or not available');
      },
    });
    const missing = await request(app).get('/api/games/missing-game');
    assert.equal(missing.status, 404);

    const health = await request(app).get('/api/health');
    assert.equal(health.status, 200);
  } finally {
    Game.findOne = originalFindOne;
    Game.find = originalFind;
    GameScore.aggregate = originalAggregate;
  }
});
