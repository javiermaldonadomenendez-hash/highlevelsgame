import { kv } from '@vercel/kv';

const ALL_MEMBER_IDS = [1,6,9,10,11,12,13,14,15,16,20,21,22,23,24,25,26,27,28];

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  let body = req.body || {};
  if (typeof body === 'string') { try { body = JSON.parse(body); } catch(e) { body = {}; } }
  const { action, userId, weekKey, dayKey, monthKey, data } = 
    req.method === 'GET' ? req.query : body;

  try {
    if (req.method === 'POST') {
      if (action === 'saveKPI') {
        await kv.hset(`kpi:${userId}`, { [weekKey]: JSON.stringify(data) });
        return res.json({ ok: true });
      }
      if (action === 'saveQuests') {
        await kv.hset(`quests:${userId}`, { [dayKey]: JSON.stringify(data) });
        return res.json({ ok: true });
      }
      if (action === 'saveMassnahmen') {
        await kv.hset(`massnahmen:${userId}`, { [dayKey]: JSON.stringify(data) });
        return res.json({ ok: true });
      }
      if (action === 'saveXP') {
        await kv.set(`xp:${userId}`, data.xp);
        await kv.set(`streak:${userId}`, JSON.stringify(data.streak));
        return res.json({ ok: true });
      }
      if (action === 'saveBWS') {
        await kv.hset(`bws:${userId}`, { [monthKey]: data });
        return res.json({ ok: true });
      }
    }

    if (req.method === 'GET') {
      if (action === 'getUser') {
        const kpiData = await kv.hgetall(`kpi:${userId}`) || {};
        const questData = await kv.hgetall(`quests:${userId}`) || {};
        const massData = await kv.hgetall(`massnahmen:${userId}`) || {};
        const bwsData = await kv.hgetall(`bws:${userId}`) || {};
        const xp = await kv.get(`xp:${userId}`) || 0;
        const streak = await kv.get(`streak:${userId}`) || '{"count":0,"lastDay":""}';
        return res.json({ kpi: kpiData, quests: questData, massnahmen: massData, bws: bwsData, xp, streak });
      }
      if (action === 'getAll') {
        const result = {};
        for (const uid of ALL_MEMBER_IDS) {
          const kpiData = await kv.hgetall(`kpi:${uid}`) || {};
          const questData = await kv.hgetall(`quests:${uid}`) || {};
          const bwsData = await kv.hgetall(`bws:${uid}`) || {};
          const xp = await kv.get(`xp:${uid}`) || 0;
          const streak = await kv.get(`streak:${uid}`) || '{"count":0,"lastDay":""}';
          result[uid] = { kpi: kpiData, quests: questData, bws: bwsData, xp, streak };
        }
        return res.json(result);
      }
    }
  } catch (e) {
    return res.status(500).json({ error: e.message });
  }

  return res.status(400).json({ error: 'Unknown action' });
}
