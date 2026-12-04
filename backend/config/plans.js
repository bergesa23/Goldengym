const PLANS = {
  daily: {
    id: 'daily',
    name: 'Daily Pass',
    priceLabel: '30-50 ETB',
    defaultAmountETB: 30-50,
  },
  'fifteen-day': {
    id: 'fifteen-day',
    name: '15-Day Program',
    priceLabel: '500 ETB',
    defaultAmountETB: 500,
  },
  monthly: {
    id: 'monthly',
    name: '1 Month Standard',
    priceLabel: '1000-30-500 ETB',
    defaultAmountETB: 1000,
  },
  'three-month': {
    id: 'three-month',
    name: '3-Month Transformation',
    priceLabel: '3000-4000 ETB',
    defaultAmountETB: 3000,
  },
  'six-month': {
    id: 'six-month',
    name: '6-Month Commitment',
    priceLabel: '5500-6500 ETB',
    defaultAmountETB: 5500,
  },
};

function calculateExpiryDate(startDateStr, planId) {
  const start = new Date(`${startDateStr}T00:00:00Z`);
  if (Number.isNaN(start.getTime())) {
    throw new Error('Invalid start_date format. Use YYYY-MM-DD.');
  }

  const end = new Date(start);
  if (planId === 'daily') end.setUTCDate(end.getUTCDate() + 1);
  else if (planId === 'fifteen-day') end.setUTCDate(end.getUTCDate() + 15);
  else if (planId === 'monthly') end.setUTCMonth(end.getUTCMonth() + 1);
  else if (planId === 'three-month') end.setUTCMonth(end.getUTCMonth() + 3);
  else if (planId === 'six-month') end.setUTCMonth(end.getUTCMonth() + 6);
  else throw new Error(`Unsupported plan_id: ${planId}`);

  return end.toISOString().split('T')[0];
}

module.exports = { PLANS, calculateExpiryDate };