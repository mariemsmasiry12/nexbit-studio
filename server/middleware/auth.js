'use strict';
// Shared-key auth (D5). If no key is configured the server is local-only (see bootstrap warning).
const crypto = require('crypto');
const { HttpError } = require('../utils/http');

function createAuth(teamKey) {
  return function auth(req, _res, next) {
    if (!teamKey) return next();
    const got = Buffer.from(String(req.get('x-team-key') || ''));
    const want = Buffer.from(teamKey);
    if (got.length !== want.length || !crypto.timingSafeEqual(got, want)) {
      return next(new HttpError(401, 'مفتاح الفريق غلط'));
    }
    next();
  };
}

module.exports = { createAuth };
