'use strict';
// Configuration layer: reads .env once and exposes a frozen config object.
// Nothing else in the codebase touches process.env directly.
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');

function parseEnvFile(file) {
  const out = {};
  const text = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  for (const line of text.split(/\r?\n/)) {
    if (line.trim().startsWith('#')) continue;
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2');
  }
  return out;
}

function loadConfig(env = process.env, root = ROOT) {
  const envFile = path.join(root, '.env');
  const envFound = fs.existsSync(envFile);
  const fileVars = envFound ? parseEnvFile(envFile) : {};
  // Real environment variables win over .env (same behaviour as before).
  const E = { ...fileVars, ...Object.fromEntries(Object.entries(env).filter(([, v]) => v !== undefined && v !== '')) };

  return Object.freeze({
    root,
    envFile,
    envFound,
    envTxtFound: fs.existsSync(envFile + '.txt'),
    host: E.HOST || '127.0.0.1',
    port: Number(E.PORT) || 3000,
    teamKey: E.TEAM_KEY || '',
    databaseUrl: E.DATABASE_URL || '',
    cookieSecure: E.NODE_ENV === 'production',
    dataDir: path.resolve(E.DATA_DIR || path.join(root, 'data')),
    publicDir: path.join(root, 'public'),
    jsonLimit: '6mb',
    ai: Object.freeze({ apiKey: E.ANTHROPIC_API_KEY || '', model: E.ANTHROPIC_MODEL || 'claude-sonnet-4-6' }),
    tts: Object.freeze({ key: E.AZURE_SPEECH_KEY || '', region: E.AZURE_SPEECH_REGION || 'westeurope' }),
    avatar: Object.freeze({ provider: E.AVATAR_PROVIDER || '', apiKey: E.AVATAR_API_KEY || '' }),
  });
}

module.exports = { loadConfig };
