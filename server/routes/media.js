'use strict';
// TTS, AI scene generation and avatar jobs: thin HTTP wrappers over services.
const { Router } = require('express');
const { asyncHandler } = require('../utils/http');

module.exports = ({ auth, tts, scenes, avatar }) => {
  const r = Router();
  r.post('/tts', auth, asyncHandler(async (req, res) => {
    res.type('audio/mpeg').send(await tts.synthesize(req.body || {}));
  }));
  r.post('/ai/scenes', auth, asyncHandler(async (req, res) => {
    res.json(await scenes.generate(req.body || {}));
  }));
  r.get('/avatar/providers', (_req, res) => res.json(avatar.providers()));
  r.post('/avatar/jobs', auth, asyncHandler(async (req, res) => res.json(await avatar.createJob(req.body))));
  r.get('/avatar/jobs/:id', auth, asyncHandler(async (req, res) => res.json(await avatar.jobStatus(req.params.id))));
  return r;
};
