import { useState } from 'react';
import {
  MapPin,
  Phone,
  Clock,
  Send,
  CheckCircle2,
  MessageSquare,
  Navigation,
} from 'lucide-react';

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    goal: 'Free Trial Workout',
    preferredTime: 'Morning (6:00 AM - 11:00 AM)',
    message: '',
  });

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      {/* Page Title */}
      <div className="max-w-2xl">
        <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
          Get In Touch
        </span>
        <h1 className="mt-2 text-4xl font-bold uppercase sm:text-5xl">
          Visit Golden Gym Or Book A <span className="text-gym-orange">Free Trial</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-gym-gray sm:text-base">
          Have questions about equipment, personal coaching, or membership rates? Drop by
          the facility or send us a message below—our team responds fast.
        </p>
      </div>

      {/* Main 2-Column Layout */}
      <div className="mt-12 grid gap-10 lg:grid-cols-12">
        {/* Left Column: Contact Info, Hours & Map Card (5 cols) */}
        <div className="space-y-6 lg:col-span-5">
          {/* Info Cards */}
          <div className="rounded-2xl border border-white/10 bg-gym-surface p-6">
            <h2 className="text-xl font-bold uppercase text-gym-white">
              Facility Information
            </h2>

            <div className="mt-6 space-y-5 text-sm">
              <div className="flex items-start gap-3.5">
                <div className="rounded-lg bg-gym-orange/15 p-2.5 text-gym-orange">
                  <MapPin className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-gym-white">Location</p>
                  <p className="mt-0.5 text-gym-gray">
                    Main Road, Durame, Ethiopia
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="rounded-lg bg-gym-orange/15 p-2.5 text-gym-orange">
                  <Phone className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-gym-white">Phone & Front Desk</p>
                  <p className="mt-0.5 text-gym-gray">+251 900 000 000</p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <div className="rounded-lg bg-gym-turf/20 p-2.5 text-emerald-400">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-bold text-gym-white">Training Hours</p>
                  <p className="mt-0.5 text-gym-gray">
                    Mon – Sat: 6:00 AM – 9:30 PM
                  </p>
                  <p className="text-gym-gray">Sunday: 8:00 AM – 2:00 PM</p>
                </div>
              </div>
            </div>

            {/* Quick Telegram / Call Buttons */}
            <div className="mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-6">
              <a
                href="tel:+251900000000"
                className="flex items-center justify-center gap-2 rounded-lg bg-gym-dark py-3 text-xs font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange hover:text-gym-orange border border-white/15"
              >
                <Phone className="h-4 w-4 text-gym-orange" />
                Call Now
              </a>
              <a
                href="https://t.me/"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 rounded-lg bg-gym-orange py-3 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
              >
                <Send className="h-4 w-4" />
                Telegram
              </a>
            </div>
          </div>

          {/* Dark Stylized Location Map Card */}
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-gym-surface p-6">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-gym-orange">
                  Find Us Easily
                </span>
                <h3 className="mt-1 text-lg font-bold uppercase text-gym-white">
                  Golden Gym Durame
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gym-turf/20 px-3 py-1 text-xs font-semibold text-emerald-400">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Open Today
              </span>
            </div>

            <div className="mt-4 flex h-44 flex-col items-center justify-center rounded-xl border border-white/10 bg-gym-dark/90 p-4 text-center">
              <MapPin className="h-8 w-8 text-gym-orange" />
              <p className="mt-2 text-xs font-medium text-gym-white">
                Central Commercial District • Ground Floor Entrance
              </p>
              <a
                href="https://maps.google.com/?q=Durame+Ethiopia"
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg border border-gym-orange/50 bg-gym-orange/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-gym-orange transition hover:bg-gym-orange hover:text-gym-dark"
              >
                <Navigation className="h-3.5 w-3.5" />
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>

        {/* Right Column: Interactive Message / Trial Form (7 cols) */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-white/10 bg-gym-surface p-6 sm:p-10">
            {submitted ? (
              <div className="py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gym-turf/20 text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="mt-4 text-3xl font-bold uppercase text-gym-white">
                  Message Received!
                </h2>
                <p className="mx-auto mt-2 max-w-md text-sm text-gym-gray">
                  Thank you, <span className="text-gym-white font-semibold">{form.name}</span>.
                  Our front desk will call or text you at{' '}
                  <span className="text-gym-orange font-semibold">{form.phone}</span> shortly
                  to confirm your visit.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setForm({
                      name: '',
                      phone: '',
                      goal: 'Free Trial Workout',
                      preferredTime: 'Morning (6:00 AM - 11:00 AM)',
                      message: '',
                    });
                  }}
                  className="mt-7 rounded-lg bg-gym-orange px-6 py-3 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  <MessageSquare className="h-5 w-5 text-gym-orange" />
                  <h2 className="text-2xl font-bold uppercase text-gym-white">
                    Book A Trial Or Ask A Question
                  </h2>
                </div>
                <p className="mt-1.5 text-xs text-gym-gray">
                  Fill out the form below and we will schedule your free walk-through and
                  first session.
                </p>

                <form onSubmit={handleSubmit} className="mt-7 space-y-5">
                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                        Your Full Name *
                      </label>
                      <input
                        type="text"
                        name="name"
                        required
                        placeholder="Enter your name"
                        value={form.name}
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
                        value={form.phone}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                        Inquiry Type / Goal
                      </label>
                      <select
                        name="goal"
                        value={form.goal}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                      >
                        <option value="Free Trial Workout">Free Trial Workout</option>
                        <option value="Muscle Gain & Bodybuilding">
                          Muscle Gain & Bodybuilding
                        </option>
                        <option value="Weight Loss & Turf Conditioning">
                          Weight Loss & Turf Conditioning
                        </option>
                        <option value="Personal Training Inquiry">
                          Personal Training Inquiry
                        </option>
                        <option value="Membership Pricing Question">
                          Membership Pricing Question
                        </option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                        Preferred Visit Time
                      </label>
                      <select
                        name="preferredTime"
                        value={form.preferredTime}
                        onChange={handleChange}
                        className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white focus:border-gym-orange focus:outline-none"
                      >
                        <option value="Morning (6:00 AM - 11:00 AM)">
                          Morning (6:00 AM - 11:00 AM)
                        </option>
                        <option value="Afternoon (11:00 AM - 4:00 PM)">
                          Afternoon (11:00 AM - 4:00 PM)
                        </option>
                        <option value="Evening (4:00 PM - 9:30 PM)">
                          Evening (4:00 PM - 9:30 PM)
                        </option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-gym-gray">
                      Message (Optional)
                    </label>
                    <textarea
                      name="message"
                      rows={4}
                      placeholder="Tell us about your fitness goals or any questions you have..."
                      value={form.message}
                      onChange={handleChange}
                      className="mt-2 w-full rounded-lg border border-white/15 bg-gym-dark px-4 py-3 text-sm text-gym-white placeholder-gym-gray/50 focus:border-gym-orange focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-gym-orange py-4 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
                  >
                    <Send className="h-4 w-4" />
                    Send Inquiry
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}