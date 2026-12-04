
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LogOut,
  User,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  Dumbbell,
  Clock,
  RefreshCw,
  IdCard,
} from 'lucide-react';
import { gymApi } from '../api/gymApi';

export default function TraineePortal() {
  const navigate = useNavigate();
  const location = useLocation();

  const [trainee, setTrainee] = useState(() => {
    if (location.state?.trainee) return location.state.trainee;

    try {
      return JSON.parse(
        sessionStorage.getItem('golden_gym_trainee_user')
      );
    } catch {
      return null;
    }
  });

  const [renewals, setRenewals] = useState([]);
  const [loadingRenewals, setLoadingRenewals] = useState(false);
  const [renewalError, setRenewalError] = useState('');

  useEffect(() => {
    if (!trainee) {
      navigate('/login', {
        replace: true,
        state: { role: 'trainee' },
      });
      return;
    }

    sessionStorage.setItem(
      'golden_gym_trainee_user',
      JSON.stringify(trainee)
    );

    if (!trainee.id) return;

    let cancelled = false;

    async function loadRenewals() {
      setLoadingRenewals(true);
      setRenewalError('');

      try {
        const data = await gymApi.getTraineeRenewals(trainee.id);
        if (!cancelled) setRenewals(data);
      } catch (error) {
        if (!cancelled) {
          setRenewalError(error.message || 'Could not load renewal history.');
        }
      } finally {
        if (!cancelled) setLoadingRenewals(false);
      }
    }

    loadRenewals();

    return () => {
      cancelled = true;
    };
  }, [trainee, navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem('golden_gym_trainee_user');
    navigate('/login', { replace: true });
  };

  if (!trainee) return null;

  const formatDate = (date) => {
    if (!date) return 'Not available';

    const parsed = new Date(`${date}T00:00:00`);
    return Number.isNaN(parsed.getTime())
      ? date
      : parsed.toLocaleDateString();
  };

  const formatMoney = (amount) =>
    `ETB ${Number(amount || 0).toLocaleString()}`;

  const details = [
    { label: 'Full Name', value: trainee.fullName, icon: User },
    { label: 'Phone', value: trainee.phone, icon: Phone },
    { label: 'Email', value: trainee.email || 'Not provided', icon: Mail },
    { label: 'Gender', value: trainee.gender || 'Not provided', icon: User },
    {
      label: 'Emergency Contact',
      value: trainee.emergencyContact || 'Not provided',
      icon: Phone,
    },
    { label: 'Member ID', value: trainee.id, icon: IdCard },
  ];

  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <header className="border-b border-white/10 bg-gray-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5">
          <div>
            <h1 className="text-xl font-bold text-yellow-400">
              GOLDEN GYM
            </h1>
            <p className="text-sm text-gray-400">Trainee Portal</p>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm hover:bg-white/10"
          >
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-8 px-4 py-8">
        <section>
          <p className="text-sm text-gray-400">Welcome back,</p>
          <h2 className="mt-1 text-3xl font-bold">
            {trainee.fullName || 'Trainee'}
          </h2>
          <p className="mt-2 text-gray-400">
            View your membership and training information.
          </p>
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-xl border border-white/10 bg-gray-900 p-5">
            <div className="mb-3 flex items-center gap-2 text-yellow-400">
              <CreditCard size={20} />
              <span className="text-sm">Membership Plan</span>
            </div>
            <p className="text-xl font-semibold">
              {trainee.planName || 'Not assigned'}
            </p>
            <p className="mt-1 text-sm text-gray-400">
              {formatMoney(trainee.amountETB)}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-gray-900 p-5">
            <div className="mb-3 flex items-center gap-2 text-yellow-400">
              <Dumbbell size={20} />
              <span className="text-sm">Training Program</span>
            </div>
            <p className="text-xl font-semibold">
              {trainee.trainingProgram || 'Not assigned'}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-gray-900 p-5">
            <div className="mb-3 flex items-center gap-2 text-yellow-400">
              <Clock size={20} />
              <span className="text-sm">Membership Status</span>
            </div>
            <p className="text-xl font-semibold">
              {trainee.status || 'Not available'}
            </p>
            <p className="mt-1 text-sm text-gray-400">
              {trainee.idIssued ? 'Member ID issued' : 'Member ID not issued'}
            </p>
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-gray-900 p-6">
          <h3 className="mb-5 text-xl font-bold">Personal Information</h3>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {details.map(({ label, value, icon: Icon }) => (
              <div key={label} className="flex items-start gap-3">
                <Icon className="mt-1 text-yellow-400" size={19} />
                <div className="min-w-0">
                  <p className="text-sm text-gray-400">{label}</p>
                  <p className="wrap-break-word font-medium">
                    {value || 'Not available'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-white/10 bg-gray-900 p-6">
          <h3 className="mb-5 text-xl font-bold">Membership Dates</h3>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="flex items-center gap-3">
              <Calendar className="text-yellow-400" />
              <div>
                <p className="text-sm text-gray-400">Start Date</p>
                <p className="font-medium">
                  {formatDate(trainee.startDate)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Calendar className="text-yellow-400" />
              <div>
                <p className="text-sm text-gray-400">Expiry Date</p>
                <p className="font-medium">
                  {formatDate(trainee.expiryDate)}
                </p>
              </div>
            </div>
          </div>

          <p className="mt-5 text-sm text-gray-400">
            Renewal count: {trainee.renewalCount || 0}
          </p>
        </section>

        <section className="rounded-xl border border-white/10 bg-gray-900 p-6">
          <div className="mb-5 flex items-center gap-2">
            <RefreshCw className="text-yellow-400" size={20} />
            <h3 className="text-xl font-bold">Renewal History</h3>
          </div>

          {loadingRenewals ? (
            <p className="text-gray-400">Loading renewal history...</p>
          ) : renewalError ? (
            <p className="text-sm text-red-400">{renewalError}</p>
          ) : renewals.length === 0 ? (
            <p className="text-gray-400">No renewal records found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400">
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Plan</th>
                    <th className="py-3 pr-4">Amount Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {renewals.map((item, index) => (
                    <tr
                      key={item.id || index}
                      className="border-b border-white/5"
                    >
                      <td className="py-3 pr-4">
                        {formatDate(item.created_at || item.start_date)}
                      </td>
                      <td className="py-3 pr-4">
                        {item.plan_name || item.planName || '—'}
                      </td>
                      <td className="py-3 pr-4">
                        {formatMoney(
                          item.amount_paid_etb ??
                          item.amountPaidETB ??
                          item.amount_etb
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
