'use strict';
const { asyncHandler } = require('../utils/http');
const { readToken } = require('../routes/auth');

const requireSession = (sessions) => asyncHandler(async (req, _res, next) => {
  req.user = await sessions.currentUser(readToken(req));
  next();
});

module.exports = { requireSession };