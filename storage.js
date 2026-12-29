/* Ops Monitor storage for the self-hosted version.
   Keeps every record in this browser (localStorage) behind the same small
   database interface that the app uses. Nothing is sent to any server. */
(() => {
  const PRE = 'ops-db:', COLS = ['areas', 'tasks', 'days', 'settings'];
  const copy = x => JSON.parse(JSON.stringify(x));
  const read = c => { const t = localStorage.getItem(PRE + c); return t ? JSON.parse(t) : {}; };
  const listeners = [];
  const write = (c, v) => {
    try { localStorage.setItem(PRE + c, JSON.stringify(v)); }
    catch (e) { throw { code: 'quota_exceeded', message: String(e) }; }
    tell(c);
  };
  const tell = c => listeners.filter(l => l.c === c).forEach(l => l.run());
  const merge = (a, b) => {
    const o = { ...a };
    for (const k in b) o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k])
      ? merge(o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? o[k] : {}, b[k]) : b[k];
    return o;
  };
  const snap = (id, d) => ({ id, exists: d !== undefined, data: () => d === undefined ? undefined : copy(d), metadata: { fromCache: false, hasPendingWrites: false } });
  const OPS = { '>=': (a, b) => a >= b, '<=': (a, b) => a <= b, '==': (a, b) => a === b };
  const query = (c, tests) => ({
    where: (f, op, v) => query(c, [...tests, d => OPS[op](d[f], v)]),
    onSnapshot(next) {
      const run = () => next({ docs: Object.entries(read(c)).filter(([, d]) => tests.every(t => t(d))).map(([id, d]) => snap(id, d)), metadata: { fromCache: false, hasPendingWrites: false } });
      const l = { c, run }; listeners.push(l); setTimeout(run);
      return () => listeners.splice(listeners.indexOf(l), 1);
    }
  });
  const db = {
    collection: c => query(c, []),
    doc(path) {
      const [c, id] = path.split('/');
      return {
        id, path,
        get: async () => snap(id, read(c)[id]),
        set: async d => write(c, { ...read(c), [id]: copy(d) }),
        update: async d => { const all = read(c); if (!all[id]) throw { code: 'invalid_argument', message: 'No such record' }; write(c, { ...all, [id]: merge(all[id], copy(d)) }); },
        delete: async () => { const all = read(c); delete all[id]; write(c, all); }
      };
    }
  };
  const downloads = {
    async save({ filename, data }) {
      const url = URL.createObjectURL(data instanceof Blob ? data : new Blob([data])), a = document.createElement('a');
      a.href = url; a.download = filename; document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
      return { status: 'saved' };
    }
  };
  // first visit: three empty lists to start from
  if (COLS.every(c => localStorage.getItem(PRE + c) === null)) localStorage.setItem(PRE + 'areas', JSON.stringify({
    reports: { name: 'Reports', color: '#64b5ff', rig: false, order: 1 },
    meetings: { name: 'Meetings', color: '#ff9db8', rig: false, order: 2 },
    mine: { name: 'My tasks', color: '#ffc24d', rig: false, order: 3 }
  }));
  // keep two open tabs in step
  addEventListener('storage', e => { if (e.key?.startsWith(PRE)) tell(e.key.slice(PRE.length)); });
  navigator.storage?.persist?.();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));

  window.claude = { use: async n => ({ db, downloads })[n] || null };
  window.opsBackup = {
    dump: () => ({ app: 'ops-monitor', version: 1, saved: new Date().toISOString(), data: Object.fromEntries(COLS.map(c => [c, read(c)])) }),
    load(b) {
      const ok = x => x && typeof x === 'object' && !Array.isArray(x);
      if (b?.app !== 'ops-monitor' || !ok(b.data) || !ok(b.data.areas) || !ok(b.data.tasks)) throw new Error('Not an Ops Monitor backup');
      for (const c of COLS) write(c, ok(b.data[c]) ? b.data[c] : {});
    }
  };
})();
