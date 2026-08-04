import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 3000;
const DB_PATH = process.env.DB_PATH || path.join(process.cwd(), 'kidora-sync-db.json');

app.use(cors());
app.use(express.json({ limit: '2mb' }));

function now() { return new Date().toISOString(); }
function randomCode() { return String(Math.floor(100000 + Math.random() * 900000)); }
function randomId(prefix) { return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`; }

function defaultDb() { return { families: {}, children: {} }; }
function loadDb() {
  try {
    if (!fs.existsSync(DB_PATH)) return defaultDb();
    return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
  } catch {
    return defaultDb();
  }
}
function saveDb(db) {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function publicChild(child) {
  return {
    childId: child.childId,
    deviceName: child.deviceName,
    familyCode: child.familyCode,
    appsCount: child.apps?.length || 0,
    lastAppsSyncAt: child.lastAppsSyncAt || null,
    lastSeenAt: child.lastSeenAt || null,
    rules: child.rules || { blockedPackages: [], limits: {} },
  };
}

app.get('/', (req, res) => {
  res.json({ ok: true, name: 'KIDORA Sync Backend', version: '0.1.0', time: now() });
});

app.get('/health', (req, res) => {
  const db = loadDb();
  res.json({
    ok: true,
    status: 'healthy',
    families: Object.keys(db.families || {}).length,
    children: Object.keys(db.children || {}).length,
    time: now()
  });
});

app.post('/api/family/create', (req, res) => {
  const db = loadDb();
  let familyCode = randomCode();
  while (db.families[familyCode]) familyCode = randomCode();
  db.families[familyCode] = { familyCode, createdAt: now(), children: [] };
  saveDb(db);
  res.json({ ok: true, familyCode });
});

app.get('/api/parent/family/:familyCode', (req, res) => {
  const db = loadDb();
  const { familyCode } = req.params;
  const family = db.families[familyCode];
  if (!family) return res.status(404).json({ ok: false, error: 'Famille introuvable' });
  const children = family.children.map((id) => db.children[id]).filter(Boolean).map(publicChild);
  res.json({ ok: true, familyCode, children });
});

app.get('/api/parent/child/:childId/apps', (req, res) => {
  const db = loadDb();
  const child = db.children[req.params.childId];
  if (!child) return res.status(404).json({ ok: false, error: 'Enfant introuvable' });
  if (req.query.familyCode && req.query.familyCode !== child.familyCode) {
    return res.status(403).json({ ok: false, error: 'Code famille incorrect' });
  }
  res.json({ ok: true, child: publicChild(child), apps: child.apps || [] });
});

app.post('/api/parent/child/:childId/rules', (req, res) => {
  const db = loadDb();
  const child = db.children[req.params.childId];
  if (!child) return res.status(404).json({ ok: false, error: 'Enfant introuvable' });
  const { familyCode, blockedPackages = [], limits = {} } = req.body || {};
  if (familyCode !== child.familyCode) return res.status(403).json({ ok: false, error: 'Code famille incorrect' });
  child.rules = {
    blockedPackages: Array.isArray(blockedPackages) ? blockedPackages : [],
    limits: typeof limits === 'object' && limits ? limits : {},
    updatedAt: now(),
  };
  child.lastRulesUpdateAt = now();
  saveDb(db);
  res.json({ ok: true, child: publicChild(child) });
});

app.post('/api/child/register', (req, res) => {
  const db = loadDb();
  const { familyCode, deviceName = 'Téléphone enfant' } = req.body || {};
  if (!familyCode) return res.status(400).json({ ok: false, error: 'familyCode requis' });
  if (!db.families[familyCode]) {
    db.families[familyCode] = { familyCode, createdAt: now(), children: [] };
  }
  const childId = randomId('child');
  const childToken = randomId('token');
  db.children[childId] = {
    childId,
    childToken,
    familyCode,
    deviceName,
    apps: [],
    rules: { blockedPackages: [], limits: {} },
    createdAt: now(),
    lastSeenAt: now(),
  };
  db.families[familyCode].children.push(childId);
  saveDb(db);
  res.json({ ok: true, childId, childToken, familyCode });
});

function childByToken(db, token) {
  return Object.values(db.children).find((child) => child.childToken === token);
}

app.post('/api/child/apps', (req, res) => {
  const db = loadDb();
  const { childToken, apps = [], deviceName } = req.body || {};
  const child = childByToken(db, childToken);
  if (!child) return res.status(403).json({ ok: false, error: 'childToken invalide' });
  child.apps = Array.isArray(apps) ? apps.map((app) => ({
    packageName: String(app.packageName || ''),
    label: String(app.label || app.packageName || ''),
  })).filter((app) => app.packageName) : [];
  if (deviceName) child.deviceName = String(deviceName);
  child.lastAppsSyncAt = now();
  child.lastSeenAt = now();
  saveDb(db);
  res.json({ ok: true, appsCount: child.apps.length, rules: child.rules || { blockedPackages: [], limits: {} } });
});

app.get('/api/child/rules', (req, res) => {
  const db = loadDb();
  const child = childByToken(db, req.query.childToken);
  if (!child) return res.status(403).json({ ok: false, error: 'childToken invalide' });
  child.lastSeenAt = now();
  saveDb(db);
  res.json({ ok: true, rules: child.rules || { blockedPackages: [], limits: {} } });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`KIDORA Sync Backend running on http://0.0.0.0:${PORT}`);
});
