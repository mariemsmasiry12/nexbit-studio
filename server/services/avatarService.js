'use strict';
// Avatar presenter: provider-agnostic. Add a provider by registering an adapter
// ({ create(body, apiKey), status(id, apiKey) }) in server/services/avatarAdapters.js — no other file changes (Open/Closed).
const { HttpError } = require('../utils/http');

function createAvatarService({ provider, apiKey }, adapters = {}) {
  const adapter = () => adapters[provider];
  return {
    available: Boolean(provider && adapters[provider] && apiKey),
    provider: provider || null,
    providers: () => ({ registered: Object.keys(adapters), selected: provider || null }),
    async createJob(body) {
      const a = adapter();
      if (!a || !apiKey) throw new HttpError(501, 'مزوّد الأفاتار غير مضبوط. سجّلي adapter في avatarAdapters وحددي AVATAR_PROVIDER و AVATAR_API_KEY (اقري README).');
      try { return await a.create(body, apiKey); } catch (e) { throw new HttpError(502, e.message); }
    },
    async jobStatus(id) {
      const a = adapter();
      if (!a) throw new HttpError(501, 'no adapter');
      try { return await a.status(id, apiKey); } catch (e) { throw new HttpError(502, e.message); }
    },
  };
}

module.exports = { createAvatarService };
