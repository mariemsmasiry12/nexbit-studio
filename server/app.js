'use strict';
// Composition root: wires config -> stores -> services -> routes. Everything is injected,
// so tests can build an app with a temp data dir and fake providers (Dependency Inversion).
const express = require('express');
const { createAuth } = require('./middleware/auth');
const { apiNotFound, errorHandler } = require('./middleware/errors');
const { createStateStore } = require('./stores/stateStore');
const { createProjectStore } = require('./stores/projectStore');
const { createStateService } = require('./services/stateService');
const { createProjectService } = require('./services/projectService');
const { createTtsService } = require('./services/ttsService');
const { createSceneService } = require('./services/sceneService');
const { createAvatarService } = require('./services/avatarService');
const avatarAdapters = require('./services/avatarAdapters');
const configRoutes = require('./routes/config');
const mediaRoutes = require('./routes/media');
const stateRoutes = require('./routes/state');
const projectRoutes = require('./routes/projects');

function createApp(config, overrides = {}) {
  const fetchFn = overrides.fetch || fetch;
  const deps = {
    config,
    auth: createAuth(config.teamKey),
    tts: overrides.tts || createTtsService(config.tts, fetchFn),
    scenes: overrides.scenes || createSceneService(config.ai, fetchFn),
    avatar: overrides.avatar || createAvatarService(config.avatar, overrides.avatarAdapters || avatarAdapters),
    state: createStateService(overrides.stateStore || createStateStore(config.dataDir)),
    projects: createProjectService(overrides.projectStore || createProjectStore(config.dataDir)),
  };

  const app = express();
  app.use(express.json({ limit: config.jsonLimit }));
  app.use(express.static(config.publicDir));
  app.use('/api', configRoutes(deps), mediaRoutes(deps), stateRoutes(deps), projectRoutes(deps), apiNotFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };
