'use strict';
const { Router } = require('express');
const { asyncHandler } = require('../utils/http');

module.exports = ({ auth, state }) => {
  const r = Router();
  r.get('/state', auth, asyncHandler(async (_req, res) => res.json(await state.get())));
  r.post('/state', auth, asyncHandler(async (req, res) => res.json(await state.put(req.body))));
  return r;
};