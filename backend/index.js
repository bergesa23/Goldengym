const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const { pool } = require('./db/pool');
const { PLANS, calculateExpiryDate } = require('./config/plans');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '5mb' }));

const TRAINEE_PUBLIC_COLUMNS = `
  id, full_name, phone, email, gender, emergency_contact,
  plan_id, plan_name, plan_price, amount_etb, training_program,
  start_date, expiry_date, status, id_issued, renewal_count, photo_url, created_at
`;

const passwordResetOtps = new Map();

function makeResetKey(role, id) {
  return `${role}:${id}`;
}

function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function normalizePhoneKey(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

async function ensureSuperAdminSeeded() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS admins (
        id SERIAL PRIMARY KEY,
        full_name VARCHAR(30-50) NOT NULL,
        phone VARCHAR(60) NOT NULL,
        email VARCHAR(30-50) DEFAULT '',
        password_hash TEXT NOT NULL,
        role VARCHAR(30) NOT NULL DEFAULT 'admin',
        is_active BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    const phoneKey = normalizePhoneKey('0984 688 063');
    const existing = await pool.query(
      `SELECT id FROM admins
       WHERE role = 'super_admin'
          OR RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 9) = $1
       LIMIT 1`,
      [phoneKey]
    );

    if (existing.rows.length === 0) {
      const hash = await bcrypt.hash('admin123', 10);
      await pool.query(
        `INSERT INTO admins (full_name, phone, email, password_hash, role, is_active)
         VALUES ($1, $2, $3, $4, 'super_admin', TRUE)`,
        ['Biruk Bekele', '0984 688 063', '', hash]
      );
      console.log('Seeded Super Admin: Biruk Bekele (0984 688 063)');
    }
  } catch (err) {
    console.error('Super admin seed check:', err.message);
  }
}

async function generateNextTraineeId(client) {
  const year = new Date().getFullYear();
  const prefix = `GG-${year}-`;
  const { rows } = await client.query(
    `SELECT id FROM trainees WHERE id LIKE $1`,
    [`${prefix}%`]
  );

  let maxNum = 100;
  for (const r of rows) {
    const num = parseInt(String(r.id).replace(prefix, ''), 10);
    if (!Number.isNaN(num) && num > maxNum) {
      maxNum = num;
    }
  }
  return `${prefix}${maxNum + 1}`;
}

async function generateNextAnnouncementId(client) {
  const { rows } = await client.query(`SELECT id FROM announcements WHERE id LIKE 'ANN-%'`);
  let maxNum = 100;
  for (const r of rows) {
    const num = parseInt(String(r.id).replace('ANN-', ''), 10);
    if (!Number.isNaN(num) && num > maxNum) {
      maxNum = num;
    }
  }
  return `ANN-${maxNum + 1}`;
}

app.get('/', (_req, res) => {
  res.json({
    ok: true,
    message: 'Golden Gym API Server is running',
    endpoints: [
      '/api/health',
      '/api/plans',
      '/api/auth/trainee-login',
      '/api/auth/admin-login',
      '/api/auth/forgot-password',
      '/api/auth/reset-password-otp',
      '/api/admins',
      '/api/trainees',
      '/api/announcements',
      '/api/contact',
    ],
  });
});

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, database: 'connected', port: PORT });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/plans', (_req, res) => {
  res.json({ plans: Object.values(PLANS) });
});

// Admin Login (Super Admin or Created Admin)
app.post('/api/auth/admin-login', async (req, res) => {
  try {
    const { identifier, phone, email, password } = req.body;
    const rawId = String(identifier || phone || email || '').trim();

    if (!rawId || !password) {
      return res
        .status(400)
        .json({ error: 'Phone number or email and password are required.' });
    }

    const phoneKey = normalizePhoneKey(rawId);

    const { rows } = await pool.query(
      `SELECT id, full_name, phone, email, password_hash, role, is_active, created_at
       FROM admins
       WHERE is_active = TRUE
         AND (
           LOWER(TRIM(email)) = LOWER($1)
           OR TRIM(phone) = $1
           OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 9) = $2)
         )
       LIMIT 1`,
      [rawId, phoneKey]
    );

    const admin = rows[0];
    if (!admin || !admin.password_hash) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid admin credentials.' });
    }

    const { password_hash: _hidden, ...safeAdmin } = admin;
    res.json({ admin: safeAdmin });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Trainee Login
app.post('/api/auth/trainee-login', async (req, res) => {
  try {
    const { identifier, phone, memberId, password } = req.body;
    const rawId = String(identifier || phone || memberId || '').trim();

    if (!rawId || !password) {
      return res
        .status(400)
        .json({ error: 'Phone number, Email, or Member ID and password are required.' });
    }

    const phoneKey = normalizePhoneKey(rawId);

    const { rows } = await pool.query(
      `SELECT * FROM trainees
       WHERE LOWER(TRIM(email)) = LOWER($1)
          OR UPPER(id) = UPPER($1)
          OR TRIM(phone) = $1
          OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 9) = $2)
       LIMIT 1`,
      [rawId, phoneKey]
    );

    const trainee = rows[0];
    if (!trainee || !trainee.password_hash) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const valid = await bcrypt.compare(password, trainee.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials.' });
    }

    const { password_hash: _hidden, ...safeTrainee } = trainee;
    res.json({ trainee: safeTrainee });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Step 1: Request OTP for Forgot Password (Trainee or Admin)
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { role = 'trainee', identifier } = req.body;
    const rawId = String(identifier || '').trim();

    if (!rawId) {
      return res
        .status(400)
        .json({ error: 'Phone number, Member ID, or Email is required.' });
    }

    const phoneKey = normalizePhoneKey(rawId);
    let account = null;

    if (role === 'admin') {
      const { rows } = await pool.query(
        `SELECT id, full_name, phone, email, role
         FROM admins
         WHERE is_active = TRUE
           AND (
             LOWER(TRIM(email)) = LOWER($1)
             OR TRIM(phone) = $1
             OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 9) = $2)
           )
         LIMIT 1`,
        [rawId, phoneKey]
      );
      account = rows[0];
    } else {
      const { rows } = await pool.query(
        `SELECT id, full_name, phone, email
         FROM trainees
         WHERE LOWER(TRIM(email)) = LOWER($1)
            OR UPPER(id) = UPPER($1)
            OR TRIM(phone) = $1
            OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 9) = $2)
         LIMIT 1`,
        [rawId, phoneKey]
      );
      account = rows[0];
    }

    if (!account) {
      return res.status(404).json({
        error: 'No account found with that Phone Number, Member ID, or Email.',
      });
    }

    const code = generateOtpCode();
    const expiresAt = Date.now() + 10 * 60 * 1000;
    const key = makeResetKey(role, account.id);
    passwordResetOtps.set(key, {
      code,
      expiresAt,
      role,
      userId: account.id,
    });

    console.log(
      `[Forgot Password OTP] (${role}) ${account.full_name} (${account.phone}): ${code}`
    );

    res.json({
      ok: true,
      userId: account.id,
      maskedContact: account.phone || account.email,
      message: `Verification code sent to ${account.phone || account.email}.`,
      devOtp: code,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Step 2: Verify OTP & Set New Password (Trainee or Admin)
app.post('/api/auth/reset-password-otp', async (req, res) => {
  try {
    const { role = 'trainee', userId, otp, newPassword } = req.body;
    const cleanOtp = String(otp || '').trim();

    if (!userId || !cleanOtp || !newPassword) {
      return res.status(400).json({
        error: 'Account, 6-digit verification code, and new password are required.',
      });
    }

    if (String(newPassword).length < 6) {
      return res.status(400).json({
        error: 'New password must be at least 6 characters.',
      });
    }

    const key = makeResetKey(role, userId);
    const entry = passwordResetOtps.get(key);

    if (!entry || Date.now() > entry.expiresAt) {
      passwordResetOtps.delete(key);
      return res.status(400).json({
        error: 'Verification code expired or invalid. Please request a new code.',
      });
    }

    if (entry.code !== cleanOtp) {
      return res.status(401).json({
        error: 'Incorrect 6-digit verification code.',
      });
    }

    const passwordHash = await bcrypt.hash(String(newPassword), 10);

    if (role === 'admin') {
      await pool.query(`UPDATE admins SET password_hash = $1 WHERE id = $2`, [
        passwordHash,
        userId,
      ]);
    } else {
      await pool.query(`UPDATE trainees SET password_hash = $1 WHERE id = $2`, [
        passwordHash,
        userId,
      ]);
    }

    passwordResetOtps.delete(key);

    res.json({
      ok: true,
      message: 'Password reset complete! You can now sign in with your new password.',
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List Admins
app.get('/api/admins', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, full_name, phone, email, role, is_active, created_at
       FROM admins
       ORDER BY CASE WHEN role = 'super_admin' THEN 0 ELSE 1 END, created_at ASC`
    );
    res.json({ admins: rows });
  } catch (err) {
    if (err.code === '42P01') {
      return res.json({ admins: [] });
    }
    res.status(500).json({ error: err.message });
  }
});

// Create Secondary Admin (by Super Admin)
app.post('/api/admins', async (req, res) => {
  try {
    const { full_name, phone, email = '', password } = req.body;
    const cleanName = String(full_name || '').trim();
    const cleanPhone = String(phone || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const phoneKey = normalizePhoneKey(cleanPhone);

    if (!cleanName || !cleanPhone || !password) {
      return res
        .status(400)
        .json({ error: 'full_name, phone, and password are required.' });
    }

    if (String(password).length < 6) {
      return res
        .status(400)
        .json({ error: 'Admin password must be at least 6 characters.' });
    }

    const dup = await pool.query(
      `SELECT id, full_name FROM admins
       WHERE TRIM(phone) = $1
          OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 9) = $2)
       LIMIT 1`,
      [cleanPhone, phoneKey]
    );
    if (dup.rows[0]) {
      return res.status(409).json({
        error: `Phone number ${cleanPhone} is already assigned to ${dup.rows[0].full_name}.`,
      });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const { rows } = await pool.query(
      `INSERT INTO admins (full_name, phone, email, password_hash, role, is_active)
       VALUES ($1, $2, $3, $4, 'admin', TRUE)
       RETURNING id, full_name, phone, email, role, is_active, created_at`,
      [cleanName, cleanPhone, cleanEmail, passwordHash]
    );

    res.status(201).json({ admin: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      return res
        .status(409)
        .json({ error: 'This phone number is already registered as an admin.' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Delete Secondary Admin
app.delete('/api/admins/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const target = await pool.query(`SELECT role FROM admins WHERE id = $1 LIMIT 1`, [
      id,
    ]);
    if (!target.rows[0]) {
      return res.status(404).json({ error: 'Admin not found.' });
    }
    if (target.rows[0].role === 'super_admin') {
      return res
        .status(403)
        .json({ error: 'Super Admin account cannot be deleted.' });
    }

    await pool.query(`DELETE FROM admins WHERE id = $1`, [id]);
    res.json({ deleted: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/trainees', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT ${TRAINEE_PUBLIC_COLUMNS} FROM trainees ORDER BY created_at DESC`
    );

    const incomeByPlan = {
      daily: 0,
      fifteenDay: 0,
      monthly: 0,
      threeMonth: 0,
      sixMonth: 0,
      total: 0,
    };

    for (const r of rows) {
      const amt = Number(r.amount_etb) || 0;
      incomeByPlan.total += amt;
      if (r.plan_id === 'daily') incomeByPlan.daily += amt;
      else if (r.plan_id === 'fifteen-day') incomeByPlan.fifteenDay += amt;
      else if (r.plan_id === 'monthly') incomeByPlan.monthly += amt;
      else if (r.plan_id === 'three-month') incomeByPlan.threeMonth += amt;
      else if (r.plan_id === 'six-month') incomeByPlan.sixMonth += amt;
    }

    res.json({ trainees: rows, incomeByPlan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/trainees', async (req, res) => {
  const client = await pool.connect();
  try {
    const {
      full_name,
      phone,
      email = '',
      password = 'password123',
      gender,
      emergency_contact,
      plan_id = 'fifteen-day',
      training_program = 'Resistance Training',
      start_date,
      amount_etb,
      status = 'Active',
      photo_url = '',
    } = req.body;

    const cleanName = String(full_name || '').trim();
    const cleanPhone = String(phone || '').trim();
    const phoneKey = normalizePhoneKey(cleanPhone);
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanEmergency = String(emergency_contact || '').trim();

    if (!cleanName || !cleanPhone || !gender || !cleanEmergency) {
      return res.status(400).json({
        error: 'full_name, phone, gender, and emergency_contact are required.',
      });
    }

    const existingPhone = await client.query(
      `SELECT id, full_name FROM trainees
       WHERE TRIM(phone) = $1
          OR ($2 <> '' AND RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 9) = $2)
       LIMIT 1`,
      [cleanPhone, phoneKey]
    );
    if (existingPhone.rows[0]) {
      return res.status(409).json({
        error: `Phone number ${cleanPhone} is already registered (${existingPhone.rows[0].full_name}).`,
      });
    }

    if (cleanEmail) {
      const existingEmail = await client.query(
        `SELECT id, full_name FROM trainees WHERE LOWER(TRIM(email)) = $1 LIMIT 1`,
        [cleanEmail]
      );
      if (existingEmail.rows[0]) {
        return res.status(409).json({
          error: `Email ${cleanEmail} is already registered (${existingEmail.rows[0].full_name}).`,
        });
      }
    }

    const plan = PLANS[plan_id] || PLANS['fifteen-day'];
    const startDate = start_date || new Date().toISOString().split('T')[0];
    const expiryDate = calculateExpiryDate(startDate, plan.id);
    const amount =
      typeof amount_etb === 'number' && !Number.isNaN(amount_etb)
        ? amount_etb
        : plan.defaultAmountETB;

    const passwordHash = await bcrypt.hash(String(password), 10);

    await client.query('BEGIN');
    const newId = await generateNextTraineeId(client);

    const { rows } = await client.query(
      `INSERT INTO trainees (
        id, full_name, phone, email, password_hash, gender, emergency_contact,
        plan_id, plan_name, plan_price, amount_etb, training_program,
        start_date, expiry_date, status, id_issued, renewal_count, photo_url
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,false,0,$16)
      RETURNING ${TRAINEE_PUBLIC_COLUMNS}`,
      [
        newId,
        cleanName,
        cleanPhone,
        cleanEmail,
        passwordHash,
        gender,
        cleanEmergency,
        plan.id,
        plan.name,
        plan.priceLabel,
        amount,
        training_program,
        startDate,
        expiryDate,
        status,
        String(photo_url || '').trim(),
      ]
    );

    await client.query('COMMIT');
    res.status(201).json({ trainee: rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') {
      const detail = `${err.constraint || ''} ${err.detail || ''}`.toLowerCase();
      if (detail.includes('email')) {
        return res.status(409).json({ error: 'Email address is already registered.' });
      }
      return res.status(409).json({ error: 'Phone number is already registered.' });
    }
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.post('/api/trainees/:id/renew', async (req, res) => {
  const client = await pool.connect();
  try {
    const { id } = req.params;
    const { plan_id, training_program, start_date, amount_paid_etb } = req.body;

    const currentRes = await client.query(
      `SELECT * FROM trainees WHERE id = $1 LIMIT 1`,
      [id]
    );
    const current = currentRes.rows[0];
    if (!current) {
      return res.status(404).json({ error: 'Trainee not found.' });
    }

    const plan = PLANS[plan_id] || PLANS[current.plan_id] || PLANS['fifteen-day'];
    const program = training_program || current.training_program;
    const startDate = start_date || new Date().toISOString().split('T')[0];
    const expiryDate = calculateExpiryDate(startDate, plan.id);
    const paidAmount =
      typeof amount_paid_etb === 'number' && !Number.isNaN(amount_paid_etb)
        ? amount_paid_etb
        : plan.defaultAmountETB;

    await client.query('BEGIN');

    await client.query(
      `INSERT INTO renewals (
        trainee_id, plan_id, plan_name, training_program, start_date, expiry_date, amount_paid_etb
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
      [id, plan.id, plan.name, program, startDate, expiryDate, paidAmount]
    );

    const { rows } = await client.query(
      `UPDATE trainees
       SET plan_id = $1,
           plan_name = $2,
           plan_price = $3,
           training_program = $4,
           start_date = $5,
           expiry_date = $6,
           amount_etb = COALESCE(amount_etb, 0) + $7,
           renewal_count = COALESCE(renewal_count, 0) + 1,
           status = 'Active'
       WHERE id = $8
       RETURNING ${TRAINEE_PUBLIC_COLUMNS}`,
      [plan.id, plan.name, plan.priceLabel, program, startDate, expiryDate, paidAmount, id]
    );

    await client.query('COMMIT');
    res.json({ trainee: rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.get('/api/trainees/:id/renewals', async (req, res) => {
  try {
    const { id } = req.params;

    const traineeCheck = await pool.query(
      `SELECT id, full_name, renewal_count FROM trainees WHERE id = $1 LIMIT 1`,
      [id]
    );
    if (!traineeCheck.rows[0]) {
      return res.status(404).json({ error: 'Trainee not found.' });
    }

    const { rows } = await pool.query(
      `SELECT id, trainee_id, plan_id, plan_name, training_program,
              start_date, expiry_date, amount_paid_etb, created_at
       FROM renewals
       WHERE trainee_id = $1
       ORDER BY created_at DESC, id DESC`,
      [id]
    );

    res.json({
      traineeId: id,
      renewals: rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/trainees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, id_issued, phone, email, password, photo_url, photoUrl } = req.body;
    const resolvedPhoto = typeof photo_url === 'string' ? photo_url : photoUrl;

    if (typeof phone === 'string' && phone.trim()) {
      const cleanPhone = phone.trim();
      const phoneKey = normalizePhoneKey(cleanPhone);
      const dupPhone = await pool.query(
        `SELECT id FROM trainees
         WHERE id <> $1
           AND (TRIM(phone) = $2 OR ($3 <> '' AND RIGHT(REGEXP_REPLACE(phone, '\\D', '', 'g'), 9) = $3))
         LIMIT 1`,
        [id, cleanPhone, phoneKey]
      );
      if (dupPhone.rows[0]) {
        return res
          .status(409)
          .json({ error: 'Phone number already used by another trainee.' });
      }
    }

    if (typeof email === 'string' && email.trim()) {
      const cleanEmail = email.trim().toLowerCase();
      const dupEmail = await pool.query(
        `SELECT id FROM trainees WHERE id <> $1 AND LOWER(TRIM(email)) = $2 LIMIT 1`,
        [id, cleanEmail]
      );
      if (dupEmail.rows[0]) {
        return res
          .status(409)
          .json({ error: 'Email address already used by another trainee.' });
      }
    }

    const updates = [];
    const values = [];

    if (typeof status === 'string') {
      values.push(status);
      updates.push(`status = $${values.length}`);
    }
    if (typeof id_issued === 'boolean') {
      values.push(id_issued);
      updates.push(`id_issued = $${values.length}`);
    }
    if (typeof phone === 'string' && phone.trim()) {
      values.push(phone.trim());
      updates.push(`phone = $${values.length}`);
    }
    if (typeof email === 'string') {
      values.push(email.trim().toLowerCase());
      updates.push(`email = $${values.length}`);
    }
    if (typeof resolvedPhoto === 'string') {
      values.push(resolvedPhoto.trim());
      updates.push(`photo_url = $${values.length}`);
    }
    if (typeof password === 'string' && password.trim().length >= 6) {
      const hash = await bcrypt.hash(password.trim(), 10);
      values.push(hash);
      updates.push(`password_hash = $${values.length}`);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'No valid fields provided to update.' });
    }

    values.push(id);
    const { rows } = await pool.query(
      `UPDATE trainees
       SET ${updates.join(', ')}
       WHERE id = $${values.length}
       RETURNING ${TRAINEE_PUBLIC_COLUMNS}`,
      values
    );

    if (!rows[0]) {
      return res.status(404).json({ error: 'Trainee not found.' });
    }

    res.json({ trainee: rows[0] });
  } catch (err) {
    if (err.code === '23505') {
      const detail = `${err.constraint || ''} ${err.detail || ''}`.toLowerCase();
      if (detail.includes('email')) {
        return res
          .status(409)
          .json({ error: 'Email address already used by another trainee.' });
      }
      return res
        .status(409)
        .json({ error: 'Phone number already used by another trainee.' });
    }
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/trainees/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rowCount } = await pool.query(`DELETE FROM trainees WHERE id = $1`, [id]);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Trainee not found.' });
    }
    res.json({ deleted: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/announcements', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, type, title, event_date, badge, summary, created_at
       FROM announcements
       ORDER BY event_date DESC, created_at DESC`
    );
    res.json({ announcements: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/announcements', async (req, res) => {
  const client = await pool.connect();
  try {
    const { type = 'Event', title, event_date, badge = 'Golden Gym', summary } = req.body;
    if (!title || !summary) {
      return res.status(400).json({ error: 'title and summary are required.' });
    }

    const dateVal = event_date || new Date().toISOString().split('T')[0];

    await client.query('BEGIN');
    const newId = await generateNextAnnouncementId(client);

    const { rows } = await client.query(
      `INSERT INTO announcements (id, type, title, event_date, badge, summary)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, type, title, event_date, badge, summary, created_at`,
      [
        newId,
        type,
        String(title).trim(),
        dateVal,
        String(badge).trim(),
        String(summary).trim(),
      ]
    );

    await client.query('COMMIT');
    res.status(201).json({ announcement: rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: err.message });
  } finally {
    client.release();
  }
});

app.delete('/api/announcements/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rowCount } = await pool.query(`DELETE FROM announcements WHERE id = $1`, [
      id,
    ]);
    if (rowCount === 0) {
      return res.status(404).json({ error: 'Announcement not found.' });
    }
    res.json({ deleted: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/contact', async (req, res) => {
  try {
    const {
      full_name,
      phone = '',
      email = '',
      subject = 'Gym Inquiry',
      message,
    } = req.body;

    if (!full_name || !message) {
      return res
        .status(400)
        .json({ error: 'full_name and message are required.' });
    }

    const { rows } = await pool.query(
      `INSERT INTO contact_messages (full_name, phone, email, subject, message)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        String(full_name).trim(),
        String(phone).trim(),
        String(email).trim(),
        String(subject).trim(),
        String(message).trim(),
      ]
    );

    res.status(201).json({ inquiry: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/contact', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `SELECT * FROM contact_messages ORDER BY created_at DESC`
    );
    res.json({ inquiries: rows });
  } catch (err) {
    if (err.code === '42P01') {
      return res.json({ inquiries: [] });
    }
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/contact/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await pool.query(
      `UPDATE contact_messages SET is_read = TRUE WHERE id = $1 RETURNING *`,
      [id]
    );
    if (!rows[0]) {
      return res.status(404).json({ error: 'Inquiry not found.' });
    }
    res.json({ inquiry: rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

ensureSuperAdminSeeded().then(() => {
  app.listen(PORT, () => {
    console.log(`Golden Gym API server running on http://localhost:${PORT}`);
  });
});