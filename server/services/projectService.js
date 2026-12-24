'use strict';
// Business rules for projects: validation, optimistic concurrency, status transitions.
// Depends on a ProjectStore (injected), never on Express.
const { HttpError } = require('../utils/http');

const KINDS = ['campaign', 'post', 'video', 'calendar'];
const STATUSES = ['draft', 'review', 'approved', 'exported'];
const ID_RE = /^[a-z0-9-]{8,40}$/;
const isObject = (v) => v && typeof v === 'object';
const CONFLICT = 'فيه نسخة أحدث على السيرفر. افتحيها أو احفظي كنسخة جديدة.';

function assertId(id) {
  if (!ID_RE.test(id)) throw new HttpError(400, 'id غير صالح');
}

function createProjectService(store) {
  const mustGet = async (id) => {
    assertId(id);
    const p = await store.get(id);
    if (!p) throw new HttpError(404, 'المشروع مش موجود');
    return p;
  };

  return {
    list: async (kind) => ({ projects: await store.list(kind) }),

    async create({ kind, name, data, campaignId } = {}) {
      if (!KINDS.includes(kind)) throw new HttpError(400, 'kind غير صالح');
      if (!name || String(name).length > 120) throw new HttpError(400, 'الاسم مطلوب (حد أقصى 120)');
      if (!isObject(data)) throw new HttpError(400, 'data مطلوبة');
      return store.toMeta(await store.create({ kind, name, data, campaignId }));
    },

    get: mustGet,

    async update(id, { rev, name, data, status } = {}) {
      const p = await mustGet(id);
      if (rev !== p.rev) {
        throw new HttpError(409, CONFLICT, { serverRev: p.rev, serverUpdatedAt: p.updatedAt });
      }
      if (!isObject(data)) throw new HttpError(400, 'data مطلوبة');
      if (status && !STATUSES.includes(status)) throw new HttpError(400, 'status غير صالح');
      const saved = await store.save(p, { name, data, status });
      if (!saved) throw new HttpError(409, CONFLICT);
      return store.toMeta(saved);
    },

    async remove(id) {
      await mustGet(id);
      await store.remove(id);
      return { ok: true };
    },

    async revisions(id) {
      assertId(id);
      return { revisions: await store.revisions(id) };
    },

    async revision(id, rev) {
      if (!ID_RE.test(id) || !/^\d+$/.test(rev)) throw new HttpError(400, 'غير صالح');
      const v = await store.revision(id, rev);
      if (!v) throw new HttpError(404, 'النسخة مش موجودة');
      return v;
    },
  };
}

module.exports = { createProjectService, KINDS, STATUSES };