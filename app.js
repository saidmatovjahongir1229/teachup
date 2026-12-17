/* TeachUp — asosiy ilova kodi */
{
const CFG = window.TEACHUP_CONFIG || {};
const LIVE = !!(CFG.SUPABASE_URL && CFG.SUPABASE_ANON_KEY && window.supabase);
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };
const nowIso = () => new Date().toISOString();
const fmtD = s => { if (!s) return '—'; const d = new Date(s.length === 10 ? s + 'T00:00:00' : s); return pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.' + d.getFullYear(); };
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 3200); };
const errMsg = e => { const m = (e && (e.message || e.error_description)) || String(e);
  if (/Invalid login/i.test(m)) return "E-pochta yoki parol noto'g'ri";
  if (/already registered|already been registered/i.test(m)) return "Bu e-pochta allaqachon ro'yxatdan o'tgan";
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "Server bilan aloqa yo'q. Internetni yoki config.js sozlamasini tekshiring";
  if (/Email not confirmed/i.test(m)) return "E-pochtangizni tasdiqlang: pochtangizga xat yuborilgan";
  return m; };
const DEF_SET = { low: 50, high: 75, simLow: 15, simN: 10, dLow: 2, dN: 1, ai: 5, reopen: '', prompt: '' };
const CRITK = CRIT.map(c => c[0]);

const IC = {
 home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/></svg>',
 diag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/></svg>',
 mod:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 5.5C5.5 4 9 4 12 6c3-2 6.5-2 9-.5V19c-2.5-1.5-6-1.5-9 .5-3-2-6.5-2-9-.5z"/><path d="M12 6v13.5"/></svg>',
 sim:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20l4-4 4 4M7 9h6M7 12h9"/></svg>',
 diary:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M6 3v18M10 8h5M10 12h5M3.5 7h3M3.5 12h3M3.5 17h3"/></svg>',
 port:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/></svg>',
 group:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.4-5.5 6.5-5.5s5.7 2 6.5 5.5"/><circle cx="17" cy="9" r="2.5"/><path d="M17 14.5c2.2.2 3.8 1.8 4.5 4.5"/></svg>',
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12l5 5L20 6"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
 user:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.2-6 8-6s7 2 8 6"/></svg>',
 star:'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.5L12 17l-5.9 3.3 1.3-6.5L2.5 9.3l6.6-.8z"/></svg>'
};

/* ================= DEMO AI ================= */
function demoScore(ans) {
  const all = ans.join(' ').toLowerCase(), avg = all.length / Math.max(ans.length, 1);
  const c = re => (all.match(re) || []).length;
  const cl = v => Math.max(0, Math.min(4, Math.round(v)));
  const b = { chuqurlik: cl(avg / 90), tajriba: cl(c(/\d|sinf|o'quvchi|darsda|amaliyot/g) / 3), tanqidiy: cl(c(/xato|qiyin|bo'lmadi|zaif|kamchilik|yaxshilash/g)), reja: cl(c(/keyingi|reja|qilaman|maqsad|harakat/g)), savodxonlik: cl(1 + c(/metod|refleksiya|motivatsiya|interfaol|baholash|kompeten|keys|klaster|differensial/g) / 2) };
  const w = Object.entries(b).sort((x, y) => x[1] - y[1]);
  const nm = k => CRIT.find(x => x[0] === k)[1];
  return { b, r: { kuchli_tomonlar: `«${nm(w[4][0])}» mezoni bo'yicha javoblaringiz yaxshi chiqqan.`, yaxshilash: `«${nm(w[0][0])}» mezonini kuchaytiring: javoblaringizga aniq sabab, misol va keyingi qadamlarni qo'shing.`, keyingi_qadam: "M5 modulidagi «Refleksiya turlari» mavzusini o'qing.", savollar_izohi: ans.map(a => a.length < 120 ? "Javob qisqa — sababini kengroq yozing." : "Yaxshi yoritilgan, aniq misol qo'shsangiz yanada kuchli bo'ladi.") } };
}

/* ================= SUPABASE ADAPTERI ================= */
function liveAPI() {
  const sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_ANON_KEY);
  const ok = ({ data, error }) => { if (error) throw error; return data; };
  return {
    mode: 'live',
    async session() { const { data } = await sb.auth.getSession(); return data.session?.user?.id || null; },
    async signUp(email, pass, meta) { const { data, error } = await sb.auth.signUp({ email, password: pass, options: { data: meta } }); if (error) throw error; return !!data.session; },
    async signIn(email, pass) { ok(await sb.auth.signInWithPassword({ email, password: pass })); },
    async signOut() { await sb.auth.signOut(); },
    async reset(email) { ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
    async updatePass(p) { ok(await sb.auth.updateUser({ password: p })); },
    onRecovery(cb) { sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') cb(); }); },
    async groups() { return ok(await sb.from('groups').select('*').order('name')); },
    async me() { const { data: { user } } = await sb.auth.getUser(); const p = ok(await sb.from('profiles').select('*').eq('id', user.id).single()); return { ...p, email: user.email }; },
    async settings() { const r = ok(await sb.from('settings').select('data').eq('id', 1).maybeSingle()); return r?.data || {}; },
    async saveSettings(d) { ok(await sb.from('settings').update({ data: d }).eq('id', 1)); },
    async load(uid) {
      const q = t => sb.from(t).select('*').eq('user_id', uid);
      const [a, t, s, d] = await Promise.all([q('attempts').order('created_at'), q('topic_progress'), q('sim_results'), q('diary').order('created_at')]);
      return { attempts: ok(a), topics: ok(t), sims: ok(s), diary: ok(d) };
    },
    async loadAll() {
      const g = t => sb.from(t).select('*');
      const [p, a, t, s, d] = await Promise.all([g('profiles'), g('attempts').order('created_at'), g('topic_progress'), g('sim_results'), g('diary').order('created_at')]);
      return { profiles: ok(p), attempts: ok(a), topics: ok(t), sims: ok(s), diary: ok(d) };
    },
    async addAttempt(answers, pct) { return ok(await sb.from('attempts').insert({ answers, pct }).select().single()); },
    async saveTopic(row) { return ok(await sb.from('topic_progress').upsert(row).select().single()); },
    async addSim(row) { const r = await sb.from('sim_results').insert(row).select().single(); if (r.error && r.error.code === '23505') return null; return ok(r); },
    async addDiary(type, answers) { return ok(await sb.from('diary').insert({ type, answers }).select().single()); },
    async score(id) { const { error } = await sb.functions.invoke('baholash', { body: { id } }); const row = ok(await sb.from('diary').select('*').eq('id', id).single()); return { row, error }; },
    async teacherScore(id, score, note) { ok(await sb.from('diary').update({ teacher_score: score, teacher_note: note }).eq('id', id)); },
    async saveProfile(uid, patch) { ok(await sb.from('profiles').update(patch).eq('id', uid)); },
    async addGroup(name, kind) { ok(await sb.from('groups').insert({ name, kind })); },
    async setGroupKind(id, kind) { ok(await sb.from('groups').update({ kind }).eq('id', id)); }
  };
}

/* ================= DEMO ADAPTERI (brauzerda) ================= */
function seedDemo() {
  let seq = 100, r = 7;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const ago = d => new Date(Date.now() - d * 864e5).toISOString();
  const D = { v: 1, seq, session: null, settings: { ...DEF_SET }, groups: [{ id: 1, name: 'PB-21', kind: 'tajriba' }, { id: 2, name: 'PB-22', kind: 'tajriba' }, { id: 3, name: 'PB-23', kind: 'nazorat' }], users: [], profiles: [], attempts: [], topics: [], sims: [], diary: [] };
  const add = (email, name, role, gid) => { const id = 'u' + (++D.seq); D.users.push({ id, email, pass: 'demo1234' }); D.profiles.push({ id, full_name: name, role, group_id: gid, otm: "Toshkent davlat pedagogika universiteti", faculty: "Boshlang'ich ta'lim", course: 2, consent: true, about: '', best_diary: [], created_at: ago(95) }); return id; };
  const m = add('talaba@demo.uz', 'Rahimova Malika', 'talaba', 1);
  add('ustoz@demo.uz', 'Qodirova Nargiza', 'oqituvchi', null);
  add('admin@demo.uz', 'Administrator', 'admin', null);
  D.profiles[0].about = "Bolaligimdan ukalarimga dars tushuntirishni yaxshi ko'rardim. Har bir bolaning qiziqishini topa oladigan ustoz bo'lishni maqsad qilganman.";
  D.attempts.push({ id: ++D.seq, user_id: m, answers: {}, pct: { mot: 66, kog: 44, fao: 53, ref: 31 }, created_at: ago(90) });
  [0, 1, 2, 3].forEach(j => D.topics.push({ user_id: m, topic_key: 'M1-' + j, passed: true, best_score: 80, tries: 1, retry_at: null }));
  const dqs = t => DQ[t].map(q => ({ q, a: "Namunaviy javob: darsda guruh ishini tashkil qildim, o'quvchilar faol bo'ldi, lekin vaqtni to'g'ri taqsimlay olmadim. Keyingi darsda har bosqichga aniq vaqt belgilayman." }));
  [["Modul/darsdan keyin", 72, { chuqurlik: 2, tajriba: 1, tanqidiy: 2, reja: 1, savodxonlik: 3 }, null], ["Haftalik refleksiya", 51, { chuqurlik: 2, tajriba: 3, tanqidiy: 2, reja: 2, savodxonlik: 3 }, 13], ["Pedagogik amaliyotdan keyin", 23, { chuqurlik: 3, tajriba: 3, tanqidiy: 3, reja: 3, savodxonlik: 3 }, null]].forEach(([t, d, b, ts]) =>
    D.diary.push({ id: ++D.seq, user_id: m, type: t, answers: dqs(t), status: 'baholandi', scores: b, total: Object.values(b).reduce((x, y) => x + y, 0), feedback: { kuchli_tomonlar: "Amaliyotdagi aniq vaziyatni tasvirlab, o'quvchilar munosabatini kuzatgansiz.", yaxshilash: "2-savol javobida nima uchun shunday bo'lganini chuqurroq tahlil qiling.", keyingi_qadam: "M5 modulidagi «Refleksiya turlari» mavzusini o'qing.", savollar_izohi: [] }, model: 'demo', teacher_score: ts, teacher_note: ts ? "Yaxshi tahlil, rejangizni aniqroq yozing." : null, created_at: ago(d) }));
  const names = ["Aliyev Sardorbek", "Karimova Dilnoza", "Tursunov Javohir", "Yusupova Madina", "Ergashev Bekzod", "Xasanova Nodira", "Rasulov Otabek", "Mirzayeva Shahzoda", "Qosimov Azizbek"];
  names.forEach((n, i) => {
    const gid = i < 6 ? (i % 2 ? 2 : 1) : 3;
    const id = add('t' + i + '@demo.uz', n, 'talaba', gid);
    const base = () => Math.round(25 + rnd() * 45);
    const p1 = { mot: base(), kog: base(), fao: base(), ref: base() };
    D.attempts.push({ id: ++D.seq, user_id: id, answers: {}, pct: p1, created_at: ago(88 - i) });
    if (i % 3 !== 2) { const g = gid === 3 ? 4 : 14; const p2 = {}; for (const k in p1) p2[k] = Math.min(100, p1[k] + Math.round(rnd() * g + (gid === 3 ? -2 : 4))); D.attempts.push({ id: ++D.seq, user_id: id, answers: {}, pct: p2, created_at: ago(3 + i) }); }
    if (gid !== 3) {
      const nt = Math.round(rnd() * 12); let c = 0; MODS.forEach(mm => mm.t.forEach((_, j) => { if (c++ < nt) D.topics.push({ user_id: id, topic_key: mm.id + '-' + j, passed: true, best_score: 70 + Math.round(rnd() * 30), tries: 1 }); }));
      SCN.forEach(s => { if (rnd() > .35) D.sims.push({ user_id: id, scenario_id: s.id, points: Math.round(rnd() * 2) * s.steps.length, max_points: 2 * s.steps.length, created_at: ago(20) }); });
      const nd = 1 + Math.round(rnd() * 3); for (let k = 0; k < nd; k++) { const b = {}; CRITK.forEach(c2 => b[c2] = Math.round(1 + rnd() * 3)); D.diary.push({ id: ++D.seq, user_id: id, type: "Haftalik refleksiya", answers: dqs("Haftalik refleksiya"), status: 'baholandi', scores: b, total: Object.values(b).reduce((x, y) => x + y, 0), feedback: { kuchli_tomonlar: "Fikrlaringiz tushunarli.", yaxshilash: "Aniq misollar qo'shing.", keyingi_qadam: "M5 modulini o'qing.", savollar_izohi: [] }, model: 'demo', teacher_score: k ? null : 12, created_at: ago(40 - k * 9) }); }
    }
  });
  return D;
}
function localAPI() {
  const K = 'teachup-demo-v1'; let D;
  const save = () => { try { localStorage.setItem(K, JSON.stringify(D)); } catch (e) {} };
  try { D = JSON.parse(localStorage.getItem(K)); } catch (e) {}
  if (!D || !D.v) { D = seedDemo(); save(); }
  const nid = () => ++D.seq;
  const prof = id => D.profiles.find(p => p.id === id);
  return {
    mode: 'demo',
    reset() { D = seedDemo(); save(); },
    async session() { return D.session || null; },
    async demoAs(role) { D.session = D.profiles.find(p => p.role === role).id; save(); },
    async signUp(email, pass, meta) {
      if (D.users.some(u => u.email === email)) throw new Error("Bu e-pochta allaqachon ro'yxatdan o'tgan");
      const id = 'u' + nid(); D.users.push({ id, email, pass });
      D.profiles.push({ id, role: 'talaba', about: '', best_diary: [], created_at: nowIso(), full_name: meta.full_name, otm: meta.otm, faculty: meta.faculty, course: +meta.course || 1, group_id: meta.group_id ? +meta.group_id : null, consent: !!meta.consent });
      D.session = id; save(); return true;
    },
    async signIn(email, pass) { const u = D.users.find(u => u.email === email && u.pass === pass); if (!u) throw new Error("E-pochta yoki parol noto'g'ri"); D.session = u.id; save(); },
    async signOut() { D.session = null; save(); },
    async reset() {}, async updatePass() {}, onRecovery() {},
    async groups() { return D.groups.slice().sort((a, b) => a.name.localeCompare(b.name)); },
    async me() { const u = D.users.find(u => u.id === D.session); return { ...prof(D.session), email: u.email }; },
    async settings() { return D.settings; },
    async saveSettings(d) { D.settings = d; save(); },
    async load(uid) { const f = t => D[t].filter(r => r.user_id === uid); return { attempts: f('attempts'), topics: f('topics'), sims: f('sims'), diary: f('diary') }; },
    async loadAll() { return JSON.parse(JSON.stringify({ profiles: D.profiles, attempts: D.attempts, topics: D.topics, sims: D.sims, diary: D.diary })); },
    async addAttempt(answers, pct) { const r = { id: nid(), user_id: D.session, answers, pct, created_at: nowIso() }; D.attempts.push(r); save(); return r; },
    async saveTopic(row) { D.topics = D.topics.filter(t => !(t.user_id === row.user_id && t.topic_key === row.topic_key)); D.topics.push(row); save(); return row; },
    async addSim(row) { if (D.sims.some(s => s.user_id === row.user_id && s.scenario_id === row.scenario_id)) return null; row.created_at = nowIso(); D.sims.push(row); save(); return row; },
    async addDiary(type, answers) { const r = { id: nid(), user_id: D.session, type, answers, status: 'kutilmoqda', created_at: nowIso() }; D.diary.push(r); save(); return { ...r }; },
    async score(id) { await sleep(1200); const r = D.diary.find(x => x.id === id); const s = demoScore(r.answers.map(x => x.a)); Object.assign(r, { status: 'baholandi', scores: s.b, feedback: s.r, total: Object.values(s.b).reduce((a, b) => a + b, 0), model: 'demo' }); save(); return { row: { ...r } }; },
    async teacherScore(id, score, note) { Object.assign(D.diary.find(x => x.id === id), { teacher_score: score, teacher_note: note }); save(); },
    async saveProfile(uid, patch) { Object.assign(prof(uid), patch); save(); },
    async addGroup(name, kind) { if (D.groups.some(g => g.name === name)) throw new Error('Bunday guruh bor'); D.groups.push({ id: nid(), name, kind }); save(); },
    async setGroupKind(id, kind) { D.groups.find(g => g.id === id).kind = kind; save(); }
  };
}

/* ================= HOLAT ================= */
let API, ME = null, SET = { ...DEF_SET }, ST = null, ALL = null, GROUPS = [], tmp = {}, busy = false;
const lvl = p => p < SET.low ? 0 : p < SET.high ? 1 : 2;
const pill = p => `<span class="pill L${lvl(p)}">${LV[lvl(p)]}</span>`;
const idx = a => Math.round(COMP.reduce((s, c) => s + a.pct[c.k], 0) / 4);
const last = () => ST.attempts[ST.attempts.length - 1] || null;
const grp = id => GROUPS.find(g => g.id === id);
const isControl = () => ME && ME.role === 'talaba' && grp(ME.group_id)?.kind === 'nazorat';
const tDone = k => ST.topics.some(t => t.topic_key === k && t.passed);
const tRow = k => ST.topics.find(t => t.topic_key === k);
const modDone = m => m.t.every((_, j) => tDone(m.id + '-' + j));
const modPct = m => Math.round(m.t.filter((_, j) => tDone(m.id + '-' + j)).length / m.t.length * 100);
const simMap = () => Object.fromEntries(ST.sims.map(s => [s.scenario_id, s]));
const simScore = sims => { if (!sims.length) return null; return Math.round(sims.reduce((a, x) => a + x.points, 0) / sims.reduce((a, x) => a + x.max_points, 0) * 100); };
const dfin = d => d.teacher_score ?? d.total;
const simReq = () => last() && lvl(last().pct.fao) === 0 ? SET.simLow : SET.simN;
const diaryFreq = () => last() && lvl(last().pct.ref) === 0 ? SET.dLow : SET.dN;
function path() {
  const a = last();
  return MODS.map((m, i) => { const v = a ? Math.min(...m.c.map(c => a.pct[c])) : 60; return { ...m, i, v, L: a ? lvl(v) : 1 }; }).sort((x, y) => (x.L - y.L) || (x.i - y.i));
}
function progress() {
  if (!ST) return 0;
  const mods = MODS.reduce((a, m) => a + modPct(m), 0) / 5;
  const sim = Math.min(ST.sims.length / simReq(), 1) * 100;
  const dia = Math.min(ST.diary.length / 8, 1) * 100;
  return Math.round((ST.attempts.length ? 10 : 0) + mods * .5 + sim * .2 + dia * .2);
}
function badges() {
  return [["Diagnostika topshirildi", ST.attempts.length > 0], ["Birinchi refleksiya", ST.diary.length > 0], ["Birinchi modul", MODS.some(modDone)], ["3 ta vaziyat", ST.sims.length >= 3], ["10 ta vaziyat", ST.sims.length >= 10], ["Barcha modullar tugatildi", MODS.every(modDone)]];
}

/* radar */
function radar(atts) {
  const W = 320, H = 290, cx = 160, cy = 148, R = 105, n = 4;
  const pt = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [cx + Math.cos(a) * R * v / 100, cy + Math.sin(a) * R * v / 100]; };
  let g = '';
  [25, 50, 75, 100].forEach(l => { g += `<polygon points="${COMP.map((_, i) => pt(i, l).join(',')).join(' ')}" fill="none" stroke="var(--line)"/>`; });
  COMP.forEach((c, i) => { const [x, y] = pt(i, 100); g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/>`; const [lx, ly] = pt(i, 123); g += `<text x="${lx}" y="${ly + 4}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${c.n.split('-')[0]}</text>`; });
  const cols = ['var(--mut)', 'var(--green)'];
  atts.slice(-2).forEach((a, k, arr) => {
    const col = arr.length === 1 ? 'var(--navy)' : cols[k];
    g += `<polygon points="${COMP.map((c, i) => pt(i, a.pct[c.k]).join(',')).join(' ')}" fill="${col}" fill-opacity=".18" stroke="${col}" stroke-width="2.5"/>`;
    COMP.forEach((c, i) => { const [x, y] = pt(i, a.pct[c.k]); g += `<circle cx="${x}" cy="${y}" r="4" fill="${col}"/>`; });
  });
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" style="max-width:380px;display:block;margin:auto" role="img" aria-label="Kompetentlik radar diagrammasi">${g}</svg>`;
}
function radarLegend(atts) {
  if (atts.length < 2) return `<div class="legend"><span><i style="background:var(--navy)"></i>Kirish diagnostikasi, ${fmtD(atts[0].created_at)}</span></div>`;
  const a = atts.slice(-2);
  return `<div class="legend"><span><i style="background:var(--mut)"></i>${atts.length - 1}-urinish, ${fmtD(a[0].created_at)}</span><span><i style="background:var(--green)"></i>${atts.length}-urinish, ${fmtD(a[1].created_at)}</span></div>`;
}
const lcol = v => ['var(--red)', 'var(--yel)', 'var(--green)'][lvl(v)];
function compRows(atts) {
  const a = atts[atts.length - 1], prev = atts.length > 1 ? atts[atts.length - 2] : null;
  return COMP.map(c => { const v = a.pct[c.k]; const d = prev ? v - prev.pct[c.k] : null;
    return `<div style="margin:10px 0"><div class="row" style="justify-content:space-between"><span style="font-weight:600">${c.n}</span><span>${v}% ${pill(v)}${d !== null ? ` <span class="sm" style="color:${d >= 0 ? 'var(--green)' : 'var(--red)'}">${d >= 0 ? '+' : ''}${d}</span>` : ''}</span></div><div class="bar" style="margin-top:6px"><i style="width:${v}%;background:${lcol(v)}"></i></div></div>`; }).join('');
}

/* ================= NAVIGATSIYA ================= */
const NAV = {
  talaba: [['bosh', 'Bosh sahifa', 'home'], ['diagnostika', "O'zimni bilaman", 'diag'], ['modullar', "O'rganaman", 'mod'], ['simulyator', "Sinfda sinab ko'raman", 'sim'], ['kundalik', 'Kundaligim', 'diary'], ['portfolio', 'Portfoliom', 'port']],
  oqituvchi: [['guruh', 'Talabalar', 'group'], ['tekshirish', 'Tekshirish navbati', 'check']],
  admin: [['guruh', 'Talabalar', 'group'], ['tekshirish', 'Tekshirish', 'check'], ['sozlamalar', 'Sozlamalar', 'gear'], ['foydalanuvchilar', 'Foydalanuvchilar', 'user'], ['kontent', 'Kontent', 'mod']]
};
const navFor = () => { let n = NAV[ME.role] || NAV.talaba; if (isControl()) n = n.filter(x => ['bosh', 'diagnostika'].includes(x[0])); return n; };
const DEF = { talaba: 'bosh', oqituvchi: 'guruh', admin: 'guruh' };
function cur() {
  const h = location.hash.slice(1);
  if (!ME) return ['royxat', 'tiklash', 'yangiparol'].includes(h) ? h : 'kirish';
  if (h === 'yangiparol') return h;
  return navFor().some(n => n[0] === h) ? h : DEF[ME.role];
}
const V = {};

/* ================= KIRISH ================= */
const demoBox = () => API.mode === 'demo' ? `<div class="note" style="margin-top:16px"><b>Demo rejimi.</b> Ma'lumotlar faqat shu brauzerda saqlanadi. Tayyor akkauntlar (parol: demo1234):<div class="row" style="margin-top:10px"><button class="btn o" data-demo="talaba">Talaba</button><button class="btn o" data-demo="oqituvchi">O'qituvchi</button><button class="btn o" data-demo="admin">Administrator</button></div></div>` : '';
V.kirish = () => `<div class="auth"><div class="authside"><h1 style="color:#fff">O'zingni bil — o'rgan — sinab ko'r — o'sib bor</h1><p>Bo'lajak pedagoglarning shaxsiy kasbiy kompetentligini rivojlantirish platformasi</p></div>
<div class="card"><h2>Tizimga kirish</h2><form id="inF" novalidate><label for="l1">E-pochta</label><input id="l1" type="email" autocomplete="email" required><label for="l2">Parol</label><input id="l2" type="password" autocomplete="current-password" required><div class="err" id="inErr" hidden></div><button class="btn" style="width:100%;margin-top:16px">Kirish</button></form>
<div class="row" style="justify-content:space-between;margin-top:12px"><a href="#royxat">Ro'yxatdan o'tish</a><a href="#tiklash">Parolni unutdingizmi?</a></div>${demoBox()}</div></div>`;
V.royxat = () => `<div class="auth"><div class="authside"><h1 style="color:#fff">TeachUp'ga xush kelibsiz</h1><p>Ro'yxatdan o'tgach, avval «O'zimni bilaman» diagnostikasini topshirasiz. Shu natija asosida sizga individual o'quv yo'li tuziladi.</p></div>
<div class="card"><h2>Ro'yxatdan o'tish</h2><form id="regF" novalidate>
<label for="r1">Familiya, ism, otasining ismi</label><input id="r1" autocomplete="name" required>
<label for="r4">OTM</label><input id="r4" value="Toshkent davlat pedagogika universiteti">
<div class="two" style="gap:0 12px"><div><label for="r5">Fakultet / yo'nalish</label><input id="r5"></div><div><label for="r7">Kurs</label><select id="r7"><option>1</option><option>2</option><option>3</option><option>4</option></select></div></div>
<label for="r8">Guruh</label><select id="r8"><option value="">— tanlang —</option>${GROUPS.map(g => `<option value="${g.id}">${esc(g.name)}</option>`).join('')}</select>
<label for="r9">E-pochta</label><input id="r9" type="email" autocomplete="email" required>
<label for="r10">Parol (kamida 8 belgi)</label><input id="r10" type="password" autocomplete="new-password" required>
<label class="chk" style="margin-top:14px"><input type="checkbox" id="r11"> Shaxsga doir ma'lumotlarimdan ilmiy-tadqiqot maqsadida foydalanishga roziman. Kundalik javoblarim baholash uchun ism-familiyamsiz sun'iy intellekt xizmatiga yuborilishini bilaman.</label>
<div class="err" id="regErr" hidden></div><button class="btn g" style="width:100%;margin-top:16px">Ro'yxatdan o'tish</button></form>
<p style="text-align:center;margin-bottom:0"><a href="#kirish">Akkauntim bor — kirish</a></p></div></div>`;
V.tiklash = () => `<div class="auth"><div class="authside"><h1 style="color:#fff">Parolni tiklash</h1><p>E-pochtangizga parolni yangilash havolasi yuboriladi.</p></div><div class="card"><h2>Parolni tiklash</h2><form id="rsF" novalidate><label for="rs1">E-pochta</label><input id="rs1" type="email" required><div class="err" id="rsErr" hidden></div><button class="btn" style="width:100%;margin-top:16px">Havola yuborish</button></form><p style="text-align:center"><a href="#kirish">Orqaga</a></p></div></div>`;
V.yangiparol = () => `<div class="auth"><div class="authside"><h1 style="color:#fff">Yangi parol</h1></div><div class="card"><h2>Yangi parol o'rnating</h2><form id="npF" novalidate><label for="np1">Yangi parol (kamida 8 belgi)</label><input id="np1" type="password" autocomplete="new-password"><div class="err" id="npErr" hidden></div><button class="btn g" style="width:100%;margin-top:16px">Saqlash</button></form></div></div>`;

/* ================= TALABA: BOSH SAHIFA ================= */
V.bosh = () => {
  const a = last(), first = ME.full_name.split(' ')[1] || ME.full_name.split(' ')[0] || '';
  if (!a) return `<div class="welcome"><div style="opacity:.85">Xush kelibsiz,</div><h1 style="color:#fff;margin:0">${esc(first)}!</h1><p style="max-width:560px">Yo'lingizni boshlash uchun avval «O'zimni bilaman» diagnostikasini topshiring. Natijangiz asosida sizga individual o'quv yo'li tuziladi.</p><div><a class="btn g" href="#diagnostika" style="text-decoration:none;display:inline-block">Diagnostikani boshlash</a></div></div>`;
  if (isControl()) return `<div class="hero"><div class="welcome"><div style="opacity:.85">Xush kelibsiz,</div><h1 style="color:#fff;margin:0">${esc(first)}!</h1><p>Siz nazorat guruhidasiz. Yakuniy diagnostika ochilganda shu yerda xabar paydo bo'ladi.</p><div class="row" style="gap:20px"><div><div class="sm" style="opacity:.75">Kompetentlik indeksi</div><b style="font-size:22px">${idx(a)}%</b></div></div></div><div class="card"><h2>Kompetentlik pasporti</h2>${radar(ST.attempts)}${radarLegend(ST.attempts)}</div></div>`;
  const pr = progress(), pa = path(); let nextSet = false;
  const steps = pa.map(m => { const d = modDone(m); let cls = 'lock', st = 'Qulflangan';
    if (d) { cls = 'done'; st = 'Tugatildi'; } else if (!nextSet) { cls = 'next'; st = 'Navbatdagi · ' + modPct(m) + '%'; nextSet = true; }
    return `<div class="step ${cls}"><span class="n">${d ? '✓' : m.id.slice(1)}</span><div style="flex:1"><b>${m.id}. ${esc(m.n)}</b><div class="sm mut">${st}${m.L === 0 ? ' · <span class="pill L0">Tavsiya etiladi</span>' : ''}${m.L === 2 && !d ? " · testni topshirib o'tkazish mumkin" : ''}</div></div>${cls === 'next' ? `<a class="btn" href="#modullar" style="text-decoration:none">Davom</a>` : ''}</div>`; }).join('');
  const ld = ST.diary.filter(d => d.status === 'baholandi').pop(); const ss = simScore(ST.sims);
  const secs = [['diagnostika', "O'zimni bilaman", 'diag', `${ST.attempts.length} marta topshirilgan`], ['modullar', "O'rganaman", 'mod', `${MODS.filter(modDone).length}/5 modul`], ['simulyator', "Sinfda sinab ko'raman", 'sim', `${ST.sims.length}/${simReq()} vaziyat`], ['kundalik', 'Kundaligim', 'diary', `${ST.diary.length} ta yozuv`], ['portfolio', 'Portfoliom', 'port', 'Natijalar va refleksiyalar']];
  return `<div class="hero"><div class="welcome"><div style="opacity:.85">Xush kelibsiz,</div><h1 style="color:#fff;margin:0">${esc(first)}!</h1>
   <div class="row" style="align-items:flex-end;gap:14px"><span class="big">${pr}%</span><span style="padding-bottom:10px">yo'lingiz bosib o'tildi</span></div><div class="bar"><i style="width:${pr}%"></i></div>
   <div class="row" style="gap:20px;margin-top:6px"><div><div class="sm" style="opacity:.75">Kompetentlik indeksi</div><b style="font-size:22px">${idx(a)}%</b></div><div><div class="sm" style="opacity:.75">Simulyator</div><b style="font-size:22px">${ss ?? '—'}${ss !== null ? '%' : ''}</b></div><div><div class="sm" style="opacity:.75">Kundalik</div><b style="font-size:22px">${ld ? Math.round(dfin(ld) / 20 * 100) + '%' : '—'}</b></div></div>
   <div class="sm" style="opacity:.8;margin-top:auto">Kundalik bo'yicha reja: haftasiga ${diaryFreq()} marta yozish</div></div>
  <div class="card"><h2>Kompetentlik pasporti</h2>${radar(ST.attempts)}${radarLegend(ST.attempts)}</div></div>
 <div class="two" style="margin-top:16px"><div class="card"><h2>Mening yo'lim</h2><p class="sm mut" style="margin-top:0">Diagnostika natijangiz asosida tuzilgan modullar tartibi</p><div class="path">${steps}</div></div>
  <div class="card"><h2>Komponentlar</h2>${compRows(ST.attempts)}<h3 style="margin-top:18px">Nishonlar</h3><div class="badges">${badges().map(([n, on]) => `<span class="bdg ${on ? '' : 'off'}">${on ? IC.star : ''}${n}</span>`).join('')}</div></div></div>
 <h2 style="margin-top:24px">Bo'limlar</h2><div class="cards5">${secs.map(([h, n, i, s]) => `<a class="sec" href="#${h}"><span class="ico">${IC[i]}</span><b>${n}</b><span class="sm mut">${s}</span></a>`).join('')}</div>`;
};

/* ================= DIAGNOSTIKA ================= */
V.diagnostika = () => {
  if (tmp.dres) return diagResult();
  if (!tmp.diag) {
    const locked = ST.attempts.length && SET.reopen && today() < SET.reopen;
    return `<h1>O'zimni bilaman</h1><div class="two"><div class="card"><h2>Kompetentlik diagnostikasi</h2>
    <p>32 ta fikr: 4 komponent × 8 ta. Har bir fikrga qanchalik qo'shilishingizni 1 dan 5 gacha belgilang. To'g'ri yoki noto'g'ri javob yo'q — o'zingizga halol baho bering.</p><p class="sm mut">Taxminan 7–10 daqiqa. Savollar 4 sahifada.</p>
    ${locked ? `<div class="note">Qayta topshirish ${fmtD(SET.reopen)} dan ochiladi.</div>` : `<div class="row"><button class="btn g" id="startDiag">${ST.attempts.length ? 'Qayta topshirish' : 'Boshlash'}</button>${ST.attempts.length ? `<button class="btn o" id="showRes">Oxirgi natija</button>` : ''}</div>`}
    ${locked && ST.attempts.length ? `<button class="btn o" id="showRes" style="margin-top:12px">Oxirgi natija</button>` : ''}</div>
    <div class="card"><h2>Urinishlar tarixi</h2>${ST.attempts.length ? `<div class="scroll"><table><thead><tr><th>Sana</th>${COMP.map(c => `<th>${c.n.split('-')[0]}</th>`).join('')}<th>Indeks</th></tr></thead><tbody>${ST.attempts.map(a => `<tr><td>${fmtD(a.created_at)}</td>${COMP.map(c => `<td>${a.pct[c.k]}%</td>`).join('')}<td><b>${idx(a)}%</b></td></tr>`).join('')}</tbody></table></div>` : '<p class="mut">Hali topshirilmagan</p>'}</div></div>`;
  }
  const st = tmp.diag.step, c = COMP[st];
  return `<h1>O'zimni bilaman</h1><div class="card" style="max-width:860px"><div class="steps4">${COMP.map((_, i) => `<i class="${i <= st ? 'on' : ''}"></i>`).join('')}</div><p class="sm mut" style="margin:8px 0 0">${st + 1}-qadam / 4 · ${c.n} komponent</p>
  ${Q[c.k].map((q, i) => { const v = tmp.diag.ans[c.k + i]; return `<div class="q"><div style="font-weight:600">${st * 8 + i + 1}. ${q[0]}</div><div class="likert">${LIK.map((l, j) => `<button data-lk="${c.k + i}" data-v="${j + 1}" class="${v === j + 1 ? 'on' : ''}" aria-pressed="${v === j + 1}"><b>${l[0]}</b>${l[1]}</button>`).join('')}</div></div>`; }).join('')}
  <div class="err" id="dErr" hidden>Barcha savollarga javob bering</div>
  <div class="row" style="margin-top:16px;justify-content:space-between"><button class="btn o" id="dPrev" ${st ? '' : 'disabled'}>Orqaga</button><span class="row">${API.mode === 'demo' ? `<button class="btn o" id="dFill">Tasodifiy to'ldirish (demo)</button>` : ''}<button class="btn ${st === 3 ? 'g' : ''}" id="dNext">${st === 3 ? 'Yakunlash' : 'Keyingi'}</button></span></div></div>`;
};
function diagResult() {
  const a = last();
  return `<h1>Diagnostika natijasi</h1><div class="two"><div class="card">${radar(ST.attempts)}${radarLegend(ST.attempts)}<div class="row" style="justify-content:center;margin-top:10px"><span class="mut">Umumiy kompetentlik indeksi</span><b class="kpi">${idx(a)}%</b></div></div><div class="card">${compRows(ST.attempts)}</div></div>
  <div class="card" style="margin-top:16px"><h2>Tavsiyalar</h2>${COMP.map(c => `<p><span class="pill L${lvl(a.pct[c.k])}">${c.n}</span><br>${REC[c.k][lvl(a.pct[c.k])]}</p>`).join('')}
  <div class="row">${isControl() ? '' : `<a class="btn g" href="#bosh" style="text-decoration:none">Mening yo'limni ko'rish</a>`}<button class="btn o" id="backDiag">Diagnostika sahifasi</button></div></div>`;
}

/* ================= MODULLAR ================= */
V.modullar = () => {
  if (tmp.topic) return topicView();
  if (!last()) return `<h1>O'rganaman</h1><div class="card"><p>Modullar tartibi diagnostika natijangiz asosida tuziladi. Avval diagnostikadan o'ting.</p><a class="btn g" href="#diagnostika" style="text-decoration:none;display:inline-block">Diagnostika</a></div>`;
  const pa = path(); let nextSet = false;
  return `<h1>O'rganaman</h1><p class="mut" style="margin-top:0">Modullar siz uchun tuzilgan tartibda. Past darajadagi komponentlarga mos modullar boshida turadi.</p>
  <div class="grid">${pa.map(m => { const d = modDone(m); let open = d || m.L === 2; if (!d && !nextSet) { open = true; nextSet = true; }
    return `<div class="card" style="${open ? '' : 'opacity:.6'}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${m.id}. ${esc(m.n)}</h2><span>${m.L === 0 ? '<span class="pill L0">Tavsiya etiladi</span>' : m.L === 2 ? '<span class="pill L2">Yuqori daraja — testni darhol topshirish mumkin</span>' : ''} ${d ? '<span class="pill L2">Tugatildi</span>' : open ? '' : '<span class="pill" style="background:var(--bsoft)">Qulflangan</span>'}</span></div>
    <div class="row" style="margin:10px 0"><div class="bar" style="flex:1"><i style="width:${modPct(m)}%"></i></div><span class="sm">${modPct(m)}%</span></div>
    <div class="grid" style="gap:6px">${m.t.map((t, j) => { const k = m.id + '-' + j; const dn = tDone(k); const prevOk = j === 0 || tDone(m.id + '-' + (j - 1)) || m.L === 2; const can = open && (dn || prevOk);
      return `<button class="opt" style="margin:0;display:flex;gap:10px;align-items:center" data-topic="${m.id}|${j}" ${can ? '' : 'disabled'}><span class="tn ${dn ? 'ok' : ''}">${dn ? '✓' : j + 1}</span><span style="flex:1">${esc(t)}</span><span class="sm mut">${dn ? "O'tildi" : can ? 'Ochish' : 'Qulf'}</span></button>`; }).join('')}</div></div>`; }).join('')}</div>`;
};
function topicView() {
  const { m, j } = tmp.topic; const mod = MODS.find(x => x.id === m); const t = mod.t[j]; const k = m + '-' + j; const full = (m === 'M2' && j === 0);
  const tt = tmp.test; const tr = tRow(k); const wait = tr && !tr.passed && tr.retry_at && new Date(tr.retry_at) > new Date();
  return `<button class="btn o" id="backMods">← Modullar</button><p class="mut" style="margin:16px 0 4px">${m}. ${esc(mod.n)} · ${j + 1}-mavzu</p><h1>${esc(t)}</h1>
  ${full ? '' : `<div class="note" style="margin-bottom:16px">Bu mavzuning to'liq matni va videosi tadqiqotchi tomonidan qo'shiladi. Hozir «Keys-stadi metodi» namunasi asosidagi tuzilma ko'rsatilgan.</div>`}
  <div class="two"><div class="grid">
   <div class="card"><h3>Maqsad</h3><ul style="margin:0;padding-left:20px"><li>Keys-stadi metodining mohiyati va bosqichlarini tushuntirib bera oladi.</li><li>Fan mavzusi bo'yicha oddiy keys tuza oladi.</li><li>Keys bilan ishlash darsini tashkil qila oladi.</li></ul></div>
   <div class="card"><h3>Nazariy matn <span class="sm mut">· 6 daqiqa</span></h3><p><b>Keys-stadi</b> (ingl. <i>case study</i> — vaziyatni o'rganish) — o'quvchilar real yoki realga yaqin muammoli vaziyatni tahlil qilib, yechim topadigan interfaol metod.</p><p>Metodning kuchi shundaki, tayyor javob berilmaydi: o'quvchi ma'lumotni tahlil qiladi, muqobil yechimlarni solishtiradi va o'z tanlovini asoslaydi.</p><h3>Ish bosqichlari</h3>
   ${[["Tanishish", "Vaziyat matnini o'qish, asosiy faktlarni ajratish"], ["Muammoni aniqlash", "Asosiy va ikkilamchi muammolarni belgilash"], ["Yechimlar", "Guruhda bir nechta muqobil yechim taklif qilish"], ["Tanlov", "Eng maqbul yechimni tanlab, dalillar bilan asoslash"], ["Taqdimot va refleksiya", "Natijani himoya qilish, jarayonni tahlil qilish"]].map((s, i) => `<div class="row" style="align-items:flex-start;margin:8px 0;flex-wrap:nowrap"><span class="pill" style="background:var(--navy);color:#fff;flex:none">${i + 1}</span><div><b>${s[0]}</b> — ${s[1]}</div></div>`).join('')}</div>
   <div class="card"><h3>Video</h3><div style="aspect-ratio:16/9;border-radius:12px;background:var(--navy);display:grid;place-items:center;color:#fff;text-align:center;padding:16px"><div><svg width="60" height="60" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="29" fill="#ffffff22"/><path d="M24 19l17 11-17 11z" fill="#fff"/></svg><div class="sm" style="opacity:.8">Mavzu videosi (YouTube) shu yerda bo'ladi</div></div></div></div></div>
  <div class="grid" style="align-content:start">
   <div class="card"><h3>Glossariy</h3>${[["Keys", "O'quv maqsadida tayyorlangan muammoli vaziyat tavsifi"], ["Fasilitator", "Munozarani yo'naltiruvchi, lekin javob aytmaydigan o'qituvchi"], ["Muqobil yechim", "Bir muammoga taklif qilingan boshqa yo'l"]].map(g => `<p style="margin:6px 0"><b>${g[0]}</b> — ${g[1]}</p>`).join('')}</div>
   <div class="card"><h3>Amaliy topshiriq</h3><p class="sm">O'z fanigiz bo'yicha keys-stadi metodi asosida 15 daqiqalik dars bosqichini tuzing: vaziyat matni, savollar va kutilgan natija. Javobingizni «Kundaligim» bo'limida «Modul/darsdan keyin» yozuvi sifatida ham tahlil qiling.</p></div></div></div>
  ${tr && !tr.passed && tr.retry_at ? `<div class="card" style="margin-top:16px;border-color:var(--yel)"><h3>Qo'shimcha material</h3><p class="sm">Keysda <b>yagona to'g'ri javob bo'lmaydi</b>, muhimi — yechimni dalillar bilan asoslash. O'qituvchi javob aytmaydi, balki savollar bilan yo'naltiradi. «Klaster» — tushunchalarni bog'lab chizish, «aqliy hujum»da esa g'oyalar dastlab tanqid qilinmaydi.</p></div>` : ''}
  <div class="card" style="margin-top:16px" id="testCard"><h2>Mini-test</h2>
  ${tDone(k) && !tt ? `<p><span class="pill L2">O'tildi</span> Eng yaxshi natija: ${tr.best_score}%</p>` : ''}
  ${!tt && !tDone(k) ? (wait ? `<p>Testni qayta topshirish ${new Date(tr.retry_at).toLocaleTimeString('uz', { hour: '2-digit', minute: '2-digit' })} dan keyin ochiladi (1 soatlik tanaffus).</p>${API.mode === 'demo' ? `<button class="btn o" id="skipWait">Demo: kutishni o'tkazib yuborish</button>` : ''}` : `<p>10 ta savol, har birida bitta to'g'ri javob. O'tish chegarasi — 70%. Savollar va variantlar har safar aralashtiriladi.</p><button class="btn g" id="startTest">Testni boshlash</button>`) : ''}
  ${tt ? testBody() : ''}</div>`;
}
function testBody() {
  const tt = tmp.test;
  if (tt.done) { const okk = tt.score >= 70; return `<p class="kpi" style="color:${okk ? 'var(--green)' : 'var(--red)'}">${tt.score}%</p><p>${okk ? 'Tabriklaymiz! Keyingi mavzu ochildi.' : "70% ga yetmadi. Qo'shimcha material ochildi, 1 soatdan keyin qayta topshirishingiz mumkin."}</p><button class="btn" id="testClose">Davom etish</button>`; }
  const q = tt.qs[tt.i];
  return `<p class="sm mut">${tt.i + 1} / 10</p><div class="bar" style="margin-bottom:12px"><i style="width:${tt.i * 10}%"></i></div><h3>${q.q}</h3>${q.o.map((o, j) => `<button class="opt ${tt.sel === j ? 'pick' : ''}" data-ans="${j}">${o.t}</button>`).join('')}<div class="row" style="margin-top:14px;justify-content:flex-end"><button class="btn" id="tNext" ${tt.sel == null ? 'disabled' : ''}>${tt.i === 9 ? 'Yakunlash' : 'Keyingi'}</button></div>`;
}

/* ================= SIMULYATOR ================= */
V.simulyator = () => {
  if (tmp.sc) return scView();
  const sm = simMap(); const cats = [...new Set(SCN.map(s => s.cat))]; const sc = simScore(ST.sims), req = simReq();
  return `<h1>Sinfda sinab ko'raman</h1><div class="two"><div class="card"><div class="row" style="gap:28px"><div><div class="sm mut">Simulyator ko'rsatkichi</div><div class="kpi">${sc ?? '—'}${sc !== null ? '%' : ''}</div></div><div><div class="sm mut">Majburiy vaziyatlar</div><div class="kpi">${ST.sims.length}/${req}</div></div></div>
   <p class="sm mut">${last() ? `Faoliyatli komponentingiz ${LV[lvl(last().pct.fao)]} bo'lgani uchun ${req} ta vaziyat majburiy. ` : ''}Statistikaga faqat birinchi urinish yoziladi.</p></div>
  <div class="card"><h3>Toifalar bo'yicha natija</h3>${cats.map(c => { const rs = SCN.filter(s => s.cat === c && sm[s.id]).map(s => sm[s.id]); const p = simScore(rs);
    return `<div class="crit"><span>${c}</span><div class="bar"><i style="width:${p ?? 0}%;background:${p === null ? 'transparent' : lcol(p)}"></i></div><b>${p === null ? '—' : p + '%'}</b></div>`; }).join('')}</div></div>
  <p class="sm mut" style="margin:18px 0 8px">Hozircha ${SCN.length} ta vaziyat. Yangi vaziyatlar content.js fayliga qo'shiladi.</p>
  <div class="cards5" style="grid-template-columns:repeat(auto-fill,minmax(240px,1fr))">${SCN.map(s => `<button class="sec" style="text-align:left;font:inherit;cursor:pointer" data-sc="${s.id}"><span class="row" style="justify-content:space-between;width:100%"><span class="pill" style="background:var(--bsoft)">${s.cat}</span><span class="sm mut">${s.lv}${s.steps.length > 1 ? ' · tarmoqlanuvchi' : ''}</span></span><b style="font-size:17px">${s.t}</b><span class="sm ${sm[s.id] ? '' : 'mut'}" style="margin-top:auto">${sm[s.id] ? `Natija: ${sm[s.id].points}/${sm[s.id].max_points} ball` : "Hali o'ynalmagan"}</span></button>`).join('')}</div>`;
};
function scView() {
  const s = SCN.find(x => x.id === tmp.sc.id), st = s.steps[tmp.sc.step], ch = tmp.sc.ch;
  return `<button class="btn o" id="backSim">← Vaziyatlar</button><div class="scene" style="margin-top:16px">
  <svg viewBox="0 0 800 170" width="100%" style="display:block" aria-hidden="true"><rect width="800" height="170" fill="#0c2150"/><rect x="40" y="18" width="360" height="104" rx="6" fill="#1d4d3a" stroke="#8a6a3d" stroke-width="7"/><text x="62" y="62" fill="#e8f5ee" font-size="22" font-family="Manrope,sans-serif" font-weight="700">${s.cat}</text><text x="62" y="92" fill="#b9dcc8" font-size="16" font-family="Inter,sans-serif">${tmp.sc.step + 1}-bosqich · ${s.lv}</text><rect x="0" y="140" width="800" height="30" fill="#0a1a40"/>
  ${[470, 560, 650, 740].map((x, i) => `<rect x="${x - 34}" y="112" width="68" height="10" rx="2" fill="#8a6a3d"/><rect x="${x - 28}" y="122" width="6" height="22" fill="#6b5230"/><rect x="${x + 22}" y="122" width="6" height="22" fill="#6b5230"/><circle cx="${x}" cy="${78 + (i % 2) * 4}" r="15" fill="${['#f2c49b', '#d9a47a', '#f0b98c', '#c98e63'][i]}"/><path d="M${x - 22} 112c0-18 10-24 22-24s22 6 22 24z" fill="${['#2f5bd3', '#1d9a58', '#d33b3b', '#d99a00'][i]}"/>`).join('')}</svg>
  <div class="txt"><h2 style="color:#fff">${s.t}</h2>${st.txt}</div></div>
  <div class="card" style="margin-top:16px"><h3>Siz nima qilasiz?</h3>
  ${st.o.map((o, j) => `<button class="opt ${ch == null ? '' : j === ch ? (o.p === 2 ? 'ok' : o.p === 0 ? 'no' : 'pick') : ''}" data-opt="${j}" ${ch != null ? 'disabled' : ''}>${o.a}</button>`).join('')}
  ${ch != null ? (() => { const o = st.o[ch]; return `<div class="cons"><b>Oqibat:</b> ${o.r}</div><div class="cons" style="border-color:${['var(--red)', 'var(--yel)', 'var(--green)'][o.p]}"><b>Pedagogik izoh:</b> ${o.e} <span class="pill L${o.p}">${o.p} ball</span></div>
   <div class="row" style="margin-top:14px;justify-content:flex-end">${o.next ? `<button class="btn" id="scNext">Vaziyat davom etadi →</button>` : `<button class="btn o" id="scAgain">Qayta o'ynash</button><button class="btn g" id="scDone">Keyingi vaziyat</button>`}</div>`; })() : ''}</div>`;
}

/* ================= KUNDALIK ================= */
V.kundalik = () => {
  if (tmp.dv) return diaryShow(tmp.dv);
  if (tmp.dn) return diaryNew();
  const used = ST.diary.filter(d => Date.now() - new Date(d.created_at) < 864e5).length;
  return `<h1>Kundaligim</h1><div class="two"><div class="card"><div class="row" style="justify-content:space-between"><h2 style="margin:0">Refleksiya dinamikasi</h2><button class="btn g" id="newEntry">Yangi yozuv</button></div><div style="margin-top:12px">${lineChart()}</div><p class="sm mut">Oxirgi 24 soatda ${used}/${SET.ai} ta yozuv · reja: haftasiga ${diaryFreq()} marta</p></div>
  <div class="card"><h2>Barcha yozuvlar</h2>${ST.diary.length ? `<table class="stack"><thead><tr><th>Sana</th><th>Turi</th><th>Ball</th><th></th></tr></thead><tbody>${ST.diary.slice().reverse().map(d => `<tr><td>${fmtD(d.created_at)}</td><td>${esc(d.type)}</td><td>${d.status === 'baholandi' ? `<b>${dfin(d)}/20</b> ${d.teacher_score != null ? "<span class='sm mut'>(o'qituvchi)</span>" : ''}` : `<span class="pill L1">${d.status}</span>`}</td><td><button class="btn o sm2" data-dv="${d.id}">Ochish</button></td></tr>`).join('')}</tbody></table>` : '<p class="mut">Hali yozuv yo\'q. Birinchi refleksiyangizni yozing.</p>'}</div></div>`;
};
function lineChart() {
  const d = ST.diary.filter(x => x.status === 'baholandi'); if (!d.length) return '<p class="mut">Baholangan yozuvlar paydo bo\'lganda grafik chiziladi</p>';
  const W = 600, H = 200, pl = 34, pr = 16, pt = 18, pb = 30;
  const x = i => d.length === 1 ? W / 2 : pl + i * (W - pl - pr) / (d.length - 1), y = v => pt + (1 - v / 20) * (H - pt - pb);
  let g = [0, 10, 20].map(v => `<line x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end" font-size="12" fill="var(--mut)">${v}</text>`).join('');
  g += `<polyline points="${d.map((e, i) => x(i) + ',' + y(dfin(e))).join(' ')}" fill="none" stroke="var(--green)" stroke-width="3"/>`;
  g += d.map((e, i) => `<circle cx="${x(i)}" cy="${y(dfin(e))}" r="5" fill="var(--green)"/><text x="${x(i)}" y="${y(dfin(e)) - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ink)">${dfin(e)}</text><text x="${x(i)}" y="${H - 8}" text-anchor="middle" font-size="12" fill="var(--mut)">${fmtD(e.created_at).slice(0, 5)}</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Kundalik ballari grafigi">${g}</svg>`;
}
const draftKey = t => 'teachup-draft-' + ME.id + '-' + t;
function diaryNew() {
  const type = tmp.dn.type, qs = DQ[type]; let dr = []; try { dr = JSON.parse(localStorage.getItem(draftKey(type))) || []; } catch (e) {}
  return `<button class="btn o" id="backDiary">← Kundalik</button><h1 style="margin-top:16px">Yangi yozuv</h1><div class="card" style="max-width:860px">
  <div class="tabs">${Object.keys(DQ).map(t => `<button data-dtype="${t}" class="${t === type ? 'on' : ''}">${t}</button>`).join('')}</div>
  ${qs.map((q, i) => `<label for="da${i}">${i + 1}. ${q}</label><textarea id="da${i}" data-di="${i}">${esc(dr[i] || '')}</textarea><div class="sm" id="dc${i}"></div>`).join('')}
  <label class="chk" style="margin-top:16px"><input type="checkbox" id="selfW"> Javoblarni o'zim yozdim</label>
  <div class="note" style="margin-top:14px">Javoblaringiz baholash uchun sun'iy intellekt xizmatiga yuboriladi. Ism-familiyangiz yuborilmaydi. O'quvchilarning haqiqiy ism-familiyasini yozmang.</div>
  <div class="err" id="dnErr" hidden></div><div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn o" id="saveDraft">Qoralama sifatida saqlash</button><button class="btn g" id="sendEntry">Yuborish va baholash</button></div></div>`;
}
function diaryResultCard(d, staffView) {
  if (d.status === 'kutilmoqda') return `<div class="card"><h2>Baholanmoqda…</h2><p class="mut">Sun'iy intellekt javoblaringizni tahlil qilmoqda. Bu 10–30 soniya davom etadi.</p><div class="bar"><i class="indet"></i></div></div>`;
  if (d.status === 'xato') return `<div class="card" style="border-color:var(--yel)"><h2>Baholash vaqtincha ishlamayapti</h2><p>Yozuvingiz saqlandi. Keyinroq baho chiqadi.</p><button class="btn" data-rescore="${d.id}">Qayta baholash</button></div>`;
  const s = d.total, p = Math.round(s / 20 * 100); const L = p < 50 ? 0 : p < 75 ? 1 : 2; const r = d.feedback || {};
  return `${d.model === 'demo' && !staffView ? `<div class="note" style="margin-bottom:16px">Demo rejimi: baho oddiy qoidalar bilan namunaviy hisoblandi. Supabase va Gemini ulanganda baho haqiqiy AI tomonidan qo'yiladi.</div>` : ''}
  <div class="two"><div class="card"><div class="row" style="gap:16px"><span class="kpi">${s}/20</span><span class="pill L${L}" style="font-size:15px">${p}% · ${["boshlang'ich", 'rivojlanayotgan', 'yuqori refleksiya'][L]}</span></div>
   ${CRIT.map(([k, n]) => `<div class="crit"><span>${n}</span><div class="bar"><i style="width:${(d.scores?.[k] ?? 0) * 25}%"></i></div><b>${d.scores?.[k] ?? 0}/4</b></div>`).join('')}
   ${d.teacher_score != null ? `<div class="cons" style="border-color:var(--green)"><b>O'qituvchi bahosi: ${d.teacher_score}/20</b>${d.teacher_note ? '<br>' + esc(d.teacher_note) : ''}</div>` : `<p class="sm mut">O'qituvchi bahosi hali qo'yilmagan.</p>`}</div>
  <div class="card"><h3>Kuchli tomonlar</h3><p>${esc(r.kuchli_tomonlar)}</p><h3>Nimani yaxshilash mumkin</h3><p>${esc(r.yaxshilash)}</p><h3>Keyingi qadam</h3><p>${esc(r.keyingi_qadam)}</p></div></div>`;
}
function diaryShow(id) {
  const d = ST.diary.find(x => x.id === id); if (!d) { tmp = {}; return V.kundalik(); }
  const r = d.feedback || {};
  return `<button class="btn o" id="backDiary">← Kundalik</button><p class="mut" style="margin:16px 0 0">${fmtD(d.created_at)} · ${esc(d.type)}</p><h1>AI baholash natijasi</h1>${diaryResultCard(d)}
  <div class="card" style="margin-top:16px"><h2>Javoblaringiz</h2>${d.answers.map((x, i) => `<div class="q"><b>${esc(x.q)}</b><p style="margin:6px 0">${esc(x.a)}</p>${r.savollar_izohi?.[i] ? `<div class="sm" style="color:var(--navy)">AI izohi: ${esc(r.savollar_izohi[i])}</div>` : ''}</div>`).join('')}</div>
  ${d.status === 'baholandi' ? `<div class="row" style="margin-top:16px;justify-content:space-between"><span class="sm mut">Bu baho sun'iy intellekt tomonidan berilgan. Yakuniy bahoni o'qituvchingiz tasdiqlaydi.</span><button class="btn g" data-toport="${d.id}">${(ME.best_diary || []).includes(d.id) ? 'Portfolioda bor' : "Portfolioga qo'shish"}</button></div>` : ''}`;
}

/* ================= PORTFOLIO ================= */
V.portfolio = () => {
  const t = tmp.pt || 0; let body = '';
  if (t === 0) body = `<div class="row" style="gap:18px;align-items:flex-start;flex-wrap:nowrap"><span class="av" style="width:72px;height:72px;font-size:24px;flex:none">${esc(initials(ME.full_name))}</span><div><h2>${esc(ME.full_name)}</h2><p class="mut" style="margin:0">${esc(ME.faculty || '')}${ME.faculty ? ', ' : ''}${ME.course}-kurs · ${esc(grp(ME.group_id)?.name || '')}</p></div></div><label for="pAbout">Men haqimda: nega pedagog bo'lishni tanladim, kasbiy maqsadlarim</label><textarea id="pAbout" maxlength="500">${esc(ME.about || '')}</textarea><div class="row" style="justify-content:space-between"><span class="sm mut" id="pCnt">${(ME.about || '').length}/500</span><button class="btn" id="saveAbout">Saqlash</button></div>`;
  if (t === 1) { const ids = ME.best_diary || []; const ds = ST.diary.filter(d => ids.includes(d.id)); body = ds.map(d => `<div class="step" style="margin-bottom:8px"><div style="flex:1"><b>${esc(d.type)}</b><div class="sm mut">${fmtD(d.created_at)} · ${dfin(d)}/20</div></div><button class="btn o sm2" data-dv2="${d.id}">Ochish</button></div>`).join('') || '<p class="mut">Kundalikdan «Portfolioga qo\'shish» tugmasi bilan eng yaxshi yozuvlaringizni qo\'shing.</p>'; }
  if (t === 2) { const a = last(); const ss = simScore(ST.sims); body = a ? `<div class="two"><div>${radar(ST.attempts)}</div><div><p>Kompetentlik indeksi: <b>${idx(a)}%</b></p><p>Tugatilgan modullar: <b>${MODS.filter(modDone).map(m => m.id).join(', ') || '—'}</b></p><p>Simulyator: <b>${ss ?? '—'}${ss !== null ? '%' : ''}</b></p><div class="badges">${badges().filter(b => b[1]).map(b => `<span class="bdg">${IC.star}${b[0]}</span>`).join('')}</div></div></div>` : '<p class="mut">Avval diagnostikadan o\'ting.</p>'; }
  return `<h1>Portfoliom</h1><div class="tabs">${["Men haqimda", "Refleksiyalarim", "Platformadagi natijalarim"].map((n, i) => `<button data-pt="${i}" class="${i === t ? 'on' : ''}">${n}</button>`).join('')}</div><div class="card">${body}</div><p class="sm mut">Dars ishlanmalari, sertifikatlar va yutuqlarni yuklash keyingi bosqichda qo'shiladi.</p>`;
};
const initials = n => (n || '?').split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase();

/* ================= O'QITUVCHI ================= */
function stuStats(p) {
  const f = t => ALL[t].filter(r => r.user_id === p.id);
  const at = f('attempts'), tp = f('topics').filter(x => x.passed), sm = f('sims'), dy = f('diary');
  const dates = [...at, ...sm, ...dy].map(x => x.created_at).concat(p.created_at).filter(Boolean).sort();
  const total = MODS.reduce((a, m) => a + m.t.length, 0);
  const sc = dy.filter(d => d.status === 'baholandi');
  return { p, at, tp, sm, dy, in: at[0] ? idx(at[0]) : null, out: at.length > 1 ? idx(at[at.length - 1]) : null,
    prog: Math.round((at.length ? 10 : 0) + tp.length / total * 50 + Math.min(sm.length / SET.simN, 1) * 20 + Math.min(dy.length / 8, 1) * 20),
    sim: simScore(sm), dia: sc.length ? Math.round(sc.reduce((a, d) => a + dfin(d), 0) / sc.length / 20 * 100) : null, act: dates[dates.length - 1] };
}
async function ensureAll() { if (!ALL) { ALL = await API.loadAll(); } }
V.guruh = () => {
  if (!ALL) return '<p class="mut">Yuklanmoqda…</p>';
  if (tmp.stu) return stuCard(tmp.stu);
  const g = tmp.g ?? 'all';
  const studs = ALL.profiles.filter(p => p.role === 'talaba' && (g === 'all' || String(p.group_id) === String(g))).map(stuStats);
  const sk = tmp.sort || 'prog', dir = tmp.dir || -1;
  studs.sort((a, b) => { const x = sk === 'n' ? a.p.full_name : a[sk], y = sk === 'n' ? b.p.full_name : b[sk]; if (sk === 'n' || sk === 'act') return String(x ?? '').localeCompare(String(y ?? '')) * dir; return ((x ?? -1) - (y ?? -1)) * dir; });
  const lastAt = studs.filter(s => s.at.length).map(s => s.at[s.at.length - 1]);
  const avg = k => lastAt.length ? Math.round(lastAt.reduce((a, x) => a + x.pct[k], 0) / lastAt.length) : null;
  const avgs = [...COMP.map(c => [c.n.split('-')[0], avg(c.k)]), ['Simulyator', mean(studs.map(s => s.sim))], ['Kundalik', mean(studs.map(s => s.dia))]];
  const dist = [0, 1, 2].map(L => [studs.filter(s => s.in !== null && lvl(s.in) === L).length, studs.filter(s => s.out !== null && lvl(s.out) === L).length]);
  const nIn = Math.max(1, studs.filter(s => s.in !== null).length), nOut = Math.max(1, studs.filter(s => s.out !== null).length);
  const gg = g === 'all' ? null : grp(+g);
  return `<div class="row" style="justify-content:space-between"><h1>${gg ? esc(gg.name) + ' guruh' : 'Barcha talabalar'}</h1><span class="row"><select id="grpSel" style="width:auto"><option value="all">Barcha guruhlar</option>${GROUPS.map(x => `<option value="${x.id}" ${String(x.id) === String(g) ? 'selected' : ''}>${esc(x.name)} · ${x.kind}</option>`).join('')}</select><button class="btn o" id="reload">Yangilash</button><button class="btn" id="exportCsv">Excel'ga eksport (CSV)</button></span></div>
  <p class="sm mut" style="margin-top:0">${studs.length} talaba${gg ? ' · ' + gg.kind + ' guruhi' : ''}</p>
  <div class="two"><div class="card"><h2>O'rtacha ko'rsatkichlar</h2>${avgs.map(([n, v]) => `<div class="crit"><span>${n}</span><div class="bar"><i style="width:${v ?? 0}%;background:${v == null ? 'transparent' : lcol(v)}"></i></div><b>${v == null ? '—' : v + '%'}</b></div>`).join('')}</div>
  <div class="card"><h2>Darajalar: kirish va yakun</h2>${['Past', "O'rta", 'Yuqori'].map((n, i) => `<div style="margin:12px 0"><b class="sm">${n}</b><div class="crit" style="margin:4px 0"><span class="sm mut">Kirish</span><div class="bar"><i style="width:${dist[i][0] / nIn * 100}%;background:var(--mut)"></i></div><b>${dist[i][0]}</b></div><div class="crit" style="margin:4px 0"><span class="sm mut">Yakuniy</span><div class="bar"><i style="width:${dist[i][1] / nOut * 100}%;background:${['var(--red)', 'var(--yel)', 'var(--green)'][i]}"></i></div><b>${dist[i][1]}</b></div></div>`).join('')}</div></div>
  <div class="card" style="margin-top:16px"><h2>Talabalar</h2>${studs.length ? `<table class="stack"><thead><tr>${[['n', 'F.I.SH.'], ['prog', 'Progress'], ['in', 'Indeks: kirish'], ['out', 'Indeks: yakun'], ['act', 'Oxirgi faollik']].map(([k, n]) => `<th><button class="thb" data-sort="${k}">${n} ${sk === k ? (dir > 0 ? '↑' : '↓') : ''}</button></th>`).join('')}</tr></thead><tbody>${studs.map(s => `<tr><td><button class="lnk" data-stu="${s.p.id}">${esc(s.p.full_name || '(ismsiz)')}</button><div class="sm mut">${esc(grp(s.p.group_id)?.name || '')}</div></td><td><div class="row" style="flex-wrap:nowrap"><div class="bar" style="width:70px"><i style="width:${s.prog}%"></i></div>${s.prog}%</div></td><td>${s.in == null ? '—' : s.in + '% ' + pill(s.in)}</td><td>${s.out == null ? '<span class="mut">—</span>' : s.out + '% ' + pill(s.out)}</td><td>${fmtD(s.act)}</td></tr>`).join('')}</tbody></table>` : '<p class="mut">Bu guruhda hali talaba yo\'q</p>'}</div>`;
};
const mean = a => { a = a.filter(x => x != null); return a.length ? Math.round(a.reduce((x, y) => x + y, 0) / a.length) : null; };
function stuCard(id) {
  const p = ALL.profiles.find(x => x.id === id); const s = stuStats(p);
  return `<button class="btn o" id="backGrp">← Talabalar</button><h1 style="margin-top:16px">${esc(p.full_name)}</h1><p class="mut" style="margin-top:0">${esc(grp(p.group_id)?.name || '')} · ${p.course}-kurs · progress ${s.prog}%</p>
  <div class="two"><div class="card">${s.at.length ? radar(s.at) + radarLegend(s.at) : '<p class="mut">Diagnostika topshirilmagan</p>'}</div><div class="card">${s.at.length ? compRows(s.at) : ''}<p>Tugatilgan mavzular: <b>${s.tp.length}</b> · Simulyator: <b>${s.sim ?? '—'}${s.sim != null ? '%' : ''}</b> (${s.sm.length} ta) · Kundalik o'rtacha: <b>${s.dia ?? '—'}${s.dia != null ? '%' : ''}</b></p></div></div>
  <div class="card" style="margin-top:16px"><h2>Kundalik yozuvlari</h2>${s.dy.length ? s.dy.slice().reverse().map(d => `<details class="q"><summary><b>${fmtD(d.created_at)} · ${esc(d.type)}</b> — AI: ${d.total ?? '—'}/20${d.teacher_score != null ? ` · o'qituvchi: ${d.teacher_score}/20` : ''}</summary>${d.answers.map(x => `<p class="sm" style="margin:8px 0"><b>${esc(x.q)}</b><br>${esc(x.a)}</p>`).join('')}</details>`).join('') : '<p class="mut">Yozuv yo\'q</p>'}</div>
  ${p.about ? `<div class="card" style="margin-top:16px"><h2>Portfolio: men haqimda</h2><p>${esc(p.about)}</p></div>` : ''}`;
}
V.tekshirish = () => {
  if (!ALL) return '<p class="mut">Yuklanmoqda…</p>';
  const nm = id => ALL.profiles.find(p => p.id === id)?.full_name || '';
  const q = ALL.diary.filter(d => d.teacher_score == null && d.status !== 'kutilmoqda').reverse();
  return `<div class="row" style="justify-content:space-between"><h1>Tekshirish navbati</h1><button class="btn o" id="reload">Yangilash</button></div><p class="mut" style="margin-top:0">AI baholagan kundaliklar: bahoni tasdiqlang yoki o'zgartiring</p>
  <div class="grid">${q.map(d => `<div class="card"><div class="row" style="justify-content:space-between"><div><b>${esc(nm(d.user_id))}</b> · ${esc(d.type)}<div class="sm mut">${fmtD(d.created_at)}</div></div>${d.status === 'baholandi' ? `<span class="pill L${lvl(d.total / 20 * 100)}">AI: ${d.total}/20</span>` : `<span class="pill L0">AI xatosi</span>`}</div>
   <details style="margin-top:8px"><summary class="sm">Javoblar va AI izohi</summary>${d.answers.map(x => `<p class="sm" style="margin:8px 0"><b>${esc(x.q)}</b><br>${esc(x.a)}</p>`).join('')}${d.feedback ? `<p class="sm"><b>AI:</b> ${esc(d.feedback.kuchli_tomonlar)} ${esc(d.feedback.yaxshilash)}</p>` : ''}</details>
   ${d.status === 'baholandi' ? `<div class="row" style="margin-top:12px;align-items:flex-end"><div style="width:130px"><label for="tb${d.id}">Yakuniy ball</label><input type="number" min="0" max="20" id="tb${d.id}" value="${d.total}"></div><div style="flex:1;min-width:200px"><label for="tn${d.id}">Izoh</label><input id="tn${d.id}" placeholder="Talabaga izoh"></div><button class="btn g" data-appr="${d.id}">Tasdiqlash</button></div>` : `<button class="btn" style="margin-top:12px" data-rescore="${d.id}">Qayta baholash</button>`}</div>`).join('') || '<div class="card mut">Navbat bo\'sh</div>'}</div>`;
};
function exportCsv() {
  const rows = [['F.I.SH.', 'Guruh', 'Guruh turi', 'Kurs', 'Urinish', 'Sana', ...COMP.map(c => c.n + ' %'), 'Indeks %', ...COMP.flatMap(c => Q[c.k].map((_, i) => c.k + (i + 1))), "O'tilgan mavzular", 'Simulyator %', 'Vaziyatlar soni', 'Kundalik yozuvlari', 'Kundalik AI o\'rtacha (0-20)', "Kundalik o'qituvchi o'rtacha (0-20)"]];
  ALL.profiles.filter(p => p.role === 'talaba').forEach(p => {
    const s = stuStats(p); const g = grp(p.group_id);
    const sc = s.dy.filter(d => d.status === 'baholandi'); const ts = s.dy.filter(d => d.teacher_score != null);
    const tail = [s.tp.length, s.sim ?? '', s.sm.length, s.dy.length, sc.length ? (sc.reduce((a, d) => a + d.total, 0) / sc.length).toFixed(1) : '', ts.length ? (ts.reduce((a, d) => a + d.teacher_score, 0) / ts.length).toFixed(1) : ''];
    const ats = s.at.length ? s.at : [null];
    ats.forEach((a, i) => rows.push([p.full_name, g?.name || '', g?.kind || '', p.course, a ? (i === 0 ? 'kirish' : i === ats.length - 1 ? 'yakuniy' : 'oraliq') : '', a ? fmtD(a.created_at) : '', ...COMP.map(c => a ? a.pct[c.k] : ''), a ? idx(a) : '', ...COMP.flatMap(c => Q[c.k].map((_, k) => a?.answers?.[c.k + k] ?? '')), ...tail]));
  });
  const csv = '﻿' + rows.map(r => r.map(v => { v = String(v ?? ''); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(';')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = 'teachup_natijalar_' + today() + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  toast('CSV fayl yuklandi. Excel\'da ochishingiz mumkin');
}

/* ================= ADMIN ================= */
V.sozlamalar = () => {
  const s = SET; const f = (id, n, v, t = 'number') => `<div><label for="st_${id}">${n}</label><input type="${t}" id="st_${id}" data-st="${id}" value="${esc(v)}"></div>`;
  return `<h1>Sozlamalar</h1><div class="card"><h2>Darajalar va yo'l algoritmi</h2>
  <div class="two" style="gap:10px">${f('low', "O'rta daraja boshlanishi (%)", s.low)}${f('high', 'Yuqori daraja boshlanishi (%)', s.high)}${f('simLow', 'Majburiy vaziyatlar (faoliyatli past)', s.simLow)}${f('simN', 'Majburiy vaziyatlar (boshqa holat)', s.simN)}${f('dLow', 'Kundalik haftasiga (refleksiv past)', s.dLow)}${f('dN', 'Kundalik haftasiga (boshqa holat)', s.dN)}${f('ai', 'AI limiti (talaba, 24 soatda)', s.ai)}${f('reopen', 'Savolnomani qayta ochish sanasi (bo\'sh — har doim ochiq)', s.reopen, 'date')}</div>
  <div class="note" style="margin-top:14px"><b>Hisoblash:</b> komponent foizi = (ball − 8) ÷ 32 × 100. Teskari savollar 6 dan ayirib hisoblanadi.</div></div>
  <div class="card" style="margin-top:16px"><div class="row" style="justify-content:space-between"><h2 style="margin:0">AI ko'rsatmasi (prompt)</h2><button class="btn o" id="promptReset">Standartni qo'yish</button></div><p class="sm mut">{yozuv_turi}, {kurs}, {n} va {javoblar} o'rniga tizim ma'lumotlarni qo'yadi. Bo'sh qolsa, standart ko'rsatma ishlatiladi.</p><textarea id="promptTa" style="min-height:320px;font-family:ui-monospace,monospace;font-size:14px">${esc(s.prompt || PROMPT_DEF)}</textarea></div>
  <div class="row" style="margin-top:16px;justify-content:flex-end"><button class="btn g" id="saveSet">Sozlamalarni saqlash</button></div>`;
};
V.foydalanuvchilar = () => {
  if (!ALL) return '<p class="mut">Yuklanmoqda…</p>';
  const ps = ALL.profiles.slice().sort((a, b) => (a.role > b.role ? 1 : a.role < b.role ? -1 : (a.full_name || '').localeCompare(b.full_name || '')));
  return `<div class="row" style="justify-content:space-between"><h1>Foydalanuvchilar va guruhlar</h1><button class="btn o" id="reload">Yangilash</button></div>
  <div class="two"><div class="card"><h2>Guruhlar</h2><table class="stack"><thead><tr><th>Guruh</th><th>Talabalar</th><th>Tajriba turi</th></tr></thead><tbody>${GROUPS.map(g => `<tr><td><b>${esc(g.name)}</b></td><td>${ALL.profiles.filter(p => p.group_id === g.id && p.role === 'talaba').length}</td><td><select data-gt="${g.id}" style="width:auto"><option value="tajriba" ${g.kind === 'tajriba' ? 'selected' : ''}>Tajriba</option><option value="nazorat" ${g.kind === 'nazorat' ? 'selected' : ''}>Nazorat</option></select></td></tr>`).join('')}</tbody></table>
   <div class="row" style="margin-top:12px;align-items:flex-end"><div style="flex:1"><label for="ngN">Yangi guruh</label><input id="ngN" placeholder="masalan, PB-24"></div><select id="ngK" style="width:auto"><option value="tajriba">Tajriba</option><option value="nazorat">Nazorat</option></select><button class="btn g" id="addGrp">Qo'shish</button></div>
   <p class="sm mut">Nazorat guruhi talabalari faqat diagnostikani ko'radi.</p></div>
  <div class="card"><h2>Rollar</h2><p class="sm mut">Yangi ro'yxatdan o'tgan har kim «talaba» bo'ladi. O'qituvchilarga shu yerda rol bering.</p><table class="stack"><thead><tr><th>F.I.SH.</th><th>Guruh</th><th>Rol</th></tr></thead><tbody>${ps.map(p => `<tr><td>${esc(p.full_name || '(ismsiz)')}</td><td>${esc(grp(p.group_id)?.name || '—')}</td><td><select data-role="${p.id}" style="width:auto" ${p.id === ME.id ? 'disabled' : ''}>${['talaba', 'oqituvchi', 'admin'].map(r => `<option ${p.role === r ? 'selected' : ''}>${r}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></div>`;
};
V.kontent = () => `<h1>Kontent</h1><div class="card"><p>Savollar, modullar, test savollari, simulyator vaziyatlari va kundalik savollari <b>content.js</b> faylida saqlanadi. Ularni o'zgartirish uchun faylni GitHub'da tahrirlang — sayt bir necha daqiqada yangilanadi.</p>
<table class="stack"><thead><tr><th>Bo'lim</th><th>Soni</th></tr></thead><tbody>${[["Diagnostika savollari", COMP.reduce((a, c) => a + Q[c.k].length, 0)], ["Darajalar bo'yicha tavsiyalar", COMP.length * 3], ["Modullar / mavzular", MODS.length + ' / ' + MODS.reduce((a, m) => a + m.t.length, 0)], ["Mini-test savollari", TEST.length], ["Simulyator vaziyatlari", SCN.length], ["Kundalik savollari", Object.values(DQ).flat().length]].map(r => `<tr><td>${r[0]}</td><td><b>${r[1]}</b></td></tr>`).join('')}</tbody></table></div>
<div class="card" style="margin-top:16px"><h2>Diagnostika savollari</h2>${COMP.map(c => `<h3 style="margin-top:14px">${c.n}</h3><ol style="margin:0;padding-left:22px">${Q[c.k].map(q => `<li>${q[0]} ${q[1] ? '<span class="pill L1">teskari</span>' : ''}</li>`).join('')}</ol>`).join('')}</div>`;

/* ================= RENDER ================= */
function render() {
  const v = cur();
  document.body.classList.toggle('noauth', !ME);
  $('#demoBar').hidden = API.mode !== 'demo';
  if (ME) {
    $('#side').innerHTML = navFor().map(([h, n, i]) => `<a href="#${h}" class="${h === v ? 'on' : ''}">${IC[i]}<span class="t">${n}</span></a>`).join('');
    $('#whoName').textContent = ME.full_name + ' · ' + ({ talaba: (ME.course || '') + '-kurs', oqituvchi: "o'qituvchi", admin: 'administrator' }[ME.role]);
    $('#whoAv').textContent = initials(ME.full_name);
  }
  $('#app').innerHTML = V[v]();
  if ((v === 'guruh' || v === 'tekshirish' || v === 'foydalanuvchilar') && !ALL) ensureAll().then(render).catch(e => toast(errMsg(e)));
}
window.addEventListener('hashchange', () => { tmp = {}; render(); window.scrollTo(0, 0); });
async function loadMe() {
  ME = await API.me(); SET = { ...DEF_SET, ...(await API.settings()) };
  ST = ME.role === 'talaba' ? await API.load(ME.id) : null; ALL = null;
}
async function enter() { await loadMe(); tmp = {}; if (location.hash.slice(1) === DEF[ME.role]) render(); else location.hash = DEF[ME.role]; }

/* ================= HODISALAR ================= */
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b || busy) return;
  const d = b.dataset;
  const run = async fn => { busy = true; b.disabled = true; try { await fn(); } catch (err) { toast(errMsg(err)); } finally { busy = false; if (document.body.contains(b)) b.disabled = false; } };
  if (d.demo) return run(async () => { await API.demoAs(d.demo); await enter(); });
  if (b.id === 'logout') return run(async () => { await API.signOut(); ME = ST = ALL = null; tmp = {}; location.hash = 'kirish'; render(); });
  if (b.id === 'demoReset') { API.reset(); ME = ST = ALL = null; tmp = {}; location.hash = 'kirish'; render(); toast("Demo ma'lumotlari tiklandi"); return; }
  /* diagnostika */
  if (b.id === 'startDiag') { tmp.diag = { step: 0, ans: {} }; render(); return; }
  if (b.id === 'showRes') { tmp.dres = 1; render(); return; }
  if (b.id === 'backDiag') { tmp = {}; render(); return; }
  if (d.lk) { tmp.diag.ans[d.lk] = +d.v; b.parentElement.querySelectorAll('button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); }); $('#dErr').hidden = true; return; }
  if (b.id === 'dFill') { const c = COMP[tmp.diag.step].k; Q[c].forEach((_, i) => tmp.diag.ans[c + i] = 1 + Math.floor(Math.random() * 5)); render(); return; }
  if (b.id === 'dPrev') { tmp.diag.step--; render(); window.scrollTo(0, 0); return; }
  if (b.id === 'dNext') {
    const c = COMP[tmp.diag.step].k; if (Q[c].some((_, i) => !tmp.diag.ans[c + i])) { $('#dErr').hidden = false; return; }
    if (tmp.diag.step < 3) { tmp.diag.step++; render(); window.scrollTo(0, 0); return; }
    return run(async () => {
      const pct = {}; COMP.forEach(cc => { let s = 0; Q[cc.k].forEach((q, i) => { const v = tmp.diag.ans[cc.k + i]; s += q[1] ? 6 - v : v; }); pct[cc.k] = Math.round((s - 8) / 32 * 100); });
      const r = await API.addAttempt(tmp.diag.ans, pct); ST.attempts.push(r); tmp = { dres: 1 }; render(); window.scrollTo(0, 0);
    });
  }
  /* modullar */
  if (d.topic) { const [m, j] = d.topic.split('|'); tmp.topic = { m, j: +j }; render(); window.scrollTo(0, 0); return; }
  if (b.id === 'backMods') { tmp = {}; render(); return; }
  if (b.id === 'startTest') { tmp.test = { i: 0, sel: null, right: 0, qs: shuffle(TEST).map(([q, o]) => ({ q, o: shuffle(o.map((t, k) => ({ t, ok: k === 0 }))) })) }; render(); $('#testCard').scrollIntoView({ block: 'start' }); return; }
  if (d.ans != null && tmp.test) { tmp.test.sel = +d.ans; $('#testCard').innerHTML = '<h2>Mini-test</h2>' + testBody(); return; }
  if (b.id === 'tNext') {
    const t = tmp.test; if (t.qs[t.i].o[t.sel].ok) t.right++; t.i++; t.sel = null;
    if (t.i < 10) { $('#testCard').innerHTML = '<h2>Mini-test</h2>' + testBody(); return; }
    return run(async () => {
      t.done = 1; t.score = t.right * 10; const k = tmp.topic.m + '-' + tmp.topic.j; const old = tRow(k);
      const row = { user_id: ME.id, topic_key: k, passed: t.score >= 70 || !!old?.passed, best_score: Math.max(t.score, old?.best_score || 0), tries: (old?.tries || 0) + 1, retry_at: t.score >= 70 ? null : new Date(Date.now() + 3600e3).toISOString(), updated_at: nowIso() };
      const r = await API.saveTopic(row); ST.topics = ST.topics.filter(x => x.topic_key !== k); ST.topics.push(r); render(); $('#testCard').scrollIntoView({ block: 'start' });
    });
  }
  if (b.id === 'testClose') { tmp.test = null; render(); return; }
  if (b.id === 'skipWait') return run(async () => { const k = tmp.topic.m + '-' + tmp.topic.j; const r = await API.saveTopic({ ...tRow(k), retry_at: null }); ST.topics = ST.topics.filter(x => x.topic_key !== k); ST.topics.push(r); render(); });
  /* simulyator */
  if (d.sc) { tmp.sc = { id: d.sc, step: 0, ch: null, p: 0, m: 0, picks: [], first: !simMap()[d.sc] }; render(); window.scrollTo(0, 0); return; }
  if (b.id === 'backSim') { tmp = {}; render(); return; }
  if (d.opt != null && tmp.sc) {
    const s = SCN.find(x => x.id === tmp.sc.id); const o = s.steps[tmp.sc.step].o[+d.opt]; tmp.sc.ch = +d.opt; tmp.sc.p += o.p; tmp.sc.m += 2; tmp.sc.picks.push(+d.opt);
    render();
    if (!o.next && tmp.sc.first) { const sc = tmp.sc; return run(async () => { const r = await API.addSim({ user_id: ME.id, scenario_id: s.id, points: sc.p, max_points: sc.m, choices: sc.picks }); if (r) ST.sims.push(r); }); }
    return;
  }
  if (b.id === 'scNext') { tmp.sc.step++; tmp.sc.ch = null; render(); return; }
  if (b.id === 'scAgain') { tmp.sc = { id: tmp.sc.id, step: 0, ch: null, p: 0, m: 0, picks: [], first: false }; render(); toast("Qayta o'ynash statistikaga yozilmaydi"); return; }
  if (b.id === 'scDone') { const sm = simMap(); const i = SCN.findIndex(x => x.id === tmp.sc.id); const nx = SCN.find((x, k) => k > i && !sm[x.id]) || SCN.find(x => !sm[x.id]); if (nx) { tmp.sc = { id: nx.id, step: 0, ch: null, p: 0, m: 0, picks: [], first: true }; render(); window.scrollTo(0, 0); } else { tmp = {}; render(); toast("Barcha vaziyatlar o'ynaldi"); } return; }
  /* kundalik */
  if (b.id === 'newEntry') { tmp.dn = { type: Object.keys(DQ)[0] }; render(); return; }
  if (d.dtype) { keepDraft(); tmp.dn.type = d.dtype; render(); return; }
  if (b.id === 'backDiary') { tmp = {}; render(); return; }
  if (d.dv) { tmp.dv = +d.dv; render(); window.scrollTo(0, 0); return; }
  if (d.dv2) { location.hash = 'kundalik'; setTimeout(() => { tmp.dv = +d.dv2; render(); }, 0); return; }
  if (b.id === 'saveDraft') { keepDraft(); toast('Qoralama saqlandi'); return; }
  if (b.id === 'sendEntry') return run(sendEntry);
  if (d.rescore) return run(async () => { toast('Baholanmoqda…'); const { row, error } = await API.score(+d.rescore); patchDiary(row); if (error || row.status !== 'baholandi') toast('Baholash hali ishlamadi, keyinroq urinib ko\'ring'); render(); });
  if (d.toport) return run(async () => { const id = +d.toport; const best = [...new Set([...(ME.best_diary || []), id])]; await API.saveProfile(ME.id, { best_diary: best }); ME.best_diary = best; render(); toast("Portfolioga qo'shildi"); });
  /* portfolio */
  if (d.pt != null) { tmp.pt = +d.pt; render(); return; }
  if (b.id === 'saveAbout') return run(async () => { const v = $('#pAbout').value; await API.saveProfile(ME.id, { about: v }); ME.about = v; toast('Saqlandi'); });
  /* o'qituvchi */
  if (b.id === 'reload') return run(async () => { ALL = await API.loadAll(); GROUPS = await API.groups(); render(); toast('Yangilandi'); });
  if (b.id === 'exportCsv') { exportCsv(); return; }
  if (d.sort) { tmp.dir = tmp.sort === d.sort ? -(tmp.dir || -1) : -1; tmp.sort = d.sort; render(); return; }
  if (d.stu) { tmp.stu = d.stu; render(); window.scrollTo(0, 0); return; }
  if (b.id === 'backGrp') { tmp.stu = null; render(); return; }
  if (d.appr) return run(async () => { const id = +d.appr; const v = Math.max(0, Math.min(20, Math.round(+$('#tb' + id).value || 0))); const note = $('#tn' + id).value.trim(); await API.teacherScore(id, v, note); const x = ALL.diary.find(z => z.id === id); x.teacher_score = v; x.teacher_note = note; render(); toast("Baho tasdiqlandi, talaba ikkala bahoni ko'radi"); });
  /* admin */
  if (b.id === 'promptReset') { $('#promptTa').value = PROMPT_DEF; return; }
  if (b.id === 'saveSet') return run(async () => { const n = { ...SET }; document.querySelectorAll('[data-st]').forEach(i => n[i.dataset.st] = i.type === 'number' ? +i.value : i.value); const p = $('#promptTa').value.trim(); n.prompt = p === PROMPT_DEF.trim() ? '' : p; await API.saveSettings(n); SET = n; toast('Sozlamalar saqlandi'); });
  if (b.id === 'addGrp') return run(async () => { const n = $('#ngN').value.trim(); if (!n) return; await API.addGroup(n, $('#ngK').value); GROUPS = await API.groups(); render(); toast("Guruh qo'shildi"); });
});
document.addEventListener('change', async e => {
  const t = e.target;
  if (t.id === 'grpSel') { tmp.g = t.value; render(); return; }
  try {
    if (t.dataset.gt) { await API.setGroupKind(+t.dataset.gt, t.value); GROUPS = await API.groups(); toast('Guruh turi saqlandi'); }
    if (t.dataset.role) { await API.saveProfile(t.dataset.role, { role: t.value }); ALL.profiles.find(p => p.id === t.dataset.role).role = t.value; toast('Rol saqlandi'); }
  } catch (err) { toast(errMsg(err)); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.dataset.di != null) { const n = t.value.trim().length; const c = $('#dc' + t.dataset.di); c.textContent = n < 50 ? `${n}/50 belgi` : ''; c.style.color = 'var(--mut)'; }
  if (t.id === 'pAbout') $('#pCnt').textContent = t.value.length + '/500';
});
document.addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target; const btn = f.querySelector('button:not([type=button])');
  const fail = (id, m) => { const x = $(id); x.textContent = m; x.hidden = false; };
  if (busy) return; busy = true; if (btn) btn.disabled = true;
  try {
    if (f.id === 'inF') { await API.signIn($('#l1').value.trim(), $('#l2').value); await enter(); }
    if (f.id === 'regF') {
      const name = $('#r1').value.trim(), email = $('#r9').value.trim(), pass = $('#r10').value;
      if (!name || !email) return fail('#regErr', "Ism-familiya va e-pochtani kiriting");
      if (!$('#r8').value) return fail('#regErr', 'Guruhni tanlang');
      if (pass.length < 8) return fail('#regErr', "Parol kamida 8 belgidan iborat bo'lishi kerak");
      if (!$('#r11').checked) return fail('#regErr', "Ma'lumotlardan foydalanishga rozilik belgisi majburiy");
      const has = await API.signUp(email, pass, { full_name: name, otm: $('#r4').value.trim(), faculty: $('#r5').value.trim(), course: $('#r7').value, group_id: $('#r8').value, consent: true });
      if (has) { await enter(); toast("Ro'yxatdan o'tdingiz! Avval diagnostikani topshiring."); }
      else { location.hash = 'kirish'; toast("Pochtangizga tasdiqlash xati yuborildi. Tasdiqlab, keyin kiring."); }
    }
    if (f.id === 'rsF') { await API.reset($('#rs1').value.trim()); toast('Agar bu e-pochta ro\'yxatda bo\'lsa, havola yuborildi'); }
    if (f.id === 'npF') { const p = $('#np1').value; if (p.length < 8) return fail('#npErr', 'Kamida 8 belgi'); await API.updatePass(p); toast('Parol yangilandi'); await enter(); }
  } catch (err) {
    const box = { inF: '#inErr', regF: '#regErr', rsF: '#rsErr', npF: '#npErr' }[f.id]; if (box) fail(box, errMsg(err)); else toast(errMsg(err));
  } finally { busy = false; if (btn && document.body.contains(btn)) btn.disabled = false; }
});
function keepDraft() { if (!tmp.dn) return; const qs = DQ[tmp.dn.type]; try { localStorage.setItem(draftKey(tmp.dn.type), JSON.stringify(qs.map((_, i) => $('#da' + i)?.value || ''))); } catch (e) {} }
function patchDiary(row) { if (ST) { const i = ST.diary.findIndex(x => x.id === row.id); if (i >= 0) ST.diary[i] = row; } if (ALL) { const i = ALL.diary.findIndex(x => x.id === row.id); if (i >= 0) ALL.diary[i] = row; } }
async function sendEntry() {
  const type = tmp.dn.type, qs = DQ[type]; const ans = qs.map((_, i) => $('#da' + i).value.trim());
  const er = $('#dnErr'); let bad = false;
  ans.forEach((a, i) => { const c = $('#dc' + i); if (a.length < 50) { c.textContent = 'Javobingizni kengroq yozing (kamida 50 ta belgi)'; c.style.color = 'var(--red)'; bad = true; } });
  if (bad) { er.textContent = "Ba'zi javoblar juda qisqa"; er.hidden = false; return; }
  if (!$('#selfW').checked) { er.textContent = "«Javoblarni o'zim yozdim» belgisini qo'ying"; er.hidden = false; return; }
  const used = ST.diary.filter(d => Date.now() - new Date(d.created_at) < 864e5).length;
  if (used >= SET.ai) { er.textContent = `Limit: 24 soatda ${SET.ai} ta yozuv. Keyinroq urinib ko'ring.`; er.hidden = false; return; }
  er.hidden = true;
  const row = await API.addDiary(type, qs.map((q, i) => ({ q, a: ans[i] })));
  ST.diary.push(row); try { localStorage.removeItem(draftKey(type)); } catch (e) {}
  tmp = { dv: row.id }; render(); window.scrollTo(0, 0);
  const { row: done } = await API.score(row.id); patchDiary(done);
  if (tmp.dv === row.id) render();
}

/* ================= ISHGA TUSHIRISH ================= */
(async () => {
  API = LIVE ? liveAPI() : localAPI();
  API.onRecovery(() => { location.hash = 'yangiparol'; });
  try { GROUPS = await API.groups(); } catch (e) { GROUPS = []; }
  try { if (await API.session()) await loadMe(); } catch (e) { ME = null; toast(errMsg(e)); }
  render();
})();
}
