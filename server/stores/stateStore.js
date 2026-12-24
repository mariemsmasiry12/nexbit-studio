'use strict';
// Persistence for the Post Studio team-sync blob (/api/state).
const { writeJson, readJson, join } = require('../utils/jsonFile');

function createStateStore(dataDir) {
  const file = join(dataDir, 'state.json');
  return {
    get: () => readJson(file) || { at: 0, data: null },
    set: ({ at, data }) => writeJson(file, { at, data }),
  };
}

module.exports = { createStateStore };
