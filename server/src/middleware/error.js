const env = require('../config/env');
const ApiError = require('../utils/ApiError');

const notFound = (req, _res, next) => {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} not found`));
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  let error = err;

  if (err && err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    error = new ApiError(400, 'Validation failed', details);
  } else if (err && err.name === 'CastError') {
    error = new ApiError(400, `Invalid value for ${err.path}`);
  } else if (err && err.code === 11000) {
    const field = Object.keys(err.keyValue || { field: 'value' })[0];
    error = new ApiError(409, `${field} already exists`);
  } else if (err && err.type === 'entity.too.large') {
    error = new ApiError(413, 'Request body is too large');
  }

  const statusCode = error.statusCode || 500;

  if (statusCode >= 500) {
    console.error('[error]', error);
  }

  res.status(statusCode).json({
    success: false,
    message: error.message || 'Internal server error',
    ...(error.details ? { details: error.details } : {}),
    ...(!env.isProd && statusCode >= 500 ? { stack: error.stack } : {}),
  });
};

module.exports = { notFound, errorHandler };
