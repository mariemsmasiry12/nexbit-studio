'use strict';
const { Router } = require('express');

module.exports = ({ auth, state }) => {
  const r = Router();
  r.get('/state', auth, (_req, res) => res.json(state.get()));
  r.post('/state', auth, (req, res) => res.json(state.put(req.body)));
  return r;
};
