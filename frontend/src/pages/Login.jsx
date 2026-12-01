import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Dumbbell,
  ShieldCheck,
  UserCheck,
  ArrowLeft,
  LogIn,
  Lock,
  KeyRound,
  CheckCircle2,
} from 'lucide-react';
import { gymApi } from '../api/gymApi';

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  const [role, setRole] = useState(
    location.state?.role === 'admin' ? 'admin' : 'trainee'
  );
  const [identifier, setIdentifier] = useState(location.state?.identifier || '');
  const [password, setPassword] = useState(location.state?.password || '');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Forgot Password 2-Step State
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'verify'
  const [resetIdentifier, setResetIdentifier] = useState('');
  const [resetUserId, setResetUserId] = useState('');
  const [devOtpHint, setDevOtpHint] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (location.state?.role === 'admin' || location.state?.role === 'trainee') {
      setRole(location.state.role);
    }
    if (location.state?.identifier) {
      setIdentifier(location.state.identifier);
    }
    if (location.state?.password) {
      setPassword(location.state.password);
    }
  }, [location.state]);

  const switchRole = (nextRole) => {
    setRole(nextRole);
    setErrorMsg('');
    setSuccessMsg('');
    setForgotStep('request');
    setDevOtpHint('');
  };

  const openForgotPassword = () => {
    setForgotMode(true);
    setForgotStep('request');
    setResetIdentifier(identifier);
    setResetUserId('');
    setDevOtpHint('');
    setOtpCode('');
    setNewPassword('');
    setConfirmPassword('');
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (role === 'admin') {
        const adminUser = await gymApi.adminLogin({
          identifier: identifier.trim(),
          password,
        });
        sessionStorage.setItem('golden_gym_admin_user', JSON.stringify(adminUser));
        sessionStorage.setItem('golden_gym_admin_authed', 'true');
        navigate('/admin');
      } else {
        const traineeUser = await gymApi.traineeLogin({
          identifier: identifier.trim(),
          password,
        });
        sessionStorage.setItem('golden_gym_trainee_user', JSON.stringify(traineeUser));
        navigate('/trainee-portal', { state: { trainee: traineeUser } });
      }
    } catch (err) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('failed to fetch')) {
        setErrorMsg('Cannot reach backend server on http://localhost:5000.');
      } else {
        setErrorMsg(msg || 'Sign in failed.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const res = await gymApi.requestPasswordOtp({
        role,
        identifier: resetIdentifier.trim(),
      });
      setResetUserId(res.userId);
      setDevOtpHint(res.devOtp || '');
      setForgotStep('verify');
      setSuccessMsg(res.message || '6-digit verification code sent.');
    } catch (err) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('failed to fetch')) {
        setErrorMsg('Cannot reach backend server on http://localhost:5000.');
      } else {
        setErrorMsg(msg || 'Could not send verification code.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (newPassword.length < 6) {
      setErrorMsg('New password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await gymApi.resetPasswordWithOtp({
        role,
        userId: resetUserId,
        otp: otpCode.trim(),
        newPassword,
      });
      setIdentifier(resetIdentifier.trim());
      setPassword('');
      setForgotMode(false);
      setForgotStep('request');
      setSuccessMsg(res.message || 'Password updated! Please sign in.');
    } catch (err) {
      const msg = String(err?.message || '');
      if (msg.toLowerCase().includes('failed to fetch')) {
        setErrorMsg('Cannot reach backend server on http://localhost:5000.');
      } else {
        setErrorMsg(msg || 'Could not reset password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gym-dark px-4 py-12 font-sans text-gym-white">
      <div className="mx-auto max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gym-gray hover:text-gym-orange"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Home
          </Link>
          <span className="text-xs font-bold uppercase tracking-widest text-gym-amber">
            Golden Gym Access
          </span>
        </div>

        <div className="rounded-2xl border border-white/10 bg-gym-surface p-6 sm:p-8 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gym-orange text-gym-dark">
              {forgotMode ? (
                <KeyRound className="h-6 w-6" />
              ) : (
                <Dumbbell className="h-6 w-6" />
              )}
            </div>
            <div>
              <h1 className="font-heading text-2xl font-bold uppercase">
                {forgotMode
                  ? role === 'admin'
                    ? 'Forgot Admin Password'
                    : 'Forgot Trainee Password'
                  : role === 'admin'
                  ? 'Admin & Super Admin Sign In'
                  : 'Trainee Sign In'}
              </h1>
              <p className="text-xs text-gym-gray">
                {forgotMode
                  ? forgotStep === 'request'
                    ? 'Enter your account phone, ID, or email to get a code'
                    : 'Enter the 6-digit code and set your new password'
                  : role === 'admin'
                  ? 'Super Admin (Biruk Bekele) or authorized gym staff'
                  : 'Use your Phone Number, Member ID, or Email'}
              </p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl border border-white/10 bg-gym-dark p-1">
            <button
              type="button"
              onClick={() => switchRole('trainee')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                role === 'trainee'
                  ? 'bg-gym-orange text-gym-dark'
                  : 'text-gym-gray hover:text-gym-white'
              }`}
            >
              <UserCheck className="h-4 w-4" />
              Trainee
            </button>
            <button
              type="button"
              onClick={() => switchRole('admin')}
              className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                role === 'admin'
                  ? 'bg-gym-orange text-gym-dark'
                  : 'text-gym-gray hover:text-gym-white'
              }`}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </button>
          </div>

          {errorMsg && (
            <p className="mt-4 rounded-lg border border-red-500/40 bg-red-500/15 px-3.5 py-2.5 text-xs font-semibold text-red-400">
              {errorMsg}
            </p>
          )}

          {successMsg && (
            <p className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-semibold text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              {successMsg}
            </p>
          )}

          {forgotMode ? (
            forgotStep === 'request' ? (
              <form onSubmit={handleRequestOtp} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    {role === 'admin'
                      ? 'Admin Phone Number or Email *'
                      : 'Your Phone Number, Member ID, or Email *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={resetIdentifier}
                    onChange={(e) => setResetIdentifier(e.target.value)}
                    placeholder={
                      role === 'admin'
                        ? '0984 688 063'
                        : '09XX XXX XXX or GG-2026-101'
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gym-orange py-3.5 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" />
                  {loading ? 'Sending Code...' : 'Send Verification Code'}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setForgotMode(false);
                    setErrorMsg('');
                  }}
                  className="w-full rounded-lg border border-white/15 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-gray transition hover:border-gym-orange hover:text-gym-white"
                >
                  Back to Sign In
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="mt-5 space-y-4">
                {devOtpHint && (
                  <p className="rounded-lg border border-gym-amber/40 bg-gym-amber/10 px-3 py-2 font-mono text-xs text-gym-amber">
                    Dev / Local OTP Code: <strong>{devOtpHint}</strong>
                  </p>
                )}

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    6-Digit Verification Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 font-mono text-sm tracking-widest text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    New Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Confirm New Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-gym-orange py-3.5 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber disabled:opacity-60"
                >
                  <KeyRound className="h-4 w-4" />
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>

                <button
                  type="button"
                  onClick={() => setForgotStep('request')}
                  className="w-full rounded-lg border border-white/15 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-gray transition hover:border-gym-orange hover:text-gym-white"
                >
                  Change Account / Resend Code
                </button>
              </form>
            )
          ) : (
            <form onSubmit={handleLoginSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                  {role === 'admin'
                    ? 'Admin Phone Number or Email *'
                    : 'Phone Number, Member ID, or Email *'}
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={
                    role === 'admin'
                      ? '0984 688 063'
                      : '09XX XXX XXX or GG-2026-101'
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Password *
                  </label>
                  <button
                    type="button"
                    onClick={openForgotPassword}
                    className="text-xs font-bold text-gym-orange hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative mt-1.5">
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                  <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gym-gray/60" />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-gym-orange py-3.5 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber disabled:opacity-60"
              >
                <LogIn className="h-4 w-4" />
                {loading
                  ? 'Signing In...'
                  : role === 'admin'
                  ? 'Sign In to Admin Dashboard'
                  : 'Sign In to Portal'}
              </button>
            </form>
          )}

          {role === 'trainee' && !forgotMode && (
            <p className="mt-5 text-center text-xs text-gym-gray">
              New trainee?{' '}
              <Link to="/signup" className="font-bold text-gym-orange hover:underline">
                Register here
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}