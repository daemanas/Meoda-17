const asyncHandler = require('./asyncHandler');

module.exports = (controller) =>
  Object.fromEntries(
    Object.entries(controller).map(([name, handler]) => [name, asyncHandler(handler)])
  );
