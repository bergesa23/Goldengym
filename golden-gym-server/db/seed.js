const bcrypt = require('bcryptjs');
require('dotenv').config();

const { pool } = require('./pool');
const { PLANS, calculateExpiryDate } = require('../config/plans');

function daysAgoIso(days) {
  const dt = new Date();
  dt.setUTCDate(dt.getUTCDate() - days);
  return dt.toISOString().split('T')[0];
}

async function seed() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const defaultHash = await bcrypt.hash('password123', 10);

    const sampleTrainees = [
      {
        id: 'GG-2026-101',
        full_name: 'Dawit Kebede',
        phone: '+251911200101',
        email: 'dawit.kebede@example.com',
        password_hash: defaultHash,
        gender: 'Male',
        emergency_contact: '+251911200901',
        plan_id: 'fifteen-day',
        training_program: 'Resistance Training',
        start_date: daysAgoIso(3),
        amount_etb: PLANS['fifteen-day'].defaultAmountETB, // 500 ETB
        status: 'Active',
        id_issued: true,
        renewal_count: 0,
      },
      {
        id: 'GG-2026-102',
        full_name: 'Selamawit Tadesse',
        phone: '+251922200102',
        email: 'selamawit.t@example.com',
        password_hash: defaultHash,
        gender: 'Female',
        emergency_contact: '+251911200902',
        plan_id: 'monthly',
        training_program: 'Mixed Aerobics & Resistance',
        start_date: daysAgoIso(7),
        amount_etb: PLANS.monthly.defaultAmountETB, // 1000 ETB
        status: 'Active',
        id_issued: true,
        renewal_count: 1,
      },
      {
        id: 'GG-2026-103',
        full_name: 'Yohannes Mekonnen',
        phone: '+251933200103',
        email: '',
        password_hash: defaultHash,
        gender: 'Male',
        emergency_contact: '+251911200903',
        plan_id: 'three-month',
        training_program: 'Athletic & Turf Conditioning',
        start_date: daysAgoIso(14),
        amount_etb: PLANS['three-month'].defaultAmountETB, // 3000 ETB
        status: 'Active',
        id_issued: false,
        renewal_count: 0,
      },
      {
        id: 'GG-2026-104',
        full_name: 'Hanna Girma',
        phone: '+251944200104',
        email: 'hanna.girma@example.com',
        password_hash: defaultHash,
        gender: 'Female',
        emergency_contact: '+251911200904',
        plan_id: 'fifteen-day',
        training_program: 'Weight Loss & Cardio',
        start_date: daysAgoIso(10),
        amount_etb: PLANS['fifteen-day'].defaultAmountETB, // 500 ETB
        status: 'Pending Payment',
        id_issued: false,
        renewal_count: 0,
      },
      {
        id: 'GG-2026-105',
        full_name: 'Bereket Alemu',
        phone: '+251955200105',
        email: '',
        password_hash: defaultHash,
        gender: 'Male',
        emergency_contact: '+251911200905',
        plan_id: 'six-month',
        training_program: 'Bodybuilding & Hypertrophy',
        start_date: daysAgoIso(20),
        amount_etb: PLANS['six-month'].defaultAmountETB, // 5500 ETB
        status: 'Active',
        id_issued: true,
        renewal_count: 1,
      },
    ];

    for (const t of sampleTrainees) {
      const plan = PLANS[t.plan_id];
      const expiryDate = calculateExpiryDate(t.start_date, t.plan_id);

      await client.query(
        `INSERT INTO trainees (
          id, full_name, phone, email, password_hash, gender, emergency_contact,
          plan_id, plan_name, plan_price, amount_etb, training_program,
          start_date, expiry_date, status, id_issued, renewal_count
        ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
        ON CONFLICT (id) DO NOTHING`,
        [
          t.id,
          t.full_name,
          t.phone,
          t.email,
          t.password_hash,
          t.gender,
          t.emergency_contact,
          plan.id,
          plan.name,
          plan.priceLabel,
          t.amount_etb,
          t.training_program,
          t.start_date,
          expiryDate,
          t.status,
          t.id_issued,
          t.renewal_count,
        ]
      );
    }

    // Seed sample renewal records only if none exist yet
    const existingRenewals = await client.query('SELECT COUNT(*)::int AS count FROM renewals');
    if (existingRenewals.rows[0].count === 0) {
      const selamStart = daysAgoIso(7);
      await client.query(
        `INSERT INTO renewals (
          trainee_id, plan_id, plan_name, training_program, start_date, expiry_date, amount_paid_etb
        ) VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          'GG-2026-102',
          PLANS.monthly.id,
          PLANS.monthly.name,
          'Mixed Aerobics & Resistance',
          selamStart,
          calculateExpiryDate(selamStart, 'monthly'),
          PLANS.monthly.defaultAmountETB,
        ]
      );
    }

    const sampleAnnouncements = [
      {
        id: 'ANN-SEED-001',
        type: 'News',
        title: '15-Day Conditioning Pass Available for 500 ETB',
        event_date: daysAgoIso(2),
        badge: 'New Plan',
        summary:
          'Start with a 15-day membership for 500 ETB with full access to the strength floor and turf conditioning studio in Durame.',
      },
      {
        id: 'ANN-SEED-002',
        type: 'Event',
        title: 'Saturday Morning Turf & Endurance Session',
        event_date: daysAgoIso(0),
        badge: 'Turf Zone',
        summary:
          'Join our coaching team on the green turf floor for sled pushes, core circuits, and agility drills.',
      },
      {
        id: 'ANN-SEED-003',
        type: 'Update',
        title: 'Daily Hours: 6:00 AM – 9:30 PM',
        event_date: daysAgoIso(5),
        badge: 'Schedule',
        summary:
          'Trainees can book or renew plans and print member ID cards directly through the Golden Gym desk and portal.',
      },
    ];

    for (const ann of sampleAnnouncements) {
      await client.query(
        `INSERT INTO announcements (id, type, title, event_date, badge, summary)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id) DO NOTHING`,
        [ann.id, ann.type, ann.title, ann.event_date, ann.badge, ann.summary]
      );
    }

    await client.query('COMMIT');
    console.log('Seed completed: trainees, renewals, and announcements populated.');
    console.log('Sample trainee login password: password123 (e.g., +251911200101 or GG-2026-101)');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();