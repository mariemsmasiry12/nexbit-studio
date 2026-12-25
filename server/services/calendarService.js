'use strict';
const { HttpError } = require('../utils/http');

const PLATFORMS = ['facebook', 'instagram', 'linkedin', 'youtube', 'tiktok'];
const STATUSES = ['idea', 'draft', 'review', 'approved', 'published'];
const CONTENT_KINDS = ['video', 'post'];
const SELECT = { id: true, name: true, kind: true, campaignId: true, scheduledAt: true, platform: true, contentStatus: true };

function parse(body = {}) {
  const data = {};
  if (body.scheduledAt !== undefined) {
    const date = body.scheduledAt ? new Date(body.scheduledAt) : null;
    if (date && Number.isNaN(date.getTime())) throw new HttpError(400, 'الميعاد غير صالح');
    data.scheduledAt = date;
  }
  if (body.platform !== undefined) {
    if (body.platform && !PLATFORMS.includes(body.platform)) throw new HttpError(400, 'المنصة غير صالحة');
    data.platform = body.platform || null;
  }
  if (body.contentStatus !== undefined) {
    if (!STATUSES.includes(body.contentStatus)) throw new HttpError(400, 'الحالة غير صالحة');
    data.contentStatus = body.contentStatus;
  }
  return data;
}

function createCalendarService(db) {
  const ensureDb = () => {
    if (!db) throw new HttpError(503, 'قاعدة البيانات مش متظبطة');
  };

  return {
    async list() {
      ensureDb();
      const items = await db.project.findMany({
        where: { kind: { in: CONTENT_KINDS } },
        select: SELECT,
        orderBy: { scheduledAt: { sort: 'asc', nulls: 'last' } },
      });
      return { items };
    },
    async update(id, body) {
      ensureDb();
      const { count } = await db.project.updateMany({
        where: { id, kind: { in: CONTENT_KINDS } },
        data: parse(body),
      });
      if (!count) throw new HttpError(404, 'المحتوى مش موجود');
      return db.project.findUnique({ where: { id }, select: SELECT });
    },
  };
}

module.exports = { createCalendarService };