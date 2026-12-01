const ADMIN_AUTH_KEY = 'golden_gym_admin_auth_v1';
const ADMIN_SESSION_KEY = 'golden_gym_admin_session_v1';

const DEFAULT_ADMIN_AUTH = {
  password: 'admin123', // Default initial password (you can change it anytime)
  recoveryPin: '2026',  // Security PIN used to reset password if forgotten
};

export function getAdminAuth() {
  try {
    const raw = localStorage.getItem(ADMIN_AUTH_KEY);
    if (!raw) {
      localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(DEFAULT_ADMIN_AUTH));
      return DEFAULT_ADMIN_AUTH;
    }
    const parsed = JSON.parse(raw);
    return {
      password: parsed.password || DEFAULT_ADMIN_AUTH.password,
      recoveryPin: parsed.recoveryPin || DEFAULT_ADMIN_AUTH.recoveryPin,
    };
  } catch {
    return DEFAULT_ADMIN_AUTH;
  }
}

export function updateAdminPassword(newPassword, newRecoveryPin) {
  const current = getAdminAuth();
  const next = {
    password: newPassword.trim(),
    recoveryPin:
      newRecoveryPin && newRecoveryPin.trim().length >= 4
        ? newRecoveryPin.trim()
        : current.recoveryPin,
  };
  localStorage.setItem(ADMIN_AUTH_KEY, JSON.stringify(next));
  return next;
}

export function isAdminAuthenticated() {
  try {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setAdminAuthenticated(status) {
  try {
    if (status) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } else {
      sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }
  } catch {
    // Ignore session storage errors
  }
}