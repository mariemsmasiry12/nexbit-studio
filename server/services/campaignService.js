'use strict';
const { HttpError } = require('../utils/http');

const STATUSES = ['draft', 'planned', 'active', 'paused', 'completed', 'archived'];
const TEXT = ['description', 'objective', 'targetAudience'];
const CONTENT_KINDS = ['video', 'post'];
const UUID_RE = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
const INCLUDE = { members: { include: { user: { select: { id: true, name: true } } } } };

const bad = (message) => new HttpError(400, message);
const day = (d) => (d ? d.toISOString().slice(0, 10) : null);
const view = (c) => ({
  ...c,
  budget: c.budget === null ? null : Number(c.budget),
  startDate: day(c.startDate),
  endDate: day(c.endDate),
  members: c.members.map((m) => m.user),
});

function parseDate(value) {
  if (value === null || value === '') return null;
  const date = new Date(value);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(date.getTime()) || day(date) !== value) {
    throw bad('التاريخ لازم يكون YYYY-MM-DD');
  }
  return date;
}

function parse(body = {}) {
  const data = {};
  if (body.name !== undefined) {
    const name = String(body.name || '').trim();
    if (!name || name.length > 200) throw bad('اسم الحملة مطلوب (حد أقصى 200)');
    data.name = name;
  }
  for (const key of TEXT) {
    if (body[key] === undefined) continue;
    const text = String(body[key] || '').trim();
    if (text.length > 5000) throw bad('النص طويل جدًا');
    data[key] = text || null;
  }
  if (body.budget !== undefined) {
    const empty = body.budget === null || body.budget === '';
    const budget = empty ? null : Number(body.budget);
    if (!empty && !(budget >= 0 && budget < 1e10)) throw bad('الميزانية غير صالحة');
    data.budget = budget;
  }
  if (body.startDate !== undefined) data.startDate = parseDate(body.startDate);
  if (body.endDate !== undefined) data.endDate = parseDate(body.endDate);
  if (body.status !== undefined) {
    if (!STATUSES.includes(body.status)) throw bad('الحالة غير صالحة');
    data.status = body.status;
  }
  return data;
}

function checkRange(start, end) {
  if (start && end && end < start) throw bad('تاريخ النهاية قبل البداية');
}

function createCampaignService(db) {
  const ensureDb = () => {
    if (!db) throw new HttpError(503, 'قاعدة البيانات مش متظبطة');
  };

  const find = async (id) => {
    ensureDb();
    if (!UUID_RE.test(id)) throw bad('id غير صالح');
    const c = await db.campaign.findUnique({ where: { id }, include: INCLUDE });
    if (!c) throw new HttpError(404, 'الحملة مش موجودة');
    return c;
  };

  const update = async (id, body) => {
    const current = await find(id);
    const data = parse(body);
    checkRange(
      data.startDate === undefined ? current.startDate : data.startDate,
      data.endDate === undefined ? current.endDate : data.endDate,
    );
    return view(await db.campaign.update({ where: { id }, data, include: INCLUDE }));
  };

  return {
    async list() {
      ensureDb();
      const rows = await db.campaign.findMany({ orderBy: { createdAt: 'desc' }, include: INCLUDE });
      return { campaigns: rows.map(view) };
    },
    get: async (id) => view(await find(id)),
    async create(body, userId) {
      ensureDb();
      const data = parse(body);
      if (!data.name) throw bad('اسم الحملة مطلوب');
      checkRange(data.startDate, data.endDate);
      return view(await db.campaign.create({
        data: { ...data, createdById: userId, members: { create: { userId } } },
        include: INCLUDE,
      }));
    },
    update,
    archive: (id) => update(id, { status: 'archived' }),
    async videos() {
      ensureDb();
      const videos = await db.project.findMany({
        where: { kind: { in: CONTENT_KINDS } },
        select: { id: true, name: true, kind: true, campaignId: true },
        orderBy: { updatedAt: 'desc' },
      });
      return { videos };
    },
    async link(id, projectId) {
      await find(id);
      const { count } = await db.project.updateMany({
        where: { id: projectId, kind: { in: CONTENT_KINDS } },
        data: { campaignId: id },
      });
      if (!count) throw new HttpError(404, 'المحتوى مش موجود');
      return { ok: true };
    },
    async unlink(id, projectId) {
      await find(id);
      await db.project.updateMany({ where: { id: projectId, campaignId: id }, data: { campaignId: null } });
      return { ok: true };
    },
  };
}

module.exports = { createCampaignService };