'use strict';
// Terminal middleware: JSON 404 for /api and a single place that turns errors into responses.
const { HttpError } = require('../utils/http');

const apiNotFound = (req, _res, next) =>
  next(new HttpError(404, `route غير موجود: ${req.method} ${req.path}`));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, _req, res, _next) => {
  if (err instanceof HttpError) return res.status(err.status).json({ error: err.message, ...err.extra });
  const status = err.status || 500;
  res.status(status).json({ error: err.type === 'entity.too.large' ? 'الطلب كبير جدًا' : 'خطأ في السيرفر' });
};

module.exports = { apiNotFound, errorHandler };
