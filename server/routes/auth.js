'use strict';
const { Router } = require('express');
const { asyncHandler } = require('../utils/http');

const readToken = (req) => (/(?:^|;\s*)sid=([a-f0-9]{64})/.exec(req.headers.cookie || '') || [])[1];

module.exports = ({ config, sessions }) => {
  const r = Router();
  const cookie = { httpOnly: true, sameSite: 'strict', secure: config.cookieSecure, path: '/' };

  r.post('/auth/login', asyncHandler(async (req, res) => {
    const { email, password } = req.body || {};
    const result = await sessions.login(email, password, req.ip);
    res.cookie('sid', result.token, { ...cookie, maxAge: result.maxAge });
    res.json({ user: result.user });
  }));

  r.get('/auth/me', asyncHandler(async (req, res) => {
    res.json({ user: await sessions.currentUser(readToken(req)) });
  }));

  r.post('/auth/logout', asyncHandler(async (req, res) => {
    await sessions.logout(readToken(req));
    res.clearCookie('sid', cookie);
    res.json({ ok: true });
  }));

  return r;
};

module.exports.readToken = readToken;