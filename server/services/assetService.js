'use strict';
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const { HttpError } = require('../utils/http');

const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const SELECT = { id: true, originalName: true, mimeType: true, sizeBytes: true, createdAt: true };

// Trust the file's first bytes, not the name or header sent by the browser.
function detectType(b) {
  if (b.subarray(0, 8).toString('hex') === '89504e470d0a1a0a') return 'image/png';
  if (b.subarray(0, 3).toString('hex') === 'ffd8ff') return 'image/jpeg';
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

function createAssetService(db, dataDir) {
  const dir = path.join(dataDir, 'assets');
  const ensureDb = () => {
    if (!db) throw new HttpError(503, 'قاعدة البيانات مش متظبطة');
  };
  const find = async (id) => {
    ensureDb();
    if (!UUID_RE.test(id)) throw new HttpError(400, 'id غير صالح');
    const asset = await db.asset.findUnique({ where: { id } });
    if (!asset) throw new HttpError(404, 'الملف مش موجود');
    return asset;
  };

  return {
    async list() {
      ensureDb();
      return { assets: await db.asset.findMany({ select: SELECT, orderBy: { createdAt: 'desc' } }) };
    },
    async upload(buffer, name, userId) {
      ensureDb();
      const mimeType = Buffer.isBuffer(buffer) ? detectType(buffer) : null;
      if (!mimeType) throw new HttpError(400, 'ارفعي صورة PNG أو JPG أو WebP');
      const id = crypto.randomUUID();
      const file = path.join(dir, id);
      await fs.mkdir(dir, { recursive: true });
      await fs.writeFile(file, buffer);
      try {
        return await db.asset.create({
          data: { id, originalName: String(name || 'image').slice(0, 255), mimeType, sizeBytes: buffer.length, uploadedById: userId },
          select: SELECT,
        });
      } catch (error) {
        await fs.rm(file, { force: true });
        throw error;
      }
    },
    async file(id) {
      const asset = await find(id);
      return { mimeType: asset.mimeType, buffer: await fs.readFile(path.join(dir, asset.id)) };
    },
    async remove(id) {
      const asset = await find(id);
      await db.asset.delete({ where: { id: asset.id } });
      await fs.rm(path.join(dir, asset.id), { force: true });
      return { ok: true };
    },
  };
}

module.exports = { createAssetService };