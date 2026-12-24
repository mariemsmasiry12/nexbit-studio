'use strict';

function createStateDbStore(db) {
  return {
    async get() {
      const row = await db.teamState.findUnique({ where: { id: 1 } });
      return row ? { at: row.at, data: row.data } : { at: 0, data: null };
    },
    async set({ at, data }) {
      await db.teamState.upsert({ where: { id: 1 }, create: { id: 1, at, data }, update: { at, data } });
    },
  };
}

module.exports = { createStateDbStore };