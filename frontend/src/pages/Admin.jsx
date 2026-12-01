import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  Dumbbell,
  Search,
  IdCard,
  CheckCircle2,
  Clock,
  Printer,
  X,
  ArrowLeft,
  User,
  Phone,
  ShieldCheck,
  Trash2,
  Camera,
  KeyRound,
  AlertTriangle,
  Wallet,
  Layers,
  RefreshCw,
  Bell,
  UserPlus,
  MessageSquare,
  CheckCheck,
  Megaphone,
  PlusCircle,
} from 'lucide-react';
import { MEMBERSHIP_PLANS, TRAINING_PROGRAMS } from '../data/mockGymData';
import { gymApi } from '../api/gymApi';

const NOTIF_READ_KEY = 'golden_gym_admin_notif_read';
const NOTIF_DISMISSED_KEY = 'golden_gym_admin_notif_dismissed';
const MAX_PRINT_BATCH = 6;

function extractAmount(member) {
  if (typeof member.amountETB === 'number' && !Number.isNaN(member.amountETB)) {
    return member.amountETB;
  }
  const match = String(member.planPrice || '').match(/\d[\d,]*/);
  return match ? Number(match[0].replace(/,/g, '')) : 0;
}

function extractPlanBaseAmount(plan) {
  if (!plan) return 0;
  if (plan.id === 'fifteen-day') return 500;
  const match = String(plan.price || '').match(/\d[\d,]*/);
  return match ? Number(match[0].replace(/,/g, '')) : 0;
}

function calculateNextExpiry(startDateStr, planId) {
  const cleanDate = String(startDateStr || '').split('T')[0];
  const date = new Date(`${cleanDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().split('T')[0];
  if (planId === 'daily') date.setDate(date.getDate() + 1);
  else if (planId === 'fifteen-day') date.setDate(date.getDate() + 15);
  else if (planId === 'monthly') date.setMonth(date.getMonth() + 1);
  else if (planId === 'three-month') date.setMonth(date.getMonth() + 3);
  else if (planId === 'six-month') date.setMonth(date.getMonth() + 6);
  return date.toISOString().split('T')[0];
}

function getSuggestedRenewalStart(oldExpiryStr) {
  const today = new Date();
  const todayStr = today.toISOString().split('T')[0];
  const cleanExp = String(oldExpiryStr || '').split('T')[0];
  if (!cleanExp) return todayStr;
  const oldExp = new Date(`${cleanExp}T00:00:00`);
  if (Number.isNaN(oldExp.getTime())) return todayStr;
  if (oldExp >= new Date(`${todayStr}T00:00:00`)) {
    oldExp.setDate(oldExp.getDate() + 1);
    return oldExp.toISOString().split('T')[0];
  }
  return todayStr;
}

function getExpiryInfo(startDateStr, expiryDateStr) {
  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const cleanExp = String(expiryDateStr || '').split('T')[0];
  const exp = new Date(`${cleanExp}T00:00:00`);
  if (!cleanExp || Number.isNaN(exp.getTime())) {
    return { daysLeft: 99, progressPct: 100, isWarning: false, isExpired: false };
  }

  const diffMs = exp.getTime() - todayStart.getTime();
  const daysLeft = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  const isExpired = daysLeft <= 0;
  const isWarning = daysLeft >= 1 && daysLeft <= 6;

  const cleanStart = String(startDateStr || '').split('T')[0];
  const start = new Date(`${cleanStart}T00:00:00`);
  let progressPct = 50;
  if (!Number.isNaN(start.getTime()) && exp.getTime() > start.getTime()) {
    const totalSpan = exp.getTime() - start.getTime();
    const elapsed = todayStart.getTime() - start.getTime();
    progressPct = Math.min(100, Math.max(6, Math.round((elapsed / totalSpan) * 100)));
  } else if (isExpired) {
    progressPct = 100;
  }

  return {
    daysLeft,
    progressPct,
    isWarning,
    isExpired,
  };
}

function safeGetStorage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function loadJsonArray(key) {
  const storage = safeGetStorage();
  if (!storage) return [];
  try {
    const raw = storage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveJsonArray(key, arr) {
  const storage = safeGetStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(arr));
  } catch {
    // Ignore storage errors
  }
}

function compressProfileImage(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        if (width > height) {
          if (width > maxSize) {
            height = Math.round((height * maxSize) / width);
            width = maxSize;
          }
        } else if (height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function WhiteGymIdCard({ member, wide = true }) {
  const numericCode = String(member.id || '0').replace(/\D/g, '').padEnd(12, '0');
  const startDisp = String(member.startDate || '').split('T')[0];
  const expiryDisp = String(member.expiryDate || '').split('T')[0];

  return (
    <div
      className={`gym-print-card relative w-full overflow-hidden rounded-xl border-2 border-gym-orange bg-white text-gym-dark shadow-md break-inside-avoid ${
        wide ? 'p-5 sm:p-6' : 'p-4 sm:p-5'
      }`}
    >
      <Dumbbell className="pointer-events-none absolute -bottom-4 -right-4 h-36 w-36 -rotate-12 text-gym-orange/15 print:hidden" />

      <div className="relative z-10 flex items-center justify-between gap-3 border-b-2 border-gym-orange/50 pb-2.5">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-gym-dark text-gym-orange">
            <Dumbbell className="h-4 w-4 stroke-[2.5]" />
          </div>
          <div className="flex h-7 w-2 flex-col overflow-hidden rounded">
            <span className="flex-1 bg-gym-orange" />
            <span className="flex-1 bg-gym-amber" />
            <span className="flex-1 bg-gym-turf" />
          </div>
        </div>

        <div className="text-center leading-tight">
          <p className="text-[10px] font-bold uppercase tracking-widest text-gym-orange">
            Durame • Strength &amp; Turf Studio
          </p>
          <h3 className="font-heading text-lg font-bold uppercase text-gym-dark sm:text-2xl">
            Golden Gym Member ID Card
          </h3>
        </div>

        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-gym-orange/50 bg-gym-dark text-gym-amber">
          <ShieldCheck className="h-4 w-4" />
        </div>
      </div>

      <div className="relative z-10 mt-3.5 grid grid-cols-12 items-center gap-4 sm:gap-5">
        <div className="col-span-4 sm:col-span-3">
          <div className="h-28 w-full overflow-hidden rounded-lg border border-gym-dark/25 bg-gray-100">
            {member.photoUrl ? (
              <img
                src={member.photoUrl}
                alt={member.fullName}
                className="h-full w-full object-cover object-top"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gray-100 text-gray-500">
                <User className="h-8 w-8 text-gym-orange" />
                <span className="mt-1 text-[9px] font-bold uppercase">No Photo</span>
              </div>
            )}
          </div>
        </div>

        <div className="col-span-8 space-y-2 sm:col-span-9">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-500">
              Full Name / Trainee
            </p>
            <p className="font-heading text-xl font-bold uppercase leading-none text-gym-dark sm:text-2xl">
              {member.fullName}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-500">
                Training Program
              </p>
              <p className="text-xs font-bold text-gym-dark">
                {member.trainingProgram}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-500">
                Membership Plan
              </p>
              <p className="text-xs font-bold text-gym-orange">{member.planName}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-500">
                Start Date
              </p>
              <p className="font-mono text-xs font-bold text-gym-dark">
                {startDisp}
              </p>
            </div>
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-gray-500">
                Valid Until
              </p>
              <p className="font-mono text-xs font-bold text-gym-dark">
                {expiryDisp}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-gray-700">
              {member.phone} • {member.gender}
            </p>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                member.status === 'Active'
                  ? 'bg-gym-turf text-white'
                  : 'bg-gym-orange text-gym-dark'
              }`}
            >
              {member.status}
            </span>
          </div>
        </div>
      </div>

      <div className="relative z-10 mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 pt-2.5">
        <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-gray-700">
          {member.id} • Emg: {member.emergencyContact}
        </span>

        <div className="flex items-center gap-2 rounded bg-gym-dark px-2.5 py-0.5">
          <span className="font-heading text-[10px] font-bold uppercase tracking-widest text-gym-amber">
            GID
          </span>
          <span className="font-mono text-xs font-bold tracking-widest text-white">
            {numericCode}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const [currentAdmin, setCurrentAdmin] = useState(() => {
    try {
      const raw = sessionStorage.getItem('golden_gym_admin_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [authed, setAuthed] = useState(
    () =>
      Boolean(sessionStorage.getItem('golden_gym_admin_user')) ||
      sessionStorage.getItem('golden_gym_admin_authed') === 'true'
  );

  // Direct Gate Login (when visiting /admin directly without going through /login)
  const [gateIdentifier, setGateIdentifier] = useState('');
  const [gatePassword, setGatePassword] = useState('');
  const [gateLoading, setGateLoading] = useState(false);
  const [gateError, setGateError] = useState('');

  // Super Admin: Manage Admins State
  const [adminsList, setAdminsList] = useState([]);
  const [manageAdminsOpen, setManageAdminsOpen] = useState(false);
  const [newAdminForm, setNewAdminForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
  });
  const [adminFormError, setAdminFormError] = useState('');
  const [adminFormSuccess, setAdminFormSuccess] = useState('');

  // Announcements State
  const [announcementsModalOpen, setAnnouncementsModalOpen] = useState(false);
  const [announcements, setAnnouncements] = useState([]);
  const [annForm, setAnnForm] = useState({
    type: 'Event',
    title: '',
    date: new Date().toISOString().split('T')[0],
    badge: 'Golden Gym Update',
    summary: '',
  });
  const [annStatusMsg, setAnnStatusMsg] = useState('');

  // Trainees & DB State
  const [members, setMembers] = useState([]);
  const [apiIncome, setApiIncome] = useState(null);
  const [loadingDb, setLoadingDb] = useState(false);
  const [dbError, setDbError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Notifications State
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifFilter, setNotifFilter] = useState('All');
  const [contactMessages, setContactMessages] = useState([]);
  const [readNotifIds, setReadNotifIds] = useState([]);
  const [dismissedNotifIds, setDismissedNotifIds] = useState([]);

  // ID Cards & Batch Print State
  const [selectedMember, setSelectedMember] = useState(null);
  const [selectedBatchIds, setSelectedBatchIds] = useState([]);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchNotice, setBatchNotice] = useState('');

  // Renewal Modal State
  const [renewTarget, setRenewTarget] = useState(null);
  const [renewForm, setRenewForm] = useState({
    planId: 'fifteen-day',
    trainingProgram: '',
    startDate: '',
    amountPaidETB: 500,
  });
  const [renewSavedMsg, setRenewSavedMsg] = useState('');

  // Trainee Credentials Reset State
  const [resetTarget, setResetTarget] = useState(null);
  const [resetForm, setResetForm] = useState({
    phone: '',
    email: '',
    password: '',
  });
  const [resetSavedMsg, setResetSavedMsg] = useState('');

  const syncFromPostgreSQL = async () => {
    setLoadingDb(true);
    setDbError('');
    try {
      const [{ trainees, incomeByPlan }, inquiries, liveAnnouncements, loadedAdmins] =
        await Promise.all([
          gymApi.getTrainees(),
          gymApi.getContactMessages().catch(() => []),
          gymApi.getAnnouncements().catch(() => []),
          gymApi.getAdmins().catch(() => []),
        ]);
      setMembers(trainees);
      setApiIncome(incomeByPlan);
      setContactMessages(inquiries);
      setAnnouncements(liveAnnouncements);
      setAdminsList(loadedAdmins);
    } catch (err) {
      setDbError(err.message || 'Could not load records from PostgreSQL.');
    } finally {
      setLoadingDb(false);
    }
  };

  useEffect(() => {
    setReadNotifIds(loadJsonArray(NOTIF_READ_KEY));
    setDismissedNotifIds(loadJsonArray(NOTIF_DISMISSED_KEY));
  }, []);

  useEffect(() => {
    if (authed) {
      syncFromPostgreSQL();
    }
  }, [authed]);

  const handleGateLogin = async (e) => {
    e.preventDefault();
    setGateError('');
    setGateLoading(true);
    try {
      const adminUser = await gymApi.adminLogin({
        identifier: gateIdentifier.trim(),
        password: gatePassword,
      });
      sessionStorage.setItem('golden_gym_admin_user', JSON.stringify(adminUser));
      sessionStorage.setItem('golden_gym_admin_authed', 'true');
      setCurrentAdmin(adminUser);
      setAuthed(true);
    } catch (err) {
      setGateError(err.message || 'Invalid admin credentials.');
    } finally {
      setGateLoading(false);
    }
  };

  const handleLockAdmin = () => {
    sessionStorage.removeItem('golden_gym_admin_user');
    sessionStorage.removeItem('golden_gym_admin_authed');
    setCurrentAdmin(null);
    setAuthed(false);
    setGatePassword('');
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    setAdminFormError('');
    setAdminFormSuccess('');

    if (currentAdmin?.role !== 'super_admin') {
      setAdminFormError('Only Super Admin (Biruk Bekele) can create new admins.');
      return;
    }

    if (newAdminForm.password.length < 6) {
      setAdminFormError('Admin password must be at least 6 characters.');
      return;
    }

    try {
      const created = await gymApi.createAdmin({
        fullName: newAdminForm.fullName.trim(),
        phone: newAdminForm.phone.trim(),
        email: newAdminForm.email.trim(),
        password: newAdminForm.password,
      });
      setAdminsList((prev) => [...prev, created]);
      setNewAdminForm({ fullName: '', phone: '', email: '', password: '' });
      setAdminFormSuccess(`Created admin ${created.full_name} (${created.phone}).`);
    } catch (err) {
      setAdminFormError(err.message || 'Could not create admin.');
    }
  };

  const handleDeleteAdminAccount = async (adminItem) => {
    if (adminItem.role === 'super_admin') return;
    if (!window.confirm(`Remove admin access for ${adminItem.full_name}?`)) return;
    try {
      await gymApi.deleteAdmin(adminItem.id);
      setAdminsList((prev) => prev.filter((x) => x.id !== adminItem.id));
    } catch (err) {
      setAdminFormError(err.message || 'Could not remove admin.');
    }
  };

  if (!authed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gym-dark px-4 py-12 text-gym-white">
        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-gym-surface p-6 shadow-2xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gym-orange text-gym-dark">
                <KeyRound className="h-5 w-5" />
              </div>
              <div>
                <h1 className="font-heading text-xl font-bold uppercase">
                  Golden Gym Admin
                </h1>
                <p className="text-[11px] text-gym-gray">
                  Super Admin &amp; Authorized Staff
                </p>
              </div>
            </div>

            <Link
              to="/"
              className="text-xs font-bold uppercase text-gym-gray hover:text-gym-orange"
            >
              Home
            </Link>
          </div>

          {gateError && (
            <p className="mt-4 rounded-lg border border-red-500/40 bg-red-500/15 px-3 py-2 text-xs font-semibold text-red-400">
              {gateError}
            </p>
          )}

          <form onSubmit={handleGateLogin} className="mt-5 space-y-4">
            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gym-gray">
                Admin Phone or Email
              </label>
              <input
                type="text"
                required
                autoFocus
                placeholder="0984 688 063"
                value={gateIdentifier}
                onChange={(e) => setGateIdentifier(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2.5 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold uppercase tracking-wider text-gym-gray">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="Enter password"
                value={gatePassword}
                onChange={(e) => setGatePassword(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2.5 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={gateLoading}
              className="w-full rounded-lg bg-gym-orange py-2.5 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber disabled:opacity-60"
            >
              {gateLoading ? 'Signing In...' : 'Unlock Admin Dashboard'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    if (!annForm.title.trim() || !annForm.summary.trim()) return;
    try {
      const created = await gymApi.createAnnouncement({
        type: annForm.type,
        title: annForm.title.trim(),
        date: annForm.date,
        badge: annForm.badge.trim() || annForm.type,
        summary: annForm.summary.trim(),
      });
      setAnnouncements((prev) => [created, ...prev]);
      setAnnForm({
        type: 'Event',
        title: '',
        date: new Date().toISOString().split('T')[0],
        badge: 'Golden Gym Update',
        summary: '',
      });
      setAnnStatusMsg('Published to PostgreSQL!');
      setTimeout(() => setAnnStatusMsg(''), 2000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      await gymApi.deleteAnnouncement(id);
      setAnnouncements((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const todayStr = new Date().toISOString().split('T')[0];

  const expiryNotifications = members
    .map((m) => ({ member: m, exp: getExpiryInfo(m.startDate, m.expiryDate) }))
    .filter(({ exp }) => exp.isExpired || exp.isWarning)
    .map(({ member, exp }) => ({
      id: `EXP-${member.id}-${String(member.expiryDate).split('T')[0]}`,
      category: 'Expiry',
      title: exp.isExpired
        ? `Membership Expired: ${member.fullName}`
        : `Expiring in ${exp.daysLeft} day${exp.daysLeft === 1 ? '' : 's'}: ${member.fullName}`,
      detail: `${member.planName} (${member.trainingProgram}) • Exp: ${
        String(member.expiryDate).split('T')[0]
      }`,
      date: String(member.expiryDate).split('T')[0],
      memberId: member.id,
    }));

  const registrationNotifications = members
    .filter((m) => {
      if (m.status === 'Pending Payment') return true;
      const createdClean = String(m.createdAt || '').split('T')[0];
      if (!createdClean) return false;
      const created = new Date(`${createdClean}T00:00:00`);
      const now = new Date(`${todayStr}T00:00:00`);
      const diffDays = Math.floor((now - created) / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 7;
    })
    .map((m) => ({
      id: `REG-${m.id}`,
      category: 'Registration',
      title: `New Registration: ${m.fullName} (${m.id})`,
      detail: `${m.planName} • ${m.trainingProgram} • Status: ${m.status}`,
      date: String(m.createdAt || todayStr).split('T')[0],
      memberId: m.id,
    }));

  const contactNotifications = contactMessages.map((msg) => ({
    id: `CONTACT-${msg.id}`,
    category: 'Contact',
    title: `Contact / Trial Inquiry: ${msg.fullName || 'Visitor'}`,
    detail: `${msg.subject || 'Inquiry'} • ${msg.phone || ''} — "${msg.message || ''}"`,
    date: String(msg.createdAt || todayStr).split('T')[0],
    inquiryId: msg.id,
  }));

  const allNotifications = [
    ...expiryNotifications,
    ...registrationNotifications,
    ...contactNotifications,
  ].filter((n) => !dismissedNotifIds.includes(n.id));

  const unreadCount = allNotifications.filter(
    (n) => !readNotifIds.includes(n.id)
  ).length;

  const visibleNotifications =
    notifFilter === 'All'
      ? allNotifications
      : allNotifications.filter((n) => n.category === notifFilter);

  const markNotifRead = async (notif) => {
    if (notif.inquiryId) {
      gymApi.markContactRead(notif.inquiryId).catch(() => {});
    }
    if (readNotifIds.includes(notif.id)) return;
    const next = [...readNotifIds, notif.id];
    setReadNotifIds(next);
    saveJsonArray(NOTIF_READ_KEY, next);
  };

  const markAllNotifsRead = () => {
    const next = Array.from(
      new Set([...readNotifIds, ...allNotifications.map((n) => n.id)])
    );
    setReadNotifIds(next);
    saveJsonArray(NOTIF_READ_KEY, next);
  };

  const dismissNotification = (notif) => {
    if (notif.inquiryId) {
      gymApi.markContactRead(notif.inquiryId).catch(() => {});
    }
    if (dismissedNotifIds.includes(notif.id)) return;
    const next = [...dismissedNotifIds, notif.id];
    setDismissedNotifIds(next);
    saveJsonArray(NOTIF_DISMISSED_KEY, next);
  };

  const handleClearNotificationHistory = () => {
    const idsToClear = visibleNotifications.map((n) => n.id);
    const next = Array.from(new Set([...dismissedNotifIds, ...idsToClear]));
    setDismissedNotifIds(next);
    saveJsonArray(NOTIF_DISMISSED_KEY, next);
  };

  const showBatchMessage = (msg) => {
    setBatchNotice(msg);
    setTimeout(() => {
      setBatchNotice((prev) => (prev === msg ? '' : prev));
    }, 2600);
  };

  const toggleBatchSelect = (memberId) => {
    setSelectedBatchIds((prev) => {
      if (prev.includes(memberId)) {
        return prev.filter((id) => id !== memberId);
      }
      if (prev.length >= MAX_PRINT_BATCH) {
        showBatchMessage(
          `Maximum ${MAX_PRINT_BATCH} ID cards per print batch. Uncheck one first.`
        );
        return prev;
      }
      return [...prev, memberId];
    });
  };

  const handleSelectUpToSix = (visibleList) => {
    const firstSix = visibleList.slice(0, MAX_PRINT_BATCH).map((m) => m.id);
    setSelectedBatchIds(firstSix);
    if (visibleList.length > MAX_PRINT_BATCH) {
      showBatchMessage(
        `Selected first ${MAX_PRINT_BATCH} ID cards (print limit is 1 to ${MAX_PRINT_BATCH} at once).`
      );
    }
  };

  const handleOpenBatchPrint = async () => {
    if (selectedBatchIds.length === 0) {
      showBatchMessage('Select at least 1 trainee (up to 6) to print ID cards.');
      return;
    }
    const cappedIds = selectedBatchIds.slice(0, MAX_PRINT_BATCH);
    setMembers((prev) =>
      prev.map((m) => (cappedIds.includes(m.id) ? { ...m, idIssued: true } : m))
    );
    await Promise.all(
      cappedIds.map((id) => gymApi.updateTrainee(id, { id_issued: true }).catch(() => {}))
    );
    setBatchModalOpen(true);
  };

  const batchMembers = members
    .filter((m) => selectedBatchIds.slice(0, MAX_PRINT_BATCH).includes(m.id))
    .slice(0, MAX_PRINT_BATCH);

  const incomeByPlan =
    apiIncome ||
    members.reduce(
      (acc, m) => {
        const amt = extractAmount(m);
        if (m.planId === 'daily') acc.daily += amt;
        else if (m.planId === 'fifteen-day') acc.fifteenDay += amt;
        else if (m.planId === 'monthly') acc.monthly += amt;
        else if (m.planId === 'three-month') acc.threeMonth += amt;
        else if (m.planId === 'six-month') acc.sixMonth += amt;
        acc.total += amt;
        return acc;
      },
      { daily: 0, fifteenDay: 0, monthly: 0, threeMonth: 0, sixMonth: 0, total: 0 }
    );

  const openRenewModal = (member) => {
    const defaultPlan =
      MEMBERSHIP_PLANS.find((p) => p.id === member.planId) || MEMBERSHIP_PLANS[1];
    setRenewTarget(member);
    setRenewForm({
      planId: defaultPlan.id,
      trainingProgram: member.trainingProgram || TRAINING_PROGRAMS[0].name,
      startDate: getSuggestedRenewalStart(member.expiryDate),
      amountPaidETB: extractPlanBaseAmount(defaultPlan),
    });
    setRenewSavedMsg('');
  };

  const handleRenewPlanChange = (nextPlanId) => {
    const planObj =
      MEMBERSHIP_PLANS.find((p) => p.id === nextPlanId) || MEMBERSHIP_PLANS[1];
    setRenewForm((prev) => ({
      ...prev,
      planId: nextPlanId,
      amountPaidETB: extractPlanBaseAmount(planObj),
    }));
  };

  const handleConfirmRenewal = async (e) => {
    e.preventDefault();
    if (!renewTarget) return;

    try {
      const updated = await gymApi.renewTrainee(renewTarget.id, {
        planId: renewForm.planId,
        trainingProgram: renewForm.trainingProgram,
        startDate: renewForm.startDate,
        amountPaidETB: Number(renewForm.amountPaidETB) || 0,
      });

      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setRenewSavedMsg(`Renewed until ${updated.expiryDate}!`);
      await syncFromPostgreSQL();
      setTimeout(() => {
        setRenewTarget(null);
        setRenewSavedMsg('');
      }, 900);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleToggleStatus = async (member) => {
    const nextStatus = member.status === 'Active' ? 'Pending Payment' : 'Active';
    try {
      const updated = await gymApi.updateTrainee(member.id, { status: nextStatus });
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      if (selectedMember?.id === member.id) {
        setSelectedMember(updated);
      }
    } catch (err) {
      alert(err.message);
    }
  };

  const handleOpenIdCard = async (member) => {
    setSelectedMember({ ...member, idIssued: true });
    try {
      const updated = await gymApi.updateTrainee(member.id, { id_issued: true });
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setSelectedMember(updated);
    } catch {
      // Keep modal open
    }
  };

  const handleAdminPhotoReplace = async (e, member) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressProfileImage(file);
      const updated = await gymApi.updateTrainee(member.id, { photo_url: compressed });
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setSelectedMember(updated);
    } catch {
      alert('Could not process or save photo.');
    }
  };

  const openResetModal = (member) => {
    setResetTarget(member);
    setResetForm({
      phone: member.phone || '',
      email: member.email || '',
      password: '',
    });
    setResetSavedMsg('');
  };

  const handleSaveReset = async (e) => {
    e.preventDefault();
    if (!resetTarget) return;
    try {
      const patch = {
        phone: resetForm.phone.trim() || resetTarget.phone,
        email: resetForm.email.trim(),
      };
      if (resetForm.password.trim().length >= 6) {
        patch.password = resetForm.password.trim();
      }
      const updated = await gymApi.updateTrainee(resetTarget.id, patch);
      setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      setResetSavedMsg('Trainee credentials updated in PostgreSQL!');
      setTimeout(() => {
        setResetTarget(null);
        setResetSavedMsg('');
      }, 800);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteMember = async (id) => {
    if (!window.confirm('Delete this trainee record from PostgreSQL?')) return;
    try {
      await gymApi.deleteTrainee(id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      setSelectedBatchIds((prev) => prev.filter((item) => item !== id));
      if (selectedMember?.id === id) setSelectedMember(null);
      await syncFromPostgreSQL();
    } catch (err) {
      alert(err.message);
    }
  };

  const filteredMembers = members.filter((m) => {
    const exp = getExpiryInfo(m.startDate, m.expiryDate);
    const matchesStatus =
      statusFilter === 'All' ||
      m.status === statusFilter ||
      (statusFilter === 'Expired' && exp.isExpired) ||
      (statusFilter === 'Expiring (1-6d)' && !exp.isExpired && exp.isWarning);

    const q = searchTerm.trim().toLowerCase();
    const matchesQuery =
      !q ||
      m.fullName.toLowerCase().includes(q) ||
      m.id.toLowerCase().includes(q) ||
      m.phone.toLowerCase().includes(q) ||
      m.trainingProgram.toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const activeCount = members.filter((m) => m.status === 'Active').length;
  const expiredCount = members.filter(
    (m) => getExpiryInfo(m.startDate, m.expiryDate).isExpired
  ).length;
  const warningCount = members.filter((m) => {
    const exp = getExpiryInfo(m.startDate, m.expiryDate);
    return !exp.isExpired && exp.isWarning;
  }).length;
  const previewRenewalExpiry = calculateNextExpiry(
    renewForm.startDate,
    renewForm.planId
  );

  return (
    <div className="min-h-screen bg-gym-dark font-sans text-gym-white">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 print:hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gym-gray hover:text-gym-orange"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back to Home
            </Link>
            <h1 className="mt-2 font-heading text-3xl font-bold uppercase sm:text-4xl">
              Golden Gym <span className="text-gym-orange">Admin Dashboard</span>
            </h1>
            {currentAdmin && (
              <p className="mt-1 text-xs text-gym-gray">
                Signed in as{' '}
                <strong className="text-gym-white">{currentAdmin.full_name}</strong> (
                <span className="font-bold uppercase text-gym-amber">
                  {currentAdmin.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                </span>
                )
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={syncFromPostgreSQL}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-gym-surface px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-gray transition hover:border-gym-orange hover:text-gym-white"
            >
              <RefreshCw className={`h-4 w-4 ${loadingDb ? 'animate-spin' : ''}`} />
              Sync DB
            </button>

            <button
              type="button"
              onClick={() => setNotifOpen(true)}
              className="relative inline-flex items-center gap-2 rounded-lg border border-white/15 bg-gym-surface px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange"
            >
              <Bell className="h-4 w-4 text-gym-orange" />
              Notifications
              {unreadCount > 0 && (
                <span className="rounded-full bg-gym-orange px-2 py-0.5 font-mono text-[10px] font-extrabold text-gym-dark">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAnnouncementsModalOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-gym-surface px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-amber transition hover:border-gym-orange"
            >
              <Megaphone className="h-4 w-4" />
              Events &amp; News
            </button>

            {currentAdmin?.role === 'super_admin' && (
              <button
                type="button"
                onClick={() => {
                  setAdminFormError('');
                  setAdminFormSuccess('');
                  setManageAdminsOpen(true);
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-gym-orange/50 bg-gym-surface px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-amber transition hover:bg-gym-orange hover:text-gym-dark"
              >
                <ShieldCheck className="h-4 w-4" />
                Manage Admins
              </button>
            )}

            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-gym-orange px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
            >
              <UserPlus className="h-4 w-4" />
              Register Trainee
            </Link>

            <button
              type="button"
              onClick={handleLockAdmin}
              className="rounded-lg border border-white/15 bg-gym-surface px-3 py-2.5 text-xs font-bold uppercase text-gym-gray hover:border-red-500/40 hover:text-red-400"
            >
              Lock
            </button>
          </div>
        </div>

        {dbError && (
          <p className="mt-4 rounded-lg border border-red-500/40 bg-red-500/15 px-4 py-2.5 text-xs font-semibold text-red-400">
            {dbError}
          </p>
        )}

        {/* KPI Cards */}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-gym-surface p-5">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-gym-gray">
              <span>Total Trainees</span>
              <Dumbbell className="h-4 w-4 text-gym-orange" />
            </div>
            <p className="mt-2 font-heading text-3xl font-bold text-gym-white">
              {members.length}
            </p>
            <p className="mt-1 text-xs text-emerald-400">{activeCount} Active</p>
          </div>

          <div className="rounded-2xl border border-yellow-400/30 bg-gym-surface p-5">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-gym-gray">
              <span>Expiring (1–6 Days)</span>
              <Clock className="h-4 w-4 text-yellow-400" />
            </div>
            <p className="mt-2 font-heading text-3xl font-bold text-yellow-300">
              {warningCount}
            </p>
            <p className="mt-1 text-xs text-gym-gray">Yellow warning window</p>
          </div>

          <div className="rounded-2xl border border-red-500/35 bg-gym-surface p-5">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-gym-gray">
              <span>Expired Plans</span>
              <AlertTriangle className="h-4 w-4 text-red-400" />
            </div>
            <p className="mt-2 font-heading text-3xl font-bold text-red-400">
              {expiredCount}
            </p>
            <p className="mt-1 text-xs text-gym-gray">Renew to continue</p>
          </div>

          <div className="rounded-2xl border border-gym-orange/30 bg-gym-surface p-5">
            <div className="flex items-center justify-between text-xs font-bold uppercase text-gym-gray">
              <span>Total Revenue</span>
              <Wallet className="h-4 w-4 text-gym-orange" />
            </div>
            <p className="mt-2 font-heading text-3xl font-bold text-gym-orange">
              {Number(incomeByPlan.total || 0).toLocaleString()} ETB
            </p>
            <p className="mt-1 text-xs text-gym-gray">
              15-Day: {Number(incomeByPlan.fifteenDay || 0).toLocaleString()} ETB
            </p>
          </div>
        </div>

        {/* Search, Filter & Batch ID Controls */}
        <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-gym-surface p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gym-gray" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search trainee name, ID, phone, or program..."
              className="w-full rounded-lg border border-white/15 bg-gym-dark py-2.5 pl-10 pr-4 text-sm text-gym-white placeholder-gym-gray/60 focus:border-gym-orange focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Active', 'Expiring (1-6d)', 'Expired', 'Pending Payment'].map(
              (tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wider transition ${
                    statusFilter === tab
                      ? 'bg-gym-orange text-gym-dark'
                      : 'border border-white/15 bg-gym-dark text-gym-gray hover:text-gym-white'
                  }`}
                >
                  {tab}
                </button>
              )
            )}

            <button
              type="button"
              onClick={() => handleSelectUpToSix(filteredMembers)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-gym-dark px-3 py-2 text-xs font-bold uppercase text-gym-gray hover:border-gym-orange hover:text-gym-white"
            >
              <Layers className="h-3.5 w-3.5" />
              Pick Up to 6
            </button>

            <button
              type="button"
              onClick={handleOpenBatchPrint}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gym-orange px-3.5 py-2 text-xs font-bold uppercase text-gym-dark transition hover:bg-gym-amber"
            >
              <Printer className="h-3.5 w-3.5" />
              Print Batch ({selectedBatchIds.length}/6)
            </button>
          </div>
        </div>

        {batchNotice && (
          <p className="mt-3 rounded-lg border border-yellow-400/40 bg-yellow-400/15 px-4 py-2 text-xs font-semibold text-yellow-200">
            {batchNotice}
          </p>
        )}

        {/* Trainees Table */}
        <div className="mt-6 overflow-x-auto rounded-2xl border border-white/10 bg-gym-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-gym-dark/80 text-[11px] font-bold uppercase tracking-wider text-gym-gray">
              <tr>
                <th className="px-4 py-3.5">Batch</th>
                <th className="px-4 py-3.5">Trainee</th>
                <th className="px-4 py-3.5">Plan &amp; Program</th>
                <th className="px-4 py-3.5">Expiry Progress Bar</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {filteredMembers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-xs text-gym-gray">
                    {loadingDb
                      ? 'Loading trainees from PostgreSQL...'
                      : 'No trainees match your current filter.'}
                  </td>
                </tr>
              ) : (
                filteredMembers.map((m) => {
                  const exp = getExpiryInfo(m.startDate, m.expiryDate);
                  const checked = selectedBatchIds.includes(m.id);
                  const expiryShort = String(m.expiryDate || '').split('T')[0];

                  const barColor = exp.isExpired
                    ? 'bg-red-500'
                    : exp.isWarning
                    ? 'bg-yellow-400'
                    : 'bg-emerald-400';

                  const daysTextColor = exp.isExpired
                    ? 'text-red-400'
                    : exp.isWarning
                    ? 'text-yellow-300'
                    : 'text-emerald-400';

                  const daysLabel = exp.isExpired
                    ? exp.daysLeft === 0
                      ? 'Expires today'
                      : `Expired (${Math.abs(exp.daysLeft)}d ago)`
                    : `${exp.daysLeft} day${exp.daysLeft === 1 ? '' : 's'} left`;

                  return (
                    <tr key={m.id} className="hover:bg-white/[0.03]">
                      <td className="px-4 py-3.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleBatchSelect(m.id)}
                          className="h-4 w-4 cursor-pointer accent-gym-orange"
                          aria-label={`Select ${m.fullName} for batch ID print`}
                        />
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {m.photoUrl ? (
                            <img
                              src={m.photoUrl}
                              alt={m.fullName}
                              className="h-10 w-10 rounded-lg border border-white/15 object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-gym-dark text-xs font-bold uppercase text-gym-gray">
                              {m.fullName.slice(0, 2)}
                            </div>
                          )}
                          <div>
                            <p className="font-semibold text-gym-white">{m.fullName}</p>
                            <p className="font-mono text-xs text-gym-orange">{m.id}</p>
                            <p className="inline-flex items-center gap-1 text-xs text-gym-gray">
                              <Phone className="h-3 w-3" /> {m.phone}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-medium text-gym-white">{m.planName}</p>
                        <p className="text-xs text-gym-gray">{m.trainingProgram}</p>
                        <p className="text-xs font-semibold text-gym-amber">
                          {extractAmount(m).toLocaleString()} ETB
                        </p>
                      </td>

                      <td className="px-4 py-3.5 min-w-[200px]">
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <span className="font-mono text-gym-gray">{expiryShort}</span>
                          <span className={`font-bold ${daysTextColor}`}>{daysLabel}</span>
                        </div>
                        <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-gym-dark ring-1 ring-white/10">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                            style={{ width: `${exp.progressPct}%` }}
                          />
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(m)}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase ${
                            exp.isExpired
                              ? 'border border-red-500/40 bg-red-500/15 text-red-400'
                              : m.status === 'Active'
                              ? 'border border-emerald-500/30 bg-emerald-500/15 text-emerald-400'
                              : 'border border-yellow-400/35 bg-yellow-400/15 text-yellow-300'
                          }`}
                        >
                          {m.status === 'Active' && !exp.isExpired ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <Clock className="h-3 w-3" />
                          )}
                          {exp.isExpired ? 'Expired' : m.status}
                        </button>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openRenewModal(m)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold uppercase transition ${
                              exp.isExpired
                                ? 'bg-red-500 text-white hover:bg-red-600'
                                : 'border border-gym-orange/40 bg-gym-orange/15 text-gym-amber hover:bg-gym-orange hover:text-gym-dark'
                            }`}
                            title="Renew Membership"
                          >
                            <RefreshCw className="h-3.5 w-3.5" />
                            {exp.isExpired ? 'Renew Now' : 'Renew'}
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenIdCard(m)}
                            className="rounded-lg border border-white/15 bg-gym-dark p-2 text-gym-gray hover:border-gym-orange hover:text-gym-orange"
                            title="View / Print ID Card"
                          >
                            <IdCard className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => openResetModal(m)}
                            className="rounded-lg border border-white/15 bg-gym-dark p-2 text-gym-gray hover:border-gym-orange hover:text-gym-white"
                            title="Reset Login Credentials"
                          >
                            <KeyRound className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteMember(m.id)}
                            className="rounded-lg border border-white/15 bg-gym-dark p-2 text-gym-gray hover:border-red-500/40 hover:text-red-400"
                            title="Delete Trainee"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Super Admin: Manage Admins Modal */}
      {manageAdminsOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:hidden">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-gym-surface p-6 text-gym-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <h2 className="font-heading text-xl font-bold uppercase">
                  Manage Gym Admins
                </h2>
                <p className="text-xs text-gym-gray">
                  Super Admin: {currentAdmin?.full_name || 'Biruk Bekele'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setManageAdminsOpen(false)}
                className="rounded-lg p-1 text-gym-gray hover:bg-white/10 hover:text-gym-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {adminFormError && (
              <p className="mt-4 rounded-lg border border-red-500/40 bg-red-500/15 px-3.5 py-2 text-xs font-semibold text-red-400">
                {adminFormError}
              </p>
            )}
            {adminFormSuccess && (
              <p className="mt-4 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-400">
                {adminFormSuccess}
              </p>
            )}

            <form onSubmit={handleCreateAdmin} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  placeholder="New Admin Full Name"
                  value={newAdminForm.fullName}
                  onChange={(e) =>
                    setNewAdminForm({ ...newAdminForm, fullName: e.target.value })
                  }
                  className="rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number (e.g. 09XX XXX XXX)"
                  value={newAdminForm.phone}
                  onChange={(e) =>
                    setNewAdminForm({ ...newAdminForm, phone: e.target.value })
                  }
                  className="rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="email"
                  placeholder="Email (Optional)"
                  value={newAdminForm.email}
                  onChange={(e) =>
                    setNewAdminForm({ ...newAdminForm, email: e.target.value })
                  }
                  className="rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white"
                />
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Password (min 6 chars)"
                  value={newAdminForm.password}
                  onChange={(e) =>
                    setNewAdminForm({ ...newAdminForm, password: e.target.value })
                  }
                  className="rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gym-orange px-4 py-2 text-xs font-bold uppercase text-gym-dark hover:bg-gym-amber"
              >
                <PlusCircle className="h-4 w-4" /> Create Admin Account
              </button>
            </form>

            <div className="mt-6 space-y-2 border-t border-white/10 pt-4">
              {adminsList.map((adm) => (
                <div
                  key={adm.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-gym-dark p-3"
                >
                  <div>
                    <p className="font-semibold text-sm text-gym-white">
                      {adm.full_name}{' '}
                      <span className="ml-2 rounded-full bg-gym-orange/15 px-2 py-0.5 text-[10px] font-bold uppercase text-gym-orange">
                        {adm.role === 'super_admin' ? 'Super Admin' : 'Admin'}
                      </span>
                    </p>
                    <p className="text-xs text-gym-gray">
                      {adm.phone} {adm.email ? `• ${adm.email}` : ''}
                    </p>
                  </div>

                  {adm.role !== 'super_admin' && (
                    <button
                      type="button"
                      onClick={() => handleDeleteAdminAccount(adm)}
                      className="rounded p-1.5 text-gym-gray hover:text-red-400"
                      title="Remove Admin"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Single ID Card & Photo Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:static print:block print:bg-white print:p-0">
          <div className="w-full max-w-2xl rounded-2xl border border-white/15 bg-gym-surface p-6 text-gym-white shadow-2xl print:border-0 print:bg-white print:p-0 print:shadow-none">
            <div className="flex items-center justify-between border-b border-white/10 pb-3 print:hidden">
              <h2 className="font-heading text-xl font-bold uppercase">
                Trainee ID Card
              </h2>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="rounded-lg p-1.5 text-gym-gray hover:bg-white/10 hover:text-gym-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4">
              <WhiteGymIdCard member={selectedMember} wide />
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 print:hidden">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-xs font-bold uppercase text-gym-amber hover:border-gym-orange">
                <Camera className="h-4 w-4" />
                {selectedMember.photoUrl ? 'Change Photo' : 'Upload Photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleAdminPhotoReplace(e, selectedMember)}
                  className="hidden"
                />
              </label>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedMember(null)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-bold uppercase text-gym-gray hover:text-gym-white"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gym-orange px-4 py-2 text-xs font-bold uppercase text-gym-dark hover:bg-gym-amber"
                >
                  <Printer className="h-4 w-4" />
                  Print ID Card
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Batch Print Modal (1-6 ID Cards) */}
      {batchModalOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:static print:block print:bg-white print:p-0">
            <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-2xl border border-white/15 bg-gym-surface p-6 text-gym-white shadow-2xl print:max-h-none print:overflow-visible print:border-0 print:bg-white print:p-0 print:shadow-none">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 print:hidden">
                <h2 className="font-heading text-xl font-bold uppercase">
                  Batch ID Cards ({batchMembers.length}/{MAX_PRINT_BATCH})
                </h2>
                <button
                  type="button"
                  onClick={() => setBatchModalOpen(false)}
                  className="rounded-lg p-1.5 text-gym-gray hover:bg-white/10 hover:text-gym-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 grid gap-4 md:grid-cols-2">
                {batchMembers.map((card) => (
                  <WhiteGymIdCard key={card.id} member={card} wide={false} />
                ))}
              </div>

              <div className="mt-6 flex justify-end gap-2 print:hidden">
                <button
                  type="button"
                  onClick={() => setBatchModalOpen(false)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-bold uppercase text-gym-gray hover:text-gym-white"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gym-orange px-4 py-2 text-xs font-bold uppercase text-gym-dark hover:bg-gym-amber"
                >
                  <Printer className="h-4 w-4" />
                  Print Batch
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      {/* Renew Membership Modal */}
      {renewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:hidden">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-gym-surface p-6 text-gym-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-heading text-lg font-bold uppercase">
                Renew Membership • {renewTarget.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setRenewTarget(null)}
                className="rounded-lg p-1 text-gym-gray hover:bg-white/10 hover:text-gym-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleConfirmRenewal} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gym-gray">
                  Membership Plan
                </label>
                <select
                  value={renewForm.planId}
                  onChange={(e) => handleRenewPlanChange(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                >
                  {MEMBERSHIP_PLANS.map((plan) => (
                    <option key={plan.id} value={plan.id}>
                      {plan.name} ({plan.price})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gym-gray">
                  Training Program
                </label>
                <select
                  value={renewForm.trainingProgram}
                  onChange={(e) =>
                    setRenewForm({ ...renewForm, trainingProgram: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                >
                  {TRAINING_PROGRAMS.map((prog) => (
                    <option key={prog.id} value={prog.name}>
                      {prog.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-gym-gray">
                    New Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={renewForm.startDate}
                    onChange={(e) =>
                      setRenewForm({ ...renewForm, startDate: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-white/15 bg-gym-dark px-3 py-2 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gym-gray">
                    Amount Paid (ETB)
                  </label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={renewForm.amountPaidETB}
                    onChange={(e) =>
                      setRenewForm({
                        ...renewForm,
                        amountPaidETB: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-lg border border-white/15 bg-gym-dark px-3 py-2 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                  />
                </div>
              </div>

              <p className="rounded-lg border border-white/10 bg-gym-dark px-3 py-2 text-xs text-gym-gray">
                New Expiry Date:{' '}
                <strong className="font-mono text-emerald-400">
                  {previewRenewalExpiry}
                </strong>
              </p>

              {renewSavedMsg && (
                <p className="text-xs font-semibold text-emerald-400">
                  {renewSavedMsg}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRenewTarget(null)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-bold uppercase text-gym-gray"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-gym-orange px-4 py-2 text-xs font-bold uppercase text-gym-dark"
                >
                  Confirm Renewal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Trainee Credentials Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:hidden">
          <div className="w-full max-w-md rounded-2xl border border-white/15 bg-gym-surface p-6 text-gym-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-heading text-lg font-bold uppercase">
                Reset Credentials • {resetTarget.fullName}
              </h2>
              <button
                type="button"
                onClick={() => setResetTarget(null)}
                className="rounded-lg p-1 text-gym-gray hover:bg-white/10 hover:text-gym-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveReset} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-gym-gray">
                  Phone Number
                </label>
                <input
                  type="tel"
                  required
                  value={resetForm.phone}
                  onChange={(e) => setResetForm({ ...resetForm, phone: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gym-gray">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={resetForm.email}
                  onChange={(e) => setResetForm({ ...resetForm, email: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-gym-gray">
                  New Password (Optional)
                </label>
                <input
                  type="password"
                  value={resetForm.password}
                  onChange={(e) =>
                    setResetForm({ ...resetForm, password: e.target.value })
                  }
                  placeholder="Leave blank to keep existing"
                  className="mt-1 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                />
              </div>

              {resetSavedMsg && (
                <p className="text-xs font-semibold text-emerald-400">
                  {resetSavedMsg}
                </p>
              )}

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-lg border border-white/15 px-4 py-2 text-xs font-bold uppercase text-gym-gray"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-gym-orange px-4 py-2 text-xs font-bold uppercase text-gym-dark"
                >
                  Save Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Notifications Drawer / Modal */}
      {notifOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:hidden">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-gym-surface p-6 text-gym-white shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Bell className="h-5 w-5 text-gym-orange" />
                <h2 className="font-heading text-xl font-bold uppercase">
                  Notifications ({visibleNotifications.length})
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={markAllNotifsRead}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-bold uppercase text-gym-amber hover:border-gym-orange"
                >
                  <CheckCheck className="h-3.5 w-3.5" /> Mark Read
                </button>
                <button
                  type="button"
                  onClick={handleClearNotificationHistory}
                  className="rounded-lg border border-white/15 px-2.5 py-1.5 text-[11px] font-bold uppercase text-gym-gray hover:text-red-400"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={() => setNotifOpen(false)}
                  className="rounded-lg p-1 text-gym-gray hover:bg-white/10 hover:text-gym-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {['All', 'Contact', 'Registration', 'Expiry'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNotifFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold uppercase ${
                    notifFilter === cat
                      ? 'bg-gym-orange text-gym-dark'
                      : 'border border-white/15 bg-gym-dark text-gym-gray hover:text-gym-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="mt-4 space-y-2.5">
              {visibleNotifications.length === 0 ? (
                <p className="rounded-xl border border-white/10 bg-gym-dark p-6 text-center text-xs text-gym-gray">
                  No notifications in this filter.
                </p>
              ) : (
                visibleNotifications.map((n) => {
                  const isRead = readNotifIds.includes(n.id);
                  const matchedMember = n.memberId
                    ? members.find((m) => m.id === n.memberId)
                    : null;

                  return (
                    <div
                      key={n.id}
                      onClick={() => markNotifRead(n)}
                      className={`rounded-xl border p-3.5 transition ${
                        isRead
                          ? 'border-white/10 bg-gym-dark/70 opacity-80'
                          : 'border-gym-orange/40 bg-gym-dark'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase text-gym-amber">
                            {n.category === 'Contact' && (
                              <MessageSquare className="h-3.5 w-3.5 text-gym-orange" />
                            )}
                            {n.category === 'Registration' && (
                              <UserPlus className="h-3.5 w-3.5 text-emerald-400" />
                            )}
                            {n.category === 'Expiry' && (
                              <AlertTriangle className="h-3.5 w-3.5 text-red-400" />
                            )}
                            {n.category} • {n.date}
                          </span>
                          <p className="mt-1 font-semibold text-sm text-gym-white">
                            {n.title}
                          </p>
                          <p className="mt-0.5 text-xs text-gym-gray">{n.detail}</p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            dismissNotification(n);
                          }}
                          className="rounded p-1 text-gym-gray hover:text-gym-white"
                          title="Dismiss"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>

                      {matchedMember && (
                        <div className="mt-2.5 flex justify-end">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setNotifOpen(false);
                              openRenewModal(matchedMember);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg bg-gym-orange px-3 py-1 text-[11px] font-bold uppercase text-gym-dark hover:bg-gym-amber"
                          >
                            <RefreshCw className="h-3 w-3" /> Renew Membership
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}

      {/* Events & News Modal */}
      {announcementsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm print:hidden">
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 bg-gym-surface p-6 text-gym-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-heading text-xl font-bold uppercase">
                Public Events &amp; News
              </h2>
              <button
                type="button"
                onClick={() => setAnnouncementsModalOpen(false)}
                className="rounded-lg p-1 text-gym-gray hover:bg-white/10 hover:text-gym-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handlePublishAnnouncement} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <select
                  value={annForm.type}
                  onChange={(e) => setAnnForm({ ...annForm, type: e.target.value })}
                  className="rounded-lg border border-white/15 bg-gym-dark px-3 py-2 text-sm text-gym-white"
                >
                  <option value="Event">Event</option>
                  <option value="News">News</option>
                </select>
                <input
                  type="date"
                  required
                  value={annForm.date}
                  onChange={(e) => setAnnForm({ ...annForm, date: e.target.value })}
                  className="rounded-lg border border-white/15 bg-gym-dark px-3 py-2 text-sm text-gym-white"
                />
              </div>

              <input
                type="text"
                required
                placeholder="Announcement title"
                value={annForm.title}
                onChange={(e) => setAnnForm({ ...annForm, title: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white"
              />

              <textarea
                rows={2}
                required
                placeholder="Announcement details..."
                value={annForm.summary}
                onChange={(e) => setAnnForm({ ...annForm, summary: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2 text-sm text-gym-white"
              />

              {annStatusMsg && (
                <p className="text-xs font-semibold text-emerald-400">{annStatusMsg}</p>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-gym-orange px-4 py-2 text-xs font-bold uppercase text-gym-dark"
              >
                <PlusCircle className="h-4 w-4" /> Publish
              </button>
            </form>

            <div className="mt-5 space-y-2 border-t border-white/10 pt-4">
              {announcements.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-white/10 bg-gym-dark p-3"
                >
                  <div>
                    <p className="text-xs font-bold uppercase text-gym-orange">
                      {item.type} • {item.date}
                    </p>
                    <p className="font-semibold text-sm text-gym-white">{item.title}</p>
                    <p className="text-xs text-gym-gray">{item.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAnnouncement(item.id)}
                    className="rounded p-1 text-gym-gray hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}