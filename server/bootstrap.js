'use strict';
// Process entry logic: start-up diagnostics + listen. Kept out of app.js so the app stays testable.
const { loadConfig } = require('./config/env');
const { createApp } = require('./app');

function row(name, ok, extra = '') {
  console.log('  ' + name.padEnd(20) + (ok ? 'OK ' + extra : 'MISSING'));
}

function report(config) {
  if (config.envFound) console.log('[.env] loaded from ' + config.envFile);
  else console.log('[.env] NOT FOUND at ' + config.envFile + (config.envTxtFound
    ? '  <-- found .env.txt: rename it to .env (Windows: enable File name extensions)'
    : '  -> run: copy .env.example .env'));
  row('ANTHROPIC_API_KEY', !!config.ai.apiKey, `(${config.ai.apiKey.length} chars)`);
  row('AZURE_SPEECH_KEY', !!config.tts.key, `(${config.tts.key.length} chars, region ${config.tts.region})`);
  if (config.ai.apiKey && !config.ai.apiKey.startsWith('sk-ant-')) {
    console.warn('  WARNING: ANTHROPIC_API_KEY does not start with sk-ant- (check you copied the whole key)');
  }
  if (!config.teamKey && config.host !== '127.0.0.1') {
    console.warn('WARNING: TEAM_KEY غير مضبوط والسيرفر مكشوف على الشبكة. اضبطي TEAM_KEY.');
  }
}

function start() {
  const config = loadConfig();
  report(config);
  const app = createApp(config);
  return app.listen(config.port, config.host, () =>
    console.log(`NexBit Studio on http://${config.host}:${config.port}` +
      (config.teamKey ? ' (team key required)' : ' (local, no key)')));
}

module.exports = { start };
