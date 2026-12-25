'use strict';
const { Router } = require('express');
const { asyncHandler } = require('../utils/http');

module.exports = ({ auth, campaigns }) => {
  const r = Router();
  const send = (fn, status = 200) => asyncHandler(async (req, res) => res.status(status).json(await fn(req)));
  r.use('/campaigns', auth);
  r.get('/campaigns', send(() => campaigns.list()));
  r.post('/campaigns', send((req) => campaigns.create(req.body, req.user?.id), 201));
  r.get('/campaigns/videos', send(() => campaigns.videos()));
  r.get('/campaigns/:id', send((req) => campaigns.get(req.params.id)));
  r.patch('/campaigns/:id', send((req) => campaigns.update(req.params.id, req.body)));
  r.delete('/campaigns/:id', send((req) => campaigns.archive(req.params.id)));
  r.put('/campaigns/:id/videos/:projectId', send((req) => campaigns.link(req.params.id, req.params.projectId)));
  r.delete('/campaigns/:id/videos/:projectId', send((req) => campaigns.unlink(req.params.id, req.params.projectId)));
  return r;
};