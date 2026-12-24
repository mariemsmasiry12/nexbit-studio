'use strict';
const { Router } = require('express');

// Exposes availability booleans only — never secrets.
module.exports = ({ config, tts, scenes, avatar }) => {
  const r = Router();
  r.get('/config', (_req, res) => res.json({
    env: config.envFound,
    ai: scenes.available,
    tts: tts.available,
    avatar: avatar.available,
    avatarProvider: avatar.provider,
  }));
  return r;
};
