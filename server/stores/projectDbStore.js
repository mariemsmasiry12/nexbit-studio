'use strict';
const crypto = require('crypto');
const { MAX_REVISIONS } = require('./projectStore');

const toProject = (p) => p && { ...p, createdAt: p.createdAt.getTime(), updatedAt: p.updatedAt.getTime() };
const toMeta = (p) => ({
  id: p.id, kind: p.kind, name: p.name, rev: p.rev,
  status: p.status, updatedAt: p.updatedAt, createdAt: p.createdAt,
});

function createProjectDbStore(db) {
  return {
    toMeta,
    async list(kind) {
      const rows = await db.project.findMany({
        where: kind ? { kind } : {},
        orderBy: { updatedAt: 'desc' },
        omit: { data: true },
      });
      return rows.map((p) => toMeta(toProject(p)));
    },
    async get(id) {
      return toProject(await db.project.findUnique({ where: { id } }));
    },
    async create({ kind, name, data, campaignId }) {
      const now = new Date();
      return toProject(await db.project.create({
        data: {
          id: crypto.randomUUID(), kind, name: String(name), data,
          campaignId: campaignId || null, createdAt: now, updatedAt: now,
        },
      }));
    },
    // Returns null if someone else saved first (rev changed).
    async save(p, { name, data, status }) {
      const next = {
        name: name ? String(name).slice(0, 120) : p.name,
        data, status: status || p.status, rev: p.rev + 1, updatedAt: new Date(),
      };
      const saved = await db.$transaction(async (tx) => {
        const { count } = await tx.project.updateMany({ where: { id: p.id, rev: p.rev }, data: next });
        if (!count) return false;
        await tx.projectRevision.create({
          data: { projectId: p.id, rev: p.rev, at: new Date(p.updatedAt), name: p.name, data: p.data },
        });
        await tx.projectRevision.deleteMany({ where: { projectId: p.id, rev: { lte: p.rev - MAX_REVISIONS } } });
        return true;
      });
      return saved ? { ...p, ...next, updatedAt: next.updatedAt.getTime() } : null;
    },
    async remove(id) {
      const { count } = await db.project.deleteMany({ where: { id } });
      return count > 0;
    },
    async revisions(id) {
      const rows = await db.projectRevision.findMany({
        where: { projectId: id },
        orderBy: { rev: 'desc' },
        select: { rev: true, at: true, name: true },
      });
      return rows.map((v) => ({ ...v, at: v.at.getTime() }));
    },
    async revision(id, rev) {
      const n = Number(rev);
      if (!Number.isInteger(n) || n > 2147483647) return null;
      const v = await db.projectRevision.findUnique({ where: { projectId_rev: { projectId: id, rev: n } } });
      return v && { rev: v.rev, at: v.at.getTime(), name: v.name, data: v.data };
    },
  };
}

module.exports = { createProjectDbStore };