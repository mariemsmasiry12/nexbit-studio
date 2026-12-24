'use strict';
const crypto = require('crypto');
const { HttpError } = require('../utils/http');
const { hashPassword, verifyPassword } = require('../utils/password');

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const WITH_ROLES = { roles: { include: { role: true } } };

const sha256 = (value) => crypto.createHash('sha256').update(value).digest('hex');
const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, roles: u.roles.map((r) => r.role.name) });

function createAuthService(db) {
  const attempts = new Map();
  const dummyHash = hashPassword('dummy-password');

  function ensureDb() {
    if (!db) throw new HttpError(503, 'Database is not configured');
  }

  async function login(email, password, ip) {
    ensureDb();
    if (typeof email !== 'string' || typeof password !== 'string' || password.length > 200) {
      throw new HttpError(400, 'Email and password are required');
    }
    const cleanEmail = email.trim().toLowerCase();
    const key = `${ip}|${cleanEmail}`;
    let entry = attempts.get(key);
    if (!entry || entry.until < Date.now()) entry = { count: 0, until: Date.now() + WINDOW_MS };
    if (entry.count >= MAX_ATTEMPTS) throw new HttpError(429, 'Too many attempts, try again later');
    entry.count += 1;
    attempts.set(key, entry);

    const user = await db.user.findUnique({ where: { email: cleanEmail }, include: WITH_ROLES });
    const valid = await verifyPassword(password, user ? user.passwordHash : await dummyHash);
    if (!user || !user.isActive || !valid) throw new HttpError(401, 'Wrong email or password');
    attempts.delete(key);

    const token = crypto.randomBytes(32).toString('hex');
    await db.session.create({
      data: { tokenHash: sha256(token), userId: user.id, expiresAt: new Date(Date.now() + SESSION_MS) },
    });
    await db.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return { token, maxAge: SESSION_MS, user: publicUser(user) };
  }

  async function currentUser(token) {
    ensureDb();
    const session = token && await db.session.findUnique({
      where: { tokenHash: sha256(token) },
      include: { user: { include: WITH_ROLES } },
    });
    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      throw new HttpError(401, 'Not logged in');
    }
    return publicUser(session.user);
  }

  async function logout(token) {
    ensureDb();
    if (token) await db.session.deleteMany({ where: { tokenHash: sha256(token) } });
  }

  return { login, currentUser, logout };
}

module.exports = { createAuthService };