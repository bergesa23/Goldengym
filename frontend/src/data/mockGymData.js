export const MEMBERSHIP_PLANS = [
  {
    id: 'daily',
    name: 'Daily Pass',
    price: '30-50 ETB',
    period: '/ day',
    duration: '1 Day Access',
    popular: false,
    description: 'Single-day entry to test our equipment and turf conditioning zone.',
    features: [
      'Full strength & cardio floor access',
      'Turf conditioning studio entry',
      'Locker & changing room access',
      'No long-term commitment',
    ],
  },
  {
    id: 'fifteen-day',
    name: '15-Day Program',
    price: '500 ETB',
    period: '/ 15 days',
    duration: '15 Days Access',
    popular: true,
    description: 'Two-week starter conditioning and strength pass ideal for rapid routine building.',
    features: [
      '15 days full gym & turf access',
      'Baseline assessment & goal setup',
      'Coach guidance on machine form',
      'Upgradeable to monthly plan',
    ],
  },
  {
    id: 'monthly',
    name: '1 Month Standard',
    price: '1000-30-500 ETB',
    period: '/ month',
    duration: '30 Days Access',
    popular: false,
    description: 'Complete monthly training pass for consistent strength and endurance progress.',
    features: [
      'Unlimited monthly gym & turf access',
      'Personalized workout split guidance',
      'Progress tracking support',
      'Member ID card included',
    ],
  },
  {
    id: 'three-month',
    name: '3-Month Transformation',
    price: '3000-4000 ETB',
    period: '/ 3 months',
    duration: '90 Days Access',
    popular: false,
    description: 'Structured 12-week block focused on measurable strength, fat loss, or athletic conditioning.',
    features: [
      '90 days full facility access',
      'Bi-weekly program adjustments',
      'Strength & conditioning coaching',
      'Priority renewal rate',
    ],
  },
  {
    id: 'six-month',
    name: '6-Month Commitment',
    price: '5500-6500 ETB',
    period: '/ 6 months',
    duration: '180 Days Access',
    popular: false,
    description: 'Best-value long-term membership for dedicated lifters and serious transformations.',
    features: [
      '180 days full gym & turf access',
      'Long-term periodization & check-ins',
      'Full access to all training zones',
      'Maximum cost savings per month',
    ],
  },
];

export const PLAN_RENEWAL_CONFIG = {
  daily: {
    id: 'daily',
    name: 'Daily Pass',
    priceLabel: '30-50 ETB',
    defaultAmountETB: 30-50,
    durationDays: 1,
  },
  'fifteen-day': {
    id: 'fifteen-day',
    name: '15-Day Program',
    priceLabel: '500 ETB',
    defaultAmountETB: 500,
    durationDays: 15,
  },
  monthly: {
    id: 'monthly',
    name: '1 Month Standard',
    priceLabel: '1000-30-500 ETB',
    defaultAmountETB: 1000,
    durationMonths: 1,
  },
  'three-month': {
    id: 'three-month',
    name: '3-Month Transformation',
    priceLabel: '3000-4000 ETB',
    defaultAmountETB: 3000,
    durationMonths: 3,
  },
  'six-month': {
    id: 'six-month',
    name: '6-Month Commitment',
    priceLabel: '5500-6500 ETB',
    defaultAmountETB: 5500,
    durationMonths: 6,
  },
};

export const TRAINING_PROGRAMS = [
  { id: 'resistance', name: 'Resistance Training' },
  { id: 'mixed-aerobics', name: 'Mixed Aerobics & Resistance' },
  { id: 'aerobics', name: 'Aerobics' },
  { id: 'weight-loss', name: 'Weight Loss & Cardio' },
  { id: 'World Taekwondo', name: 'World Taekwondo' },
  { id: 'yoga', name: 'Yoga' },
];

export const FACILITY_ZONES = [
  {
    id: 'iron-floor',
    title: 'Strength & Iron Floor',
    badge: 'Heavy Lifting',
    badgeColor: 'border-gym-orange/50 bg-gym-orange/20 text-gym-amber',
    description:
      'Free weights, benches, cable stations, and progressive resistance equipment built for strength and hypertrophy.',
    highlights: [
      'Dumbbells, barbells & squat stations',
      'Upper & lower body cable/machine lines',
      'Form & progression coaching',
      'Clean, well-lit training floor',
    ],
    imagePlaceholder: '',
  },
  {
    id: 'turf-studio',
    title: 'Conditioning & Turf Studio',
    badge: 'Functional & Cardio',
    badgeColor: 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300',
    description:
      'Dedicated conditioning lane for agility drills, sled work, core circuits, and high-energy group sessions.',
    highlights: [
      'Green turf sprint & sled lane',
      'Metabolic & endurance circuits',
      'Beginner-friendly pacing options',
      'Daily group & solo sessions',
    ],
    imagePlaceholder: '',
  },
];