'use strict';
// Business rules for projects: validation, optimistic concurrency, status transitions.
// Depends on a ProjectStore (injected), never on Express.
const { HttpError } = require('../utils/http');

const KINDS = ['campaign', 'post', 'video', 'calendar'];
const STATUSES = ['draft', 'review', 'approved', 'exported'];
const ID_RE = /^[a-z0-9-]{8,40}$/;
const isObject = (v) => v && typeof v === 'object';

function assertId(id) {
  if (!ID_RE.test(id)) throw new HttpError(400, 'id غير صالح');
}

function createProjectService(store) {
  const mustGet = (id) => {
    assertId(id);
    const p = store.get(id);
    if (!p) throw new HttpError(404, 'المشروع مش موجود');
    return p;
  };

  return {
    list: (kind) => ({ projects: store.list(kind) }),

    create({ kind, name, data, campaignId } = {}) {
      if (!KINDS.includes(kind)) throw new HttpError(400, 'kind غير صالح');
      if (!name || String(name).length > 120) throw new HttpError(400, 'الاسم مطلوب (حد أقصى 120)');
      if (!isObject(data)) throw new HttpError(400, 'data مطلوبة');
      return store.toMeta(store.create({ kind, name, data, campaignId }));
    },

    get: mustGet,

    update(id, { rev, name, data, status } = {}) {
      const p = mustGet(id);
      if (rev !== p.rev) {
        throw new HttpError(409, 'فيه نسخة أحدث على السيرفر. افتحيها أو احفظي كنسخة جديدة.',
          { serverRev: p.rev, serverUpdatedAt: p.updatedAt });
      }
      if (!isObject(data)) throw new HttpError(400, 'data مطلوبة');
      if (status && !STATUSES.includes(status)) throw new HttpError(400, 'status غير صالح');
      return store.toMeta(store.save(p, { name, data, status }));
    },

    remove(id) {
      mustGet(id);
      store.remove(id);
      return { ok: true };
    },

    revisions(id) {
      assertId(id);
      return { revisions: store.revisions(id) };
    },

    revision(id, rev) {
      if (!ID_RE.test(id) || !/^\d+$/.test(rev)) throw new HttpError(400, 'غير صالح');
      const v = store.revision(id, rev);
      if (!v) throw new HttpError(404, 'النسخة مش موجودة');
      return v;
    },
  };
}

module.exports = { createProjectService, KINDS, STATUSES };
