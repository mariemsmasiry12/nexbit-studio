'use strict';
const { HttpError } = require('../utils/http');

const MAX_BYTES = 900000;

function createStateService(store) {
  return {
    get: () => store.get(),
    async put(body) {
      if (!body || typeof body.at !== 'number' || !body.data || typeof body.data !== 'object') {
        throw new HttpError(400, 'صيغة غير صالحة (at/data)');
      }
      if (JSON.stringify(body).length > MAX_BYTES) throw new HttpError(413, 'الحجم أكبر من 900KB');
      await store.set({ at: body.at, data: body.data });
      return { ok: true, at: body.at };
    },
  };
}

module.exports = { createStateService };
