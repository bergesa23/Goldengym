import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  CheckCircle2,
  UserPlus,
  LogIn,
  Calendar,
  ShieldCheck,
  Dumbbell,
  ArrowRight,
} from 'lucide-react';
import { MEMBERSHIP_PLANS } from '../data/mockGymData';

export default function SignUp() {
  const [searchParams] = useSearchParams();
  const initialPlanId = searchParams.get('plan') || 'three-month';

  const [authMode, setAuthMode] = useState('signup'); // 'signup' | 'login'
  const [submitted, setSubmitted] = useState(false);

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    gender: 'Male',
    emergencyContact: '',
    planId: initialPlanId,
    trainingZone: 'Both (Strength + Turf)',
    startDate: new Date().toISOString().split('T')[0],
    password: '',
    agreeTerms: false,
  });

  const [loginData, setLoginData] = useState({
    phoneOrEmail: '',
    password: '',
  });

  useEffect(() => {
    const paramPlan = searchParams.get('plan');
    if (paramPlan && MEMBERSHIP_PLANS.some((p) => p.id === paramPlan)) {
      setFormData((prev) => ({ ...prev, planId: paramPlan }));
    }
  }, [searchParams]);

  const selectedPlan =
    MEMBERSHIP_PLANS.find((p) => p.id === formData.planId) || MEMBERSHIP_PLANS[2];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSignUpSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    alert(`Welcome back to Golden Gym! Logged in as ${loginData.phoneOrEmail}`);
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <div className="rounded-2xl border border-gym-turf/40 bg-gym-surface p-8 text-center sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gym-turf/20 text-emerald-400">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <span className="mt-5 inline-block rounded-full bg-gym-orange/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gym-orange">
            Registration Complete
          </span>
          <h1 className="mt-3 text-3xl font-bold uppercase sm:text-4xl">
            Welcome to Golden Gym, {formData.fullName}!
          </h1>
          <p className="mt-3 text-sm text-gym-gray">
            Your membership profile has been created. Visit the front desk on your start
            date to activate your pass and pick up your locker key.
          </p>

          <div className="mt-8 rounded-xl border border-white/10 bg-gym-dark p-5 text-left text-sm">
            <div className="flex justify-between border-b border-white/10 pb-3">
              <span className="text-gym-gray">Selected Plan</span>
              <span className="font-bold text-gym-orange">{selectedPlan.name}</span>
            </div>
            <div className="flex justify-between border-b border-white/10 py-3">
              <span className="text-gym-gray">Amount Due at Front Desk</span>
              <span className="font-bold text-gym-white">{selectedPlan.price}</span>
            </div>
            <div className="flex justify-between border-b border-white/10 py-3">
              <span className="text-gym-gray">Primary Training Zone</span>
              <span className="font-medium text-gym-white">{formData.trainingZone}</span>
            </div>
            <div className="flex justify-between pt-3">
              <span className="text-gym-gray">Start Date</span>
              <span className="font-medium text-gym-white">{formData.startDate}</span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/"
              className="rounded-lg bg-gym-orange px-6 py-3 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
            >
              Back to Home
            </Link>
            <button
              onClick={() => setSubmitted(false)}
              className="rounded-lg border border-white/20 px-6 py-3 text-sm font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange"
            >
              Register Another Member
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Header & Mode Switch */}
      <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-8 md:flex-row md:items-center">
        <div>
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
            Membership Portal
          </span>
          <h1 className="mt-1 text-4xl font-bold uppercase sm:text-5xl">
            {authMode === 'signup' ? 'Join Golden Gym' : 'Member Sign In'}
          </h1>
          <p className="mt-2 text-sm text-gym-gray">
            {authMode === 'signup'
              ? 'Lock in your membership plan and get full access to our Strength Floor and Turf Studio.'
              : 'Access your active membership status, renewal dates, and check-in history.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-gym-surface p-1">
          <button
            type="button"
            onClick={() => setAuthMode('signup')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              authMode === 'signup'
                ? 'bg-gym-orange text-gym-dark'
                : 'text-gym-gray hover:text-gym-white'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            New Member
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('login')}
            className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              authMode === 'login'
                ? 'bg-gym-orange text-gym-dark'
                : 'text-gym-gray hover:text-gym-white'
            }`}
          >
            <LogIn className="h-4 w-4" />
            Existing Member
          </button>
        </div>
      </div>

      {authMode === 'login' ? (
        /* EXISTING MEMBER LOGIN FORM */
        <div className="mx-auto mt-12 max-w-md rounded-2xl border border-white/10 bg-gym-surface p-8">
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                Phone Number or Email
              </label>
              <input
                type="text"
                required
                placeholder="+251 9XX XXX XXX"
                value={loginData.phoneOrEmail}
                onChange={(e) =>
                  setLoginData({ ...loginData, phoneOrEmail: e.target.value })
                }
                className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={loginData.password}
                onChange={(e) =>
                  setLoginData({ ...loginData, password: e.target.value })
                }
                className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-gym-orange py-3.5 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
            >
              Sign In
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : (
        /* NEW MEMBER SIGN UP FORM + SUMMARY */
        <form
          onSubmit={handleSignUpSubmit}
          className="mt-10 grid gap-10 lg:grid-cols-3"
        >
          {/* Left 2 Columns: Registration Inputs */}
          <div className="space-y-8 lg:col-span-2">
            {/* Step 1: Select Membership Plan */}
            <div className="rounded-2xl border border-white/10 bg-gym-surface p-6 sm:p-8">
              <h2 className="text-xl font-bold uppercase text-gym-white">
                1. Choose Your Membership Plan
              </h2>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {MEMBERSHIP_PLANS.map((plan) => {
                  const active = formData.planId === plan.id;
                  return (
                    <label
                      key={plan.id}
                      className={`cursor-pointer rounded-xl border p-4 transition ${
                        active
                          ? 'border-gym-orange bg-gym-dark ring-1 ring-gym-orange'
                          : 'border-white/10 bg-gym-dark/60 hover:border-white/25'
                      }`}
                    >
                      <input
                        type="radio"
                        name="planId"
                        value={plan.id}
                        checked={active}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-between">
                        <span className="font-heading text-lg font-bold uppercase text-gym-white">
                          {plan.name}
                        </span>
                        <span
                          className={`h-4 w-4 rounded-full border ${
                            active
                              ? 'border-4 border-gym-orange bg-gym-dark'
                              : 'border-white/30'
                          }`}
                        />
                      </div>
                      <p className="mt-1 font-heading text-2xl font-bold text-gym-orange">
                        {plan.price}{' '}
                        <span className="font-sans text-xs font-normal text-gym-gray">
                          {plan.period}
                        </span>
                      </p>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Step 2: Personal Information */}
            <div className="rounded-2xl border border-white/10 bg-gym-surface p-6 sm:p-8">
              <h2 className="text-xl font-bold uppercase text-gym-white">
                2. Member Details
              </h2>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="fullName"
                    required
                    placeholder="e.g. Abebe Kebede"
                    value={formData.fullName}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    required
                    placeholder="+251 9XX XXX XXX"
                    value={formData.phone}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Email Address (Optional)
                  </label>
                  <input
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Preferred Training Focus
                  </label>
                  <select
                    name="trainingZone"
                    value={formData.trainingZone}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                  >
                    <option value="Both (Strength + Turf)">Both (Strength + Turf)</option>
                    <option value="Strength & Bodybuilding">
                      Strength & Bodybuilding
                    </option>
                    <option value="Turf Conditioning & Weight Loss">
                      Turf Conditioning & Weight Loss
                    </option>
                    <option value="Boxing & Core Fitness">Boxing & Core Fitness</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Preferred Start Date *
                  </label>
                  <input
                    type="date"
                    name="startDate"
                    required
                    value={formData.startDate}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Emergency Contact Phone *
                  </label>
                  <input
                    type="tel"
                    name="emergencyContact"
                    required
                    placeholder="+251 9XX XXX XXX"
                    value={formData.emergencyContact}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Create Portal Password *
                  </label>
                  <input
                    type="password"
                    name="password"
                    required
                    minLength={6}
                    placeholder="Minimum 6 characters"
                    value={formData.password}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                  />
                </div>
              </div>

              <label className="mt-6 flex cursor-pointer items-start gap-3 text-xs text-gym-gray">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  required
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                  className="mt-0.5 h-4 w-4 rounded border-white/20 accent-gym-orange"
                />
                <span>
                  I agree to follow Golden Gym safety guidelines, re-rack weights after
                  use, and wear clean indoor training shoes on the turf and padded mats.
                </span>
              </label>
            </div>
          </div>

          {/* Right Column: Sticky Order Summary */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-gym-orange/40 bg-gym-surface p-6 sm:p-8">
              <div className="flex items-center gap-2 text-gym-orange">
                <Dumbbell className="h-5 w-5" />
                <span className="text-xs font-bold uppercase tracking-widest">
                  Membership Summary
                </span>
              </div>

              <h3 className="mt-3 text-2xl font-bold uppercase text-gym-white">
                {selectedPlan.name}
              </h3>
              <p className="mt-1 text-xs text-gym-gray">{selectedPlan.description}</p>

              <ul className="mt-5 space-y-2.5 border-y border-white/10 py-5">
                {selectedPlan.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2 text-xs text-gym-white">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-gym-turf" />
                    {feat}
                  </li>
                ))}
              </ul>

              <div className="mt-5 space-y-2 text-sm">
                <div className="flex items-center justify-between text-gym-gray">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-gym-orange" />
                    Start Date
                  </span>
                  <span className="font-medium text-gym-white">{formData.startDate}</span>
                </div>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-bold uppercase text-gym-white">Total Due</span>
                  <span className="font-heading text-3xl font-bold text-gym-orange">
                    {selectedPlan.price}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-gym-orange py-4 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
              >
                Complete Registration
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] text-gym-gray">
                <ShieldCheck className="h-4 w-4 text-gym-turf" />
                Pay via Telebirr, CBE, or cash at the gym desk
              </p>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}