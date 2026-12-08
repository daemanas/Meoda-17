const statsService = require('../../services/statsService');
const { ok } = require('../../utils/response');

const dashboard = async (_req, res) => {
  const data = await statsService.dashboard();
  return ok(res, data);
};

module.exports = { dashboard };
