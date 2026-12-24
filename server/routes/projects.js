'use strict';
const { Router } = require('express');

module.exports = ({ auth, projects }) => {
  const r = Router();
  r.use('/projects', auth);
  r.get('/projects', (req, res) => res.json(projects.list(req.query.kind)));
  r.post('/projects', (req, res) => res.status(201).json(projects.create(req.body)));
  r.get('/projects/:id', (req, res) => res.json(projects.get(req.params.id)));
  r.put('/projects/:id', (req, res) => res.json(projects.update(req.params.id, req.body)));
  r.delete('/projects/:id', (req, res) => res.json(projects.remove(req.params.id)));
  r.get('/projects/:id/revisions', (req, res) => res.json(projects.revisions(req.params.id)));
  r.get('/projects/:id/revisions/:rev', (req, res) => res.json(projects.revision(req.params.id, req.params.rev)));
  return r;
};
