import { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  UserPlus,
  LogIn,
  ShieldCheck,
  ArrowRight,
  Camera,
  Upload,
  Trash2,
  User,
  SwitchCamera,
  X,
} from 'lucide-react';
import { MEMBERSHIP_PLANS, TRAINING_PROGRAMS } from '../data/mockGymData';
import { gymApi } from '../api/gymApi';

export function calculateExpiryDate(startDateStr, planId) {
  const date = new Date(`${startDateStr || new Date().toISOString().split('T')[0]}T00:00:00`);
  if (Number.isNaN(date.getTime())) return new Date().toISOString().split('T')[0];
  if (planId === 'daily') date.setDate(date.getDate() + 1);
  else if (planId === 'fifteen-day') date.setDate(date.getDate() + 15);
  else if (planId === 'monthly') date.setMonth(date.getMonth() + 1);
  else if (planId === 'three-month') date.setMonth(date.getMonth() + 3);
  else if (planId === 'six-month') date.setMonth(date.getMonth() + 6);
  return date.toISOString().split('T')[0];
}

export function extractPlanAmount(priceStr, planId) {
  if (planId === 'fifteen-day') return 500;
  if (!priceStr) return 0;
  const match = String(priceStr).match(/\d[\d,]*/);
  return match ? Number(match[0].replace(/,/g, '')) : 0;
}

function normalizePhoneDigits(phone) {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 9 ? digits.slice(-9) : digits;
}

function compressDataUrl(dataUrl, maxSize = 320) {
  return new Promise((resolve, reject) => {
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
    img.src = dataUrl;
  });
}

function compressProfileImage(file, maxSize = 320) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      compressDataUrl(event.target.result, maxSize).then(resolve).catch(reject);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatRegistrationError(err) {
  const raw = String(err?.message || '');
  if (raw.toLowerCase().includes('failed to fetch')) {
    return 'Cannot reach backend server (Failed to fetch). Make sure the backend API is running on http://localhost:5000.';
  }
  return raw || 'Could not save registration to PostgreSQL.';
}

export default function SignUp() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const initialPlanId = searchParams.get('plan') || 'three-month';

  const resolveProgramName = (paramValue) => {
    if (!paramValue) return null;
    const matched = TRAINING_PROGRAMS.find(
      (p) =>
        p.id.toLowerCase() === paramValue.toLowerCase() ||
        p.name.toLowerCase() === paramValue.toLowerCase()
    );
    return matched ? matched.name : null;
  };

  const initialProgram =
    resolveProgramName(searchParams.get('program')) || TRAINING_PROGRAMS[0].name;

  const [authMode, setAuthMode] = useState('signup');
  const [submittedMember, setSubmittedMember] = useState(null);
  const [photoError, setPhotoError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Live camera state
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState('user'); // 'user' | 'environment'

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    email: '',
    gender: 'Male',
    emergencyContact: '',
    planId: initialPlanId,
    trainingProgram: initialProgram,
    startDate: new Date().toISOString().split('T')[0],
    photoUrl: '',
    photoSource: 'upload', // 'camera' | 'upload'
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

    const matchedProgram = resolveProgramName(searchParams.get('program'));
    if (matchedProgram) {
      setFormData((prev) => ({ ...prev, trainingProgram: matchedProgram }));
    }
  }, [searchParams]);

  // Stop webcam stream when component unmounts
  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, []);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const startLiveCamera = async (desiredFacing = facingMode) => {
    setPhotoError('');
    stopCameraStream();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setPhotoError(
        'Live camera is not supported on this browser. Please upload a photo from your device.'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: desiredFacing,
          width: { ideal: 640 },
          height: { ideal: 640 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraActive(true);

      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 50);
    } catch {
      setPhotoError(
        'Camera permission was blocked or unavailable. You can still upload a picture from your device.'
      );
      setCameraActive(false);
    }
  };

  const handleFlipCamera = () => {
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    if (cameraActive) {
      startLiveCamera(nextMode);
    }
  };

  const handleCaptureSnapshot = async () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      setPhotoError('Camera is still warming up. Try again in a moment.');
      return;
    }

    try {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const rawDataUrl = canvas.toDataURL('image/jpeg', 0.9);
      const compressed = await compressDataUrl(rawDataUrl, 320);

      setFormData((prev) => ({
        ...prev,
        photoUrl: compressed,
        photoSource: 'camera',
      }));
      stopCameraStream();
    } catch {
      setPhotoError('Could not capture photo. Please try again or upload from device.');
    }
  };

  const selectedPlan =
    MEMBERSHIP_PLANS.find((p) => p.id === formData.planId) || MEMBERSHIP_PLANS[2];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (submitError) setSubmitError('');
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setPhotoError('Please select a valid image file (JPG, PNG, or WebP).');
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setPhotoError('Image is too large. Please choose a photo under 8MB.');
      return;
    }

    try {
      setPhotoError('');
      stopCameraStream();
      const compressedDataUrl = await compressProfileImage(file);
      setFormData((prev) => ({
        ...prev,
        photoUrl: compressedDataUrl,
        photoSource: 'upload',
      }));
    } catch {
      setPhotoError('Could not process that image. Please try another photo.');
    }
  };

  const handleRemovePhoto = () => {
    stopCameraStream();
    setFormData((prev) => ({ ...prev, photoUrl: '' }));
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSignUpSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    if (!formData.photoUrl) {
      setPhotoError(
        'Please capture a live photo or upload a picture from your device for your Golden Gym ID card.'
      );
      return;
    }

    if (formData.password.length < 6) {
      setSubmitError('Please set a portal password of at least 6 characters.');
      return;
    }

    stopCameraStream();
    setSubmitting(true);

    try {
      const cleanPhone = formData.phone.trim();
      const cleanEmail = formData.email.trim().toLowerCase();
      const phoneKey = normalizePhoneDigits(cleanPhone);

      // Pre-check existing trainees in PostgreSQL to reject duplicate phone or email
      const { trainees } = await gymApi.getTrainees();

      const dupPhone = trainees.find((t) => {
        const existingPhone = String(t.phone || '').trim();
        const existingKey = normalizePhoneDigits(existingPhone);
        return (
          existingPhone === cleanPhone ||
          (phoneKey !== '' && existingKey === phoneKey)
        );
      });

      if (dupPhone) {
        setSubmitError(
          `Phone number ${cleanPhone} is already registered (${dupPhone.fullName}).`
        );
        setSubmitting(false);
        return;
      }

      if (cleanEmail) {
        const dupEmail = trainees.find(
          (t) => String(t.email || '').trim().toLowerCase() === cleanEmail
        );
        if (dupEmail) {
          setSubmitError(
            `Email ${cleanEmail} is already registered (${dupEmail.fullName}).`
          );
          setSubmitting(false);
          return;
        }
      }

      const created = await gymApi.createTrainee({
        fullName: formData.fullName.trim(),
        phone: cleanPhone,
        email: cleanEmail,
        password: formData.password,
        gender: formData.gender,
        emergencyContact: formData.emergencyContact.trim(),
        planId: selectedPlan.id,
        trainingProgram: formData.trainingProgram,
        startDate: formData.startDate,
        amountETB: extractPlanAmount(selectedPlan.price, selectedPlan.id),
        status: 'Pending Payment',
        photoUrl: formData.photoUrl,
      });

      setSubmittedMember({
        ...created,
        photoSource: formData.photoSource,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setSubmitError(formatRegistrationError(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    navigate('/login', {
      state: {
        role: 'trainee',
        identifier: loginData.phoneOrEmail,
        password: loginData.password,
      },
    });
  };

  if (submittedMember) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <div className="rounded-2xl border border-gym-turf/40 bg-gym-surface p-8 text-center sm:p-12">
          {submittedMember.photoUrl ? (
            <img
              src={submittedMember.photoUrl}
              alt={submittedMember.fullName}
              className="mx-auto h-24 w-24 rounded-full border-4 border-gym-orange object-cover shadow-lg"
            />
          ) : (
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gym-turf/20 text-emerald-400">
              <CheckCircle2 className="h-9 w-9" />
            </div>
          )}

          <span className="mt-5 inline-block rounded-full bg-gym-orange/15 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-gym-orange">
            Registration Complete • ID: {submittedMember.id}
          </span>
          <h1 className="mt-3 text-3xl font-bold uppercase sm:text-4xl">
            Welcome to Golden Gym, {submittedMember.fullName}!
          </h1>
          <p className="mt-3 text-sm text-gym-gray">
            Your profile and ID photo (
            {submittedMember.photoSource === 'camera'
              ? 'Live Camera Capture'
              : 'Uploaded from Device'}
            ) have been saved to PostgreSQL for the Golden Gym Admin Desk.
          </p>

          <div className="mt-8 rounded-xl border border-white/10 bg-gym-dark p-5 text-left text-sm">
            <div className="flex justify-between border-b border-white/10 pb-3">
              <span className="text-gym-gray">Trainee ID Number</span>
              <span className="font-mono font-bold text-gym-orange">
                {submittedMember.id}
              </span>
            </div>
            <div className="flex justify-between border-b border-white/10 py-3">
              <span className="text-gym-gray">Selected Plan</span>
              <span className="font-bold text-gym-white">{submittedMember.planName}</span>
            </div>
            <div className="flex justify-between border-b border-white/10 py-3">
              <span className="text-gym-gray">Amount Due at Front Desk</span>
              <span className="font-bold text-gym-white">{submittedMember.planPrice}</span>
            </div>
            <div className="flex justify-between border-b border-white/10 py-3">
              <span className="text-gym-gray">Training Program</span>
              <span className="font-medium text-gym-white">
                {submittedMember.trainingProgram}
              </span>
            </div>
            <div className="flex justify-between pt-3">
              <span className="text-gym-gray">Start Date → Expiry</span>
              <span className="font-medium text-gym-white">
                {submittedMember.startDate} → {submittedMember.expiryDate}
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-lg bg-gym-orange px-6 py-3 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
            >
              <ShieldCheck className="h-4 w-4" />
              Sign In to Trainee Portal
            </Link>
            <button
              type="button"
              onClick={() => {
                setSubmittedMember(null);
                setFormData((prev) => ({
                  ...prev,
                  fullName: '',
                  phone: '',
                  email: '',
                  emergencyContact: '',
                  photoUrl: '',
                  password: '',
                  agreeTerms: false,
                }));
              }}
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
              ? 'Capture a live photo or upload from your device, pick a plan, and get your Golden Gym ID card.'
              : 'Sign in to view your membership status, training program, and expiry date.'}
          </p>
        </div>

        <div className="inline-flex rounded-xl border border-white/10 bg-gym-surface p-1">
          <button
            type="button"
            onClick={() => {
              stopCameraStream();
              setAuthMode('signup');
            }}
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
            onClick={() => {
              stopCameraStream();
              setAuthMode('login');
            }}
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
        <div className="mx-auto mt-12 max-w-md rounded-2xl border border-white/10 bg-gym-surface p-8">
          <form onSubmit={handleLoginSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                Phone Number, Member ID, or Email
              </label>
              <input
                type="text"
                required
                placeholder="+251 9XX XXX XXX or GG-2026-101"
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

            <div className="pt-2 text-center text-xs text-gym-gray">
              Need a full Trainee or Admin login screen?{' '}
              <Link to="/login" className="font-bold text-gym-orange hover:underline">
                Open Login Portal
              </Link>
            </div>
          </form>
        </div>
      ) : (
        <form
          onSubmit={handleSignUpSubmit}
          className="mt-10 grid gap-10 lg:grid-cols-3"
        >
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

            {/* Step 2: Live Camera OR Device Upload + Details */}
            <div className="rounded-2xl border border-white/10 bg-gym-surface p-6 sm:p-8">
              <h2 className="text-xl font-bold uppercase text-gym-white">
                2. Member Photo &amp; Details
              </h2>

              {submitError && (
                <p className="mt-4 rounded-lg border border-red-500/40 bg-red-500/15 px-4 py-2.5 text-xs font-semibold text-red-400">
                  {submitError}
                </p>
              )}

              <div className="mt-5 rounded-xl border border-white/10 bg-gym-dark p-5">
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                  <div className="relative h-28 w-28 shrink-0 overflow-hidden rounded-xl border-2 border-dashed border-gym-orange/60 bg-gym-surface">
                    {formData.photoUrl ? (
                      <img
                        src={formData.photoUrl}
                        alt="Trainee preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center text-gym-gray">
                        <User className="h-8 w-8 text-gym-orange/70" />
                        <span className="mt-1 text-[10px] uppercase">ID Photo</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <p className="text-sm font-bold uppercase text-gym-white">
                      Profile Picture For Gym ID Card *
                    </p>
                    <p className="mt-1 text-xs text-gym-gray">
                      Capture a <strong>live photo</strong> on camera, or if you are
                      registering from a <strong>remote place</strong>, upload a photo
                      from your device.
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => startLiveCamera(facingMode)}
                        className="inline-flex items-center gap-2 rounded-lg bg-gym-orange px-4 py-2 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
                      >
                        <Camera className="h-4 w-4" />
                        Capture Live Photo
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoUpload}
                        className="hidden"
                        id="trainee-photo-upload"
                      />
                      <label
                        htmlFor="trainee-photo-upload"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/20 bg-gym-surface px-4 py-2 text-xs font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange hover:text-gym-orange"
                      >
                        <Upload className="h-4 w-4" />
                        Upload From Device
                      </label>

                      {formData.photoUrl && (
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold text-gym-gray transition hover:border-red-400 hover:text-red-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>

                    {photoError && (
                      <p className="mt-2 text-xs font-medium text-red-400">{photoError}</p>
                    )}
                  </div>
                </div>

                {/* Live Camera Preview Box */}
                {cameraActive && (
                  <div className="mt-5 rounded-xl border border-gym-orange/40 bg-gym-surface p-4">
                    <div className="flex items-center justify-between pb-2.5">
                      <span className="text-xs font-bold uppercase tracking-wider text-gym-orange">
                        Live Camera Preview
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleFlipCamera}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-gym-gray hover:text-gym-white"
                        >
                          <SwitchCamera className="h-3.5 w-3.5" />
                          Flip Camera
                        </button>
                        <button
                          type="button"
                          onClick={stopCameraStream}
                          className="rounded-lg p-1 text-gym-gray hover:bg-white/10 hover:text-gym-white"
                          aria-label="Close Camera"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>

                    <div className="overflow-hidden rounded-lg border border-white/10 bg-black">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="mx-auto max-h-72 w-full object-cover"
                      />
                    </div>

                    <div className="mt-3 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={stopCameraStream}
                        className="rounded-lg border border-white/15 px-4 py-2 text-xs font-bold uppercase text-gym-gray hover:text-gym-white"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleCaptureSnapshot}
                        className="inline-flex items-center gap-2 rounded-lg bg-gym-turf px-5 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:opacity-90"
                      >
                        <Camera className="h-4 w-4" />
                        Snap Photo
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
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
                    Email Address (For Login &amp; Recovery)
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
                    Training Program
                  </label>
                  <select
                    name="trainingProgram"
                    value={formData.trainingProgram}
                    onChange={handleChange}
                    className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                  >
                    {TRAINING_PROGRAMS.map((program) => (
                      <option key={program.id} value={program.name}>
                        {program.name}
                      </option>
                    ))}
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
                    placeholder="At least 6 characters"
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
                  className="mt-0.5 h-4 w-4 rounded accent-gym-orange"
                />
                <span>
                  I agree to Golden Gym safety rules, equipment guidelines, and membership
                  renewal terms.
                </span>
              </label>
            </div>
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-2xl border border-white/10 bg-gym-surface p-6">
              <h2 className="font-heading text-xl font-bold uppercase text-gym-amber">
                Membership Summary
              </h2>

              <div className="mt-4 space-y-3 text-sm">
                <div className="flex justify-between border-b border-white/10 pb-2.5">
                  <span className="text-gym-gray">Plan</span>
                  <span className="font-bold text-gym-white">{selectedPlan.name}</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2.5">
                  <span className="text-gym-gray">Price</span>
                  <span className="font-bold text-gym-orange">{selectedPlan.price}</span>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2.5">
                  <span className="text-gym-gray">Program</span>
                  <span className="font-medium text-gym-white">
                    {formData.trainingProgram}
                  </span>
                </div>
                <div className="flex justify-between pb-1">
                  <span className="text-gym-gray">Est. Expiry</span>
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    {calculateExpiryDate(formData.startDate, selectedPlan.id)}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-gym-orange py-3.5 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                {submitting ? 'Saving to PostgreSQL...' : 'Complete Registration'}
              </button>
            </div>
          </div>
        </form>
      )}
    </div>
  );
}