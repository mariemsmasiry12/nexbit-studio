'use strict';
const { Router } = require('express');
const { asyncHandler } = require('../utils/http');

module.exports = ({ auth, projects }) => {
  const r = Router();
  const send = (fn, status = 200) => asyncHandler(async (req, res) => res.status(status).json(await fn(req)));
  r.use('/projects', auth);
  r.get('/projects', send((req) => projects.list(req.query.kind)));
  r.post('/projects', send((req) => projects.create(req.body), 201));
  r.get('/projects/:id', send((req) => projects.get(req.params.id)));
  r.put('/projects/:id', send((req) => projects.update(req.params.id, req.body)));
  r.delete('/projects/:id', send((req) => projects.remove(req.params.id)));
  r.get('/projects/:id/revisions', send((req) => projects.revisions(req.params.id)));
  r.get('/projects/:id/revisions/:rev', send((req) => projects.revision(req.params.id, req.params.rev)));
  return r;
};