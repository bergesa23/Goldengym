
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Dumbbell,
  MapPin,
  Phone,
  Clock,
  Send,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { gymApi } from '../api/gymApi';

export default function Contact() {
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    subject: 'Free Trial Request',
    message: '',
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSubmitting(true);

    try {
      // Submit inquiry using the correct API method
      await gymApi.sendContactMessage(form);

      setSubmitted(true);

      setForm({
        fullName: '',
        phone: '',
        email: '',
        subject: 'Free Trial Request',
        message: '',
      });
    } catch (err) {
      setErrorMsg(
        err.message || 'Could not send message. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gym-dark px-4 py-12 font-sans text-gym-white sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl">

        {/* Page Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gym-orange text-gym-dark">
              <Dumbbell className="h-6 w-6" />
            </div>

            <div>
              <h1 className="font-heading text-3xl font-bold uppercase text-gym-white sm:text-4xl">
                Contact <span className="text-gym-orange">Golden Gym</span>
              </h1>

              <p className="text-xs text-gym-gray">
                Book a trial session, ask about plans, or reach our Durame desk
              </p>
            </div>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-gym-surface px-4 py-2 text-xs font-bold uppercase tracking-wider text-gym-gray transition hover:border-gym-orange hover:text-gym-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">

          {/* Gym Information */}
          <div className="space-y-4 rounded-2xl border border-white/10 bg-gym-surface p-6 lg:col-span-5">
            <h2 className="font-heading text-xl font-bold uppercase text-gym-amber">
              Durame Facility Info
            </h2>

            <p className="text-sm text-gym-gray">
              Have questions about our 15-day pass (500 ETB), monthly or
              multi-month plans, or training programs? Send a message and
              our team will follow up.
            </p>

            <div className="space-y-3 pt-2 text-sm">

              {/* Location */}
              <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-gym-dark p-3.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gym-orange" />

                <div>
                  <p className="text-xs font-bold uppercase text-gym-white">
                    Location
                  </p>

                  <p className="text-xs text-gym-gray">
                    Durame, Kembata Zone, Ethiopia
                  </p>
                </div>
              </div>

              {/* Front Desk */}
              <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-gym-dark p-3.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gym-orange" />

                <div>
                  <p className="text-xs font-bold uppercase text-gym-white">
                    Front Desk
                  </p>

                  <p className="font-mono text-xs text-gym-gray">
                    +251 9XX XXX XXX
                  </p>
                </div>
              </div>

              {/* Opening Hours */}
              <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-gym-dark p-3.5">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gym-orange" />

                <div>
                  <p className="text-xs font-bold uppercase text-gym-white">
                    Hours
                  </p>

                  <p className="text-xs text-gym-gray">
                    Mon–Sun: 6:00 AM – 9:30 PM
                  </p>
                </div>
              </div>

            </div>
          </div>

          {/* Inquiry Form */}
          <div className="rounded-2xl border border-white/10 bg-gym-surface p-6 sm:p-8 lg:col-span-7">

            {submitted ? (
              <div className="rounded-xl border border-emerald-500/35 bg-emerald-500/10 p-6 text-center">

                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />

                <h2 className="mt-3 font-heading text-2xl font-bold uppercase text-gym-white">
                  Message Received
                </h2>

                <p className="mt-2 text-sm text-gym-gray">
                  Thank you for contacting Golden Gym! Your message has
                  been successfully submitted. Our team will review your
                  inquiry and get back to you as soon as possible.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">

                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="rounded-lg bg-gym-orange px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
                  >
                    Send Another Message
                  </button>

                  <Link
                    to="/signup"
                    className="rounded-lg border border-white/15 bg-gym-dark px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange"
                  >
                    Register Now
                  </Link>

                </div>
              </div>
            ) : (

              <form onSubmit={handleSubmit} className="space-y-4">

                <h2 className="font-heading text-xl font-bold uppercase text-gym-white">
                  Send an Inquiry or Trial Request
                </h2>

                {/* Error Message */}
                {errorMsg && (
                  <p className="rounded-lg border border-red-500/40 bg-red-500/15 px-4 py-2.5 text-xs font-semibold text-red-400">
                    {errorMsg}
                  </p>
                )}

                {/* Full Name and Phone */}
                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                      Full Name *
                    </label>

                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) =>
                        setForm({ ...form, fullName: e.target.value })
                      }
                      placeholder="Your full name"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2.5 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                      Phone Number
                    </label>

                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      placeholder="+251 9XX XXX XXX"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2.5 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                    />
                  </div>

                </div>

                {/* Email and Topic */}
                <div className="grid gap-4 sm:grid-cols-2">

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                      Email (Optional)
                    </label>

                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                      placeholder="you@example.com"
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2.5 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                      Topic
                    </label>

                    <select
                      value={form.subject}
                      onChange={(e) =>
                        setForm({ ...form, subject: e.target.value })
                      }
                      className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2.5 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                    >
                      <option value="Free Trial Request">
                        Free Trial Request
                      </option>

                      <option value="Membership Plans">
                        Membership Plans
                      </option>

                      <option value="Personal Coaching">
                        Personal Coaching
                      </option>

                      <option value="General Inquiry">
                        General Inquiry
                      </option>
                    </select>
                  </div>

                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                    Message *
                  </label>

                  <textarea
                    rows={4}
                    required
                    value={form.message}
                    onChange={(e) =>
                      setForm({ ...form, message: e.target.value })
                    }
                    placeholder="Tell us your fitness goal or preferred visit time..."
                    className="mt-1.5 w-full rounded-lg border border-white/15 bg-gym-dark px-3.5 py-2.5 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                  />
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gym-orange py-3 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />

                  {submitting ? 'Sending...' : 'Send Message'}
                </button>

              </form>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
