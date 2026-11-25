export const MEMBERSHIP_PLANS = [
  {
    id: 'daily',
    name: 'Daily Drop-In',
    price: '30-50 ETB',
    period: '/ day',
    description: 'Full single-day access to weights, machines, and turf zone.',
    features: [
      'Strength & Machine Floor Access',
      'Turf & Mat Studio Access',
      'Locker Room Access',
    ],
    popular: false,
  },
  {
    id: 'monthly',
    name: '1 Month Standard',
    price: '1000-1500 ETB',
    period: '/ month',
    description: 'Our core membership for consistent strength and conditioning.',
    features: [
      'Unlimited Gym & Turf Access',
      'Free Initial Body Assessment',
      '1 Personal Orientation Session',
      'Locker & Shower Access',
    ],
    popular: false,
  },
  {
    id: 'three-month',
    name: '3-Month Transformation',
    price: '3000-4000 ETB',
    period: '/ 3 months',
    description: 'Save 600 ETB and lock in your 90-day physique transformation.',
    features: [
      'Everything in Monthly Plan',
      'Custom Workout & Nutrition Guide',
      'Monthly Progress Check-In',
      'Priority Coach Support',
    ],
    popular: true,
  },
  {
    id: 'six-month',
    name: '6-Month Pro',
    price: '8000 ETB',
    period: '/ 6 months',
    description: 'Best value for dedicated lifters and athletes.',
    features: [
      'Everything in 3-Month Plan',
      '2 Free Guest Day Passes / Month',
      'Bi-Weekly Coaching Check-Ins',
      '1,800 ETB Total Savings',
    ],
    popular: false,
  },
];
import strengthImg from '../assets/image/strength-floor.jpg';
import turfImg from '../assets/image/turf-studio.jpg';

export const FACILITY_ZONES = [
  {
    id: 'strength',
    badge: 'IRON & MACHINES',
    badgeColor: 'bg-gym-orange/20 text-gym-orange border-gym-orange/40',
    title: 'Strength & Machine Floor',
    description:
      'Equipped with multi-station cable towers, flat and incline benches, free weights, barbells, and dedicated lifting platforms built for serious hypertrophy and power.',
    highlights: [
      'Multi-Station Cable & Pulley Towers',
      'Olympic Barbells, Plates & Dumbbells',
      'Dedicated Bench & Squat Stations',
      'Secure Member Lockers',
    ],
    imagePlaceholder: strengthImg,
  },
  {
    id: 'turf',
    badge: 'TURF & FUNCTIONAL STUDIO',
    badgeColor: 'bg-gym-turf/20 text-emerald-400 border-gym-turf/40',
    title: 'Turf & Mat Conditioning Zone',
    description:
      'A spacious dual-surface studio combining green sprint turf with shock-absorbing checkered mats and a full-wall mirror for HIIT, boxing drills, core work, and mobility.',
    highlights: [
      'High-Traction Green Conditioning Turf',
      'Checkered Padded Combat & Core Mats',
      'Full-Length Wall Mirror for Form Check',
      'Open Floor Space for HIIT & Stretching',
    ],
    imagePlaceholder: turfImg,
  },
];