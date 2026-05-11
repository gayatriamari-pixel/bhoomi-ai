// server.js — BhoomiAI Backend
// Usage:  node server.js   OR   npm run dev
require('dotenv').config();
const express   = require('express');
const helmet    = require('helmet');
const cors      = require('cors');
const morgan    = require('morgan');
const rateLimit = require('express-rate-limit');
const path      = require('path');

const { getDB, initSchema } = require('./db/schema');

// ── Init database ─────────────────────────────────────────────────────────────
const db = getDB();
initSchema(db);

// ── Express ───────────────────────────────────────────────────────────────────
const app = express();
app.locals.db = db;   // share with all routes

app.use(helmet({ crossOriginEmbedderPolicy:false, contentSecurityPolicy:false }));
app.use(cors({ origin: process.env.FRONTEND_URL || '*', credentials:true }));
app.use(rateLimit({ windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS||'900000'), max: parseInt(process.env.RATE_LIMIT_MAX||'200'), standardHeaders:true, legacyHeaders:false }));
app.use(express.json({ limit:'10mb' }));
app.use(express.urlencoded({ extended:true }));
app.use(morgan(process.env.NODE_ENV==='production' ? 'combined' : 'dev'));
app.use('/uploads', express.static(path.resolve(process.env.UPLOADS_DIR||'./uploads')));

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/properties', require('./routes/properties'));
app.use('/api/users',      require('./routes/users'));
app.use('/api/admin',      require('./routes/admin'));
app.use('/api/ai',         require('./routes/ai'));

// ── Health check ──────────────────────────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status:'OK', time:new Date().toISOString(),
    db:{ users:db.prepare('SELECT COUNT(*) c FROM users').get().c, properties:db.prepare('SELECT COUNT(*) c FROM properties').get().c },
    version:'1.0.0' });
});

// ── API index — all endpoints ─────────────────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    name:'BhoomiAI API', version:'1.0.0',
    docs: 'See README.md for full documentation',
    endpoints:{
      auth:{ login:'POST /api/auth/login', me:'GET /api/auth/me 🔒', logout:'POST /api/auth/logout 🔒' },
      properties:{
        list:       'GET  /api/properties              🔒 (admin=all, citizen=own)',
        marketplace:'GET  /api/properties/marketplace  🔒',
        detail:     'GET  /api/properties/:id          🔒',
        create:     'POST /api/properties              🔒 admin',
        update:     'PATCH /api/properties/:id         🔒 admin',
        delete:     'DELETE /api/properties/:id        🔒 admin',
        list_sale:  'POST /api/properties/:id/list     🔒',
        unlist:     'POST /api/properties/:id/unlist   🔒',
        bids:       'GET  /api/properties/:id/bids     🔒',
        place_bid:  'POST /api/properties/:id/bids     🔒  body:{amount,bidder_name}',
        request:    'POST /api/properties/:id/request  🔒  body:{buyer_name,phone,message}',
      },
      users:{
        list:   'GET    /api/users              🔒 admin',
        detail: 'GET    /api/users/:id          🔒',
        create: 'POST   /api/users              🔒 admin  body:{username,password,name,email,role}',
        status: 'PATCH  /api/users/:id/status   🔒 admin  body:{status}',
        update: 'PATCH  /api/users/:id          🔒',
        delete: 'DELETE /api/users/:id          🔒 admin',
      },
      admin:{
        stats:      'GET   /api/admin/stats                       🔒 admin',
        requests:   'GET   /api/admin/requests                    🔒 admin',
        req_update: 'PATCH /api/admin/requests/:id                🔒 admin  body:{status,admin_note}',
        activity:   'GET   /api/admin/activity?page=1&limit=50    🔒 admin',
        fraud:      'GET   /api/admin/fraud-alerts                🔒 admin',
        resolve:    'PATCH /api/admin/fraud-alerts/:id/resolve    🔒 admin',
        winner:     'POST  /api/admin/bids/declare-winner         🔒 admin  body:{property_id}',
        database:   'GET   /api/admin/database                    🔒 admin  (all tables + counts)',
        table_view: 'GET   /api/admin/database/:table?page=1&limit=25&q=search  🔒 admin',
      },
      ai:{
        fraud:   'POST /api/ai/fraud-check      🔒 admin  body:{property_id}',
        verify:  'POST /api/ai/verify-document  🔒  multipart: file+doc_type+property_id',
        chat:    'POST /api/ai/chat             🔒  body:{messages:[{role,content}]}',
        schemes: 'POST /api/ai/schemes          🔒  body:{prop_type,income,property_id}',
      },
    },
    legend:'🔒=requires Authorization: Bearer <token>  admin=admin role only',
  });
});

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error:`Route not found: ${req.method} ${req.path}` }));

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('❌', err.message);
  res.status(500).json({ error:'Internal server error', detail:err.message });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`\n🚀  BhoomiAI backend  →  http://localhost:${PORT}`);
  console.log(`📡  API endpoints    →  http://localhost:${PORT}/api`);
  console.log(`🏥  Health check     →  http://localhost:${PORT}/api/health`);
  console.log(`🗄  Database viewer  →  http://localhost:${PORT}/api/admin/database  (need admin token)`);
  console.log(`\n🔑  Default logins:`);
  console.log(`    Admin:   admin / admin123`);
  console.log(`    Citizen: ravi  / ravi123\n`);
});
