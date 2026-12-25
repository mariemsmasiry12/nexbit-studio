'use strict';
// Composition root: wires config -> stores -> services -> routes. Everything is injected,
// so tests can build an app with a temp data dir and fake providers (Dependency Inversion).
const express = require('express');
const { createAuth } = require('./middleware/auth');
const { requireSession } = require('./middleware/sessionAuth');
const { apiNotFound, errorHandler } = require('./middleware/errors');
const { createStateStore } = require('./stores/stateStore');
const { createProjectStore } = require('./stores/projectStore');
const { createProjectDbStore } = require('./stores/projectDbStore');
const { createStateService } = require('./services/stateService');
const { createProjectService } = require('./services/projectService');
const { createTtsService } = require('./services/ttsService');
const { createSceneService } = require('./services/sceneService');
const { createAvatarService } = require('./services/avatarService');
const { createAuthService } = require('./services/authService');
const { createStateDbStore } = require('./stores/stateDbStore');
const { createAssetService } = require('./services/assetService');
const assetRoutes = require('./routes/assets');
const avatarAdapters = require('./services/avatarAdapters');
const configRoutes = require('./routes/config');
const mediaRoutes = require('./routes/media');
const stateRoutes = require('./routes/state');
const projectRoutes = require('./routes/projects');
const authRoutes = require('./routes/auth');
const { createCampaignService } = require('./services/campaignService');
const campaignRoutes = require('./routes/campaigns');
const { createCalendarService } = require('./services/calendarService');
const calendarRoutes = require('./routes/calendar');
function createDb(url) {
  if (!url) return null;
  const { PrismaClient } = require('@prisma/client');
  const { PrismaPg } = require('@prisma/adapter-pg');
  return new PrismaClient({ adapter: new PrismaPg({ connectionString: url }) });
}

function createApp(config, overrides = {}) {
  const fetchFn = overrides.fetch || fetch;
    const db = overrides.db || createDb(config.databaseUrl);
  const sessions = createAuthService(db);
  const deps = {
    config,
    sessions,
    auth: db ? requireSession(sessions) : createAuth(config.teamKey),
    tts: overrides.tts || createTtsService(config.tts, fetchFn),
    scenes: overrides.scenes || createSceneService(config.ai, fetchFn),
    avatar: overrides.avatar || createAvatarService(config.avatar, overrides.avatarAdapters || avatarAdapters),
    state: createStateService(overrides.stateStore || (db ? createStateDbStore(db) : createStateStore(config.dataDir))),
    projects: createProjectService(overrides.projectStore || (db ? createProjectDbStore(db) : createProjectStore(config.dataDir))),
    campaigns: createCampaignService(db),
    calendar: createCalendarService(db),
    assets: createAssetService(db, config.dataDir),
  };

  const app = express();
  app.use(express.json({ limit: config.jsonLimit }));
  app.use(express.static(config.publicDir));
  app.use('/api', configRoutes(deps), authRoutes(deps), mediaRoutes(deps), stateRoutes(deps), projectRoutes(deps), campaignRoutes(deps), calendarRoutes(deps), assetRoutes(deps), apiNotFound);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };