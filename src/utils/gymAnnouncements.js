const ANNOUNCEMENTS_KEY = 'golden_gym_events_news_v1';

const SEED_ANNOUNCEMENTS = [
  {
    id: 'ANN-101',
    type: 'Event', // 'Event' | 'News' | 'Update'
    title: 'Weekend Strength & Turf Conditioning Challenge',
    date: '2026-12-05',
    summary:
      'Open to all Golden Gym members in Durame. Join our coach-led sled push, circuit conditioning, and mobility session.',
    badge: 'Featured Event',
  },
  {
    id: 'ANN-102',
    type: 'News',
    title: 'New 15-Day Starter & Trial Pass Available for 500 ETB',
    date: '2026-11-28',
    summary:
      'Now offering a flexible 15-Day membership option at 500 ETB for trainees testing routines or visiting Durame.',
    badge: 'New Plan',
  },
];

export function loadAnnouncements() {
  try {
    const raw = localStorage.getItem(ANNOUNCEMENTS_KEY);
    if (!raw) {
      localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(SEED_ANNOUNCEMENTS));
      return SEED_ANNOUNCEMENTS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : SEED_ANNOUNCEMENTS;
  } catch {
    return SEED_ANNOUNCEMENTS;
  }
}

export function saveAnnouncement(item) {
  const current = loadAnnouncements();
  const nextItem = {
    id: `ANN-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...item,
  };
  const next = [nextItem, ...current];
  try {
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
  return next;
}

export function deleteAnnouncement(id) {
  const next = loadAnnouncements().filter((item) => item.id !== id);
  try {
    localStorage.setItem(ANNOUNCEMENTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage errors
  }
  return next;
}