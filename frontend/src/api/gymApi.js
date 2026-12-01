const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

function normalizeTrainee(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone,
    email: row.email || '',
    gender: row.gender,
    emergencyContact: row.emergency_contact,
    planId: row.plan_id,
    planName: row.plan_name,
    planPrice: row.plan_price,
    amountETB: Number(row.amount_etb) || 0,
    trainingProgram: row.training_program,
    startDate: String(row.start_date || '').split('T')[0],
    expiryDate: String(row.expiry_date || '').split('T')[0],
    status: row.status,
    idIssued: Boolean(row.id_issued),
    renewalCount: Number(row.renewal_count) || 0,
    photoUrl: row.photo_url || '',
    createdAt: String(row.created_at || '').split('T')[0],
  };
}

function normalizeAnnouncement(row) {
  if (!row) return null;
  return {
    id: row.id,
    type: row.type,
    title: row.title,
    date: String(row.event_date || row.date || '').split('T')[0],
    badge: row.badge,
    summary: row.summary,
    createdAt: String(row.created_at || '').split('T')[0],
  };
}

function normalizeContact(row) {
  if (!row) return null;
  return {
    id: row.id,
    fullName: row.full_name,
    phone: row.phone || '',
    email: row.email || '',
    subject: row.subject || 'Inquiry',
    message: row.message || '',
    isRead: Boolean(row.is_read),
    createdAt: String(row.created_at || '').split('T')[0],
  };
}

export const gymApi = {
  async getHealth() {
    const res = await fetch(`${API_BASE}/health`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Health check failed (${res.status})`);
    return data;
  },

  async getPlans() {
    const res = await fetch(`${API_BASE}/plans`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to load plans (${res.status})`);
    return data.plans || [];
  },

  // --- AUTH: ADMIN & SUPER ADMIN ---
  async adminLogin({ identifier, password }) {
    const res = await fetch(`${API_BASE}/auth/admin-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Admin login failed (${res.status})`);
    return data.admin;
  },

  async getAdmins() {
    const res = await fetch(`${API_BASE}/admins`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to load admins (${res.status})`);
    return data.admins || [];
  },

  async createAdmin({ fullName, phone, email = '', password }) {
    const res = await fetch(`${API_BASE}/admins`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: fullName,
        phone,
        email,
        password,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to create admin (${res.status})`);
    return data.admin;
  },

  async deleteAdmin(id) {
    const res = await fetch(`${API_BASE}/admins/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to delete admin (${res.status})`);
    return data;
  },

  // --- AUTH: TRAINEE ---
  async traineeLogin({ identifier, password }) {
    const res = await fetch(`${API_BASE}/auth/trainee-login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Login failed (${res.status})`);
    return normalizeTrainee(data.trainee);
  },

  // --- FORGOT PASSWORD (2-STEP OTP) ---
  async requestPasswordOtp({ role = 'trainee', identifier }) {
    const res = await fetch(`${API_BASE}/auth/forgot-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, identifier }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to send code (${res.status})`);
    return data;
  },

  async resetPasswordWithOtp({ role = 'trainee', userId, otp, newPassword }) {
    const res = await fetch(`${API_BASE}/auth/reset-password-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role, userId, otp, newPassword }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Password reset failed (${res.status})`);
    return data;
  },

  // --- TRAINEES ---
  async getTrainees() {
    const res = await fetch(`${API_BASE}/trainees`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to load trainees (${res.status})`);
    return {
      trainees: (data.trainees || []).map(normalizeTrainee),
      incomeByPlan: data.incomeByPlan || null,
    };
  },

  async createTrainee(payload) {
    const res = await fetch(`${API_BASE}/trainees`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: payload.fullName,
        phone: payload.phone,
        email: payload.email || '',
        password: payload.password,
        gender: payload.gender,
        emergency_contact: payload.emergencyContact,
        plan_id: payload.planId,
        training_program: payload.trainingProgram,
        start_date: payload.startDate,
        amount_etb: payload.amountETB,
        status: payload.status || 'Active',
        photo_url: payload.photoUrl || '',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Registration failed (${res.status})`);
    return normalizeTrainee(data.trainee);
  },

  async renewTrainee(id, { planId, trainingProgram, startDate, amountPaidETB }) {
    const res = await fetch(`${API_BASE}/trainees/${encodeURIComponent(id)}/renew`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plan_id: planId,
        training_program: trainingProgram,
        start_date: startDate,
        amount_paid_etb: amountPaidETB,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Renewal failed (${res.status})`);
    return normalizeTrainee(data.trainee);
  },

  async getTraineeRenewals(id) {
    const res = await fetch(`${API_BASE}/trainees/${encodeURIComponent(id)}/renewals`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to load renewals (${res.status})`);
    return data.renewals || [];
  },

  async updateTrainee(id, patch) {
    const res = await fetch(`${API_BASE}/trainees/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Update failed (${res.status})`);
    return normalizeTrainee(data.trainee);
  },

  async deleteTrainee(id) {
    const res = await fetch(`${API_BASE}/trainees/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Delete failed (${res.status})`);
    return data;
  },

  // --- ANNOUNCEMENTS ---
  async getAnnouncements() {
    const res = await fetch(`${API_BASE}/announcements`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to load announcements (${res.status})`);
    return (data.announcements || []).map(normalizeAnnouncement);
  },

  async createAnnouncement({ type, title, date, badge, summary }) {
    const res = await fetch(`${API_BASE}/announcements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type,
        title,
        event_date: date,
        badge,
        summary,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to publish (${res.status})`);
    return normalizeAnnouncement(data.announcement);
  },

  async deleteAnnouncement(id) {
    const res = await fetch(`${API_BASE}/announcements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to delete (${res.status})`);
    return data;
  },

  // --- CONTACT MESSAGES ---
  async sendContactMessage({ fullName, phone, email, subject, message }) {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        full_name: fullName,
        phone,
        email,
        subject,
        message,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return normalizeContact(data.inquiry);
  },

  async getContactMessages() {
    const res = await fetch(`${API_BASE}/contact`);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to load messages (${res.status})`);
    return (data.inquiries || []).map(normalizeContact);
  },

  async markContactRead(id) {
    const res = await fetch(`${API_BASE}/contact/${encodeURIComponent(id)}/read`, {
      method: 'PATCH',
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `Failed to mark read (${res.status})`);
    return normalizeContact(data.inquiry);
  },
};