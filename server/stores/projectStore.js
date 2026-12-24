'use strict';
// File-backed project store. Implements the ProjectStore contract:
//   list(kind?) / get(id) / create(input) / save(project, patch) / remove(id)
//   revisions(id) / revision(id, rev)
// Swap this module for SQLite/Postgres without touching routes or services (D2 in ARCHITECTURE.md).
const fs = require('fs');
const crypto = require('crypto');
const { writeJson, readJson, ensureDir, join } = require('../utils/jsonFile');

const MAX_REVISIONS = 15;

function createProjectStore(dataDir) {
  const projectsDir = join(dataDir, 'projects');
  ensureDir(projectsDir);
  const fileOf = (id) => join(projectsDir, `${id}.json`);
  const histOf = (id) => join(projectsDir, `${id}.rev`);
  const revFile = (id, rev) => join(histOf(id), `r${rev}.json`);

  const toMeta = (p) => ({
    id: p.id, kind: p.kind, name: p.name, rev: p.rev,
    status: p.status, updatedAt: p.updatedAt, createdAt: p.createdAt,
  });

  function pruneRevisions(id) {
    const files = fs.readdirSync(histOf(id)).sort((a, b) => +a.slice(1, -5) - +b.slice(1, -5));
    for (const f of files.slice(0, -MAX_REVISIONS)) fs.unlinkSync(join(histOf(id), f));
  }

  return {
    toMeta,
    list(kind) {
      return fs.readdirSync(projectsDir)
        .filter((f) => f.endsWith('.json'))
        .map((f) => readJson(join(projectsDir, f)))
        .filter(Boolean)
        .filter((p) => !kind || p.kind === kind)
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .map(toMeta);
    },
    get: (id) => readJson(fileOf(id)),
    create({ kind, name, data, campaignId }) {
      const now = Date.now();
      const p = {
        id: crypto.randomUUID(), kind, name: String(name), campaignId: campaignId || null,
        status: 'draft', rev: 1, createdAt: now, updatedAt: now, data,
      };
      writeJson(fileOf(p.id), p);
      return p;
    },
    // Caller must have checked rev; this only persists (snapshotting the previous revision first).
    save(p, { name, data, status }) {
      ensureDir(histOf(p.id));
      writeJson(revFile(p.id, p.rev), { rev: p.rev, at: p.updatedAt, name: p.name, data: p.data });
      pruneRevisions(p.id);
      Object.assign(p, {
        name: name ? String(name).slice(0, 120) : p.name,
        data, status: status || p.status, rev: p.rev + 1, updatedAt: Date.now(),
      });
      writeJson(fileOf(p.id), p);
      return p;
    },
    remove(id) {
      if (!fs.existsSync(fileOf(id))) return false;
      fs.unlinkSync(fileOf(id));
      fs.rmSync(histOf(id), { recursive: true, force: true });
      return true;
    },
    revisions(id) {
      let list = [];
      try {
        list = fs.readdirSync(histOf(id))
          .map((f) => readJson(join(histOf(id), f)))
          .filter(Boolean)
          .map((v) => ({ rev: v.rev, at: v.at, name: v.name }));
      } catch { /* no history yet */ }
      return list.sort((a, b) => b.rev - a.rev);
    },
    revision: (id, rev) => readJson(revFile(id, rev)),
  };
}

module.exports = { createProjectStore, MAX_REVISIONS };
