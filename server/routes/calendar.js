'use strict';
const { Router } = require('express');
const { asyncHandler } = require('../utils/http');

module.exports = ({ auth, calendar }) => {
  const r = Router();
  r.use('/content', auth);
  r.get('/content', asyncHandler(async (_req, res) => res.json(await calendar.list())));
  r.patch('/content/:id', asyncHandler(async (req, res) => res.json(await calendar.update(req.params.id, req.body))));
  return r;
};