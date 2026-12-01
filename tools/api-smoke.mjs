/*
 * فحص واجهة الـAPI المحلية — لا يلمس بيانات المحادثات القائمة.
 * التشغيل: npm run smoke:api  (أو API_BASE=http://host:port npm run smoke:api)
 */
const BASE = (process.env.API_BASE || 'http://127.0.0.1:5199').replace(/\/$/, '');
let failed = 0;
const check = async (name, fn) => {
  try {
    await fn();
    console.log('PASS', name);
  } catch (e) {
    failed++;
    console.log('FAIL', name, '-', e.message);
  }
};
const json = async (res) => {
  const text = await res.text();
  try { return JSON.parse(text); } catch { throw new Error(`non-JSON ${res.status}: ${text.slice(0, 80)}`); }
};
const ok = async (res, want) => {
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  if (want && res.status !== want) throw new Error(`HTTP ${res.status}, wanted ${want}`);
  return res;
};

const cid = `c_smoke_${Date.now().toString(36)}`;
const mid = `m_smoke_${Date.now().toString(36)}`;

try {
  await check('health', async () => {
    const d = await json(await ok(await fetch(`${BASE}/api/health`)));
    if (d.ok !== true) throw new Error('ok !== true');
  });
  await check('models', async () => {
    const d = await json(await ok(await fetch(`${BASE}/api/models`)));
    if (!Array.isArray(d.data) || d.data.length === 0) throw new Error('empty model list');
  });
  await check('search', async () => {
    const d = await json(await ok(await fetch(`${BASE}/api/search?q=Tokyo`)));
    if (!Array.isArray(d.results) || d.results.length === 0) throw new Error('empty results');
    if (!d.results[0].url?.startsWith('https://')) throw new Error('missing source URL');
  });
  await check('account delete guard', async () => {
    const r = await fetch(`${BASE}/api/account`, { method: 'DELETE' });
    if (r.status !== 400) throw new Error(`HTTP ${r.status}, wanted 400 without confirmation`);
  });
  await check('conversation create', async () => {
    await ok(await fetch(`${BASE}/api/conversations`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: cid, title: 'API smoke' }),
    }), 201);
  });
  await check('message create', async () => {
    await ok(await fetch(`${BASE}/api/conversations/${cid}/messages`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: mid, role: 'assistant', content: 'smoke' }),
    }), 201);
  });
  await check('feedback patch', async () => {
    await ok(await fetch(`${BASE}/api/conversations/${cid}/messages/${mid}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ feedback: 'up' }),
    }));
    const state = await json(await ok(await fetch(`${BASE}/api/state`)));
    const conv = (state.conversations || []).find((c) => c.id === cid);
    const msg = conv?.messages?.find((m) => m.id === mid);
    if (msg?.feedback !== 'up') throw new Error('feedback was not persisted');
  });
  await check('variant patch', async () => {
    const variants = [{ content: 'first', createdAt: 1 }, { content: 'second', createdAt: 2 }];
    await ok(await fetch(`${BASE}/api/conversations/${cid}/messages/${mid}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ variants, variantIndex: 1 }),
    }));
    const state = await json(await ok(await fetch(`${BASE}/api/state`)));
    const msg = (state.conversations || []).find((c) => c.id === cid)?.messages?.find((m) => m.id === mid);
    if (msg?.variants?.length !== 2 || msg?.variantIndex !== 1) throw new Error('variants were not persisted');
  });
} finally {
  await fetch(`${BASE}/api/conversations/${cid}`, { method: 'DELETE' }).catch(() => {});
}
console.log(failed ? `\n${failed} check(s) failed` : '\nall checks passed');
process.exit(failed ? 1 : 0);
