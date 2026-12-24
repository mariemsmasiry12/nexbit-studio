'use strict';
// Low-level atomic JSON file I/O. Knows nothing about projects or state.
const fs = require('fs');
const path = require('path');

function writeJson(file, obj) {
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(obj));
  fs.renameSync(tmp, file);
}

function readJson(file) {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return null; }
}

const ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });
const join = path.join;

module.exports = { writeJson, readJson, ensureDir, join };
