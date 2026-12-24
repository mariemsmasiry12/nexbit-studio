'use strict';
// Registry of avatar providers. None are bundled: endpoints/pricing/licensing must be
// verified against the provider's current docs before adding one. Shape:
//   adapters.<name> = { async create(body, apiKey) {...}, async status(id, apiKey) {...} }
module.exports = {};
