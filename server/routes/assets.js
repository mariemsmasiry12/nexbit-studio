'use strict';
const express = require('express');
const { asyncHandler } = require('../utils/http');

module.exports = ({ auth, assets }) => {
  const r = express.Router();
  const image = express.raw({ type: 'image/*', limit: '10mb' });
  r.use('/assets', auth);
  r.get('/assets', asyncHandler(async (_req, res) => res.json(await assets.list())));
  r.post('/assets', image, asyncHandler(async (req, res) => {
    res.status(201).json(await assets.upload(req.body, req.query.name, req.user?.id));
  }));
  r.get('/assets/:id/file', asyncHandler(async (req, res) => {
    const { mimeType, buffer } = await assets.file(req.params.id);
    res.set('X-Content-Type-Options', 'nosniff').type(mimeType).send(buffer);
  }));
  r.delete('/assets/:id', asyncHandler(async (req, res) => res.json(await assets.remove(req.params.id))));
  return r;
};