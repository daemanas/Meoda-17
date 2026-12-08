const gameService = require('../services/gameService');
const { ok, created } = require('../utils/response');

const start = async (req, res) => {
  const data = await gameService.startSession(req.user, req.params.slug);
  return created(res, data, 'Game session started');
};

const score = async (req, res) => {
  const data = await gameService.submitScore(req.gameAuth, req.body);
  return ok(res, data, 'Score recorded');
};

const finish = async (req, res) => {
  const data = await gameService.finishSession(req.gameAuth, req.body);
  return ok(res, data, 'Game finished');
};

const pause = async (req, res) => {
  const data = await gameService.pauseSession(req.gameAuth, true);
  return ok(res, data, 'Game paused');
};

const resume = async (req, res) => {
  const data = await gameService.pauseSession(req.gameAuth, false);
  return ok(res, data, 'Game resumed');
};

const reportError = async (req, res) => {
  const data = await gameService.reportError(req.gameAuth, req.body);
  return ok(res, data, 'Error reported');
};

const status = async (req, res) => {
  const data = await gameService.sessionStatus(req.gameAuth);
  return ok(res, data);
};

module.exports = { start, score, finish, pause, resume, reportError, status };
