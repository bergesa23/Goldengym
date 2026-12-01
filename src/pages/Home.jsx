import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Flame,
  Shield,
  Users,
  Clock,
  Calendar,
  Newspaper,
  Megaphone,
} from 'lucide-react';
import { FACILITY_ZONES, MEMBERSHIP_PLANS } from '../data/mockGymData';
import { gymApi } from '../api/gymApi';
import bgImg from '../assets/image/bg.jpg';


export default function Home() {
  const [announcements, setAnnouncements] = useState([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(true);

  useEffect(() => {
    let active = true;
    gymApi
      .getAnnouncements()
      .then((items) => {
        if (active) setAnnouncements(items);
      })
      .catch((err) => {
        console.error('Failed to load announcements:', err.message);
      })
      .finally(() => {
        if (active) setLoadingAnnouncements(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const getAnnouncementIcon = (type) => {
    if (type === 'Event') return Calendar;
    if (type === 'News') return Newspaper;
    return Megaphone;
  };

  return (
    <div className="min-h-screen bg-gym-dark font-sans text-gym-white">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gym-dark">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{ backgroundImage: `url(${bgImg})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-gym-dark via-gym-dark/90 to-gym-surface/75" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gym-orange/40 bg-gym-orange/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-gym-amber">
              <Flame className="h-4 w-4 text-gym-orange" />
              Strength • Bodybuilding • Functional Turf
            </div>

            <h1 className="font-heading text-5xl font-bold uppercase leading-[1.04] tracking-tight text-gym-white sm:text-6xl lg:text-7xl">
              Forge Your <span className="text-gym-orange">Strength</span> At Golden Gym
            </h1>

            <p className="mt-6 text-base leading-relaxed text-gym-gray sm:text-lg">
              Train in a high-energy environment built for real results—combining a heavy
              iron &amp; machine floor with a dedicated green turf and padded conditioning studio.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-gym-orange px-7 py-4 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
              >
                Start Membership
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#zones"
                className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-gym-surface px-7 py-4 text-xs font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange hover:text-gym-amber"
              >
                Explore Facility
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK STATS BAR */}
      <section className="border-b border-white/10 bg-gym-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-7 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-gym-dark p-4">
            <div className="rounded-lg bg-gym-orange/15 p-3 text-gym-orange">
              <Dumbbell className="h-6 w-6" />
            </div>
            <div>
              <p className="font-heading text-xl font-bold uppercase text-gym-white sm:text-2xl">
                2 Zones
              </p>
              <p className="text-xs text-gym-gray">Iron Floor + </p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-gym-dark p-4">
            <div className="rounded-lg bg-gym-turf/20 p-3 text-emerald-400">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="font-heading text-xl font-bold uppercase text-gym-white sm:text-2xl">
                Expert Coaches
              </p>
              <p className="text-xs text-gym-gray">Strength &amp; Boxing Guidance</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-gym-dark p-4">
            <div className="rounded-lg bg-gym-orange/15 p-3 text-gym-amber">
              <Clock className="h-6 w-6" />
            </div>
            <div>
              <p className="font-heading text-xl font-bold uppercase text-gym-white sm:text-2xl">
                15+ Hrs Daily
              </p>
              <p className="text-xs text-gym-gray">6:00 AM – 9:30 PM</p>
            </div>
          </div>

          <div className="flex items-center gap-3.5 rounded-xl border border-white/10 bg-gym-dark p-4">
            <div className="rounded-lg bg-gym-turf/20 p-3 text-emerald-400">
              <Shield className="h-6 w-6" />
            </div>
            <div>
              <p className="font-heading text-xl font-bold uppercase text-gym-white sm:text-2xl">
                All Levels
              </p>
              <p className="text-xs text-gym-gray">Beginners to Athletes</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FACILITY ZONES SHOWCASE */}
      <section id="zones" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
            Inside Golden Gym
          </span>
          <h2 className="mt-2 font-heading text-3xl font-bold uppercase text-gym-white sm:text-4xl">
            Two Purpose-Built Training Zones
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-gym-gray sm:text-base">
            Whether you are lifting heavy on our cable and bench stations or running
            conditioning drills on the turf, every square meter is designed for performance.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {FACILITY_ZONES.map((zone) => (
            <div
              key={zone.id}
              className="overflow-hidden rounded-2xl border border-white/10 bg-gym-surface transition hover:border-gym-orange/50"
            >
              <div className="relative h-64 w-full overflow-hidden bg-gym-dark">
                <img
                  src={zone.imagePlaceholder || bgImg}
                  alt={zone.title}
                  className="h-full w-full object-cover opacity-85 transition duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-gym-surface via-gym-dark/30 to-transparent" />
                <span
                  className={`absolute left-4 top-4 rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md ${zone.badgeColor}`}
                >
                  {zone.badge}
                </span>
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="font-heading text-2xl font-bold uppercase text-gym-white">
                  {zone.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-gym-gray">
                  {zone.description}
                </p>

                <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {zone.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-xs font-medium text-gym-white"
                    >
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-gym-orange" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. ADMIN EVENTS, NEWS & PUBLIC UPDATES (FROM POSTGRESQL) */}
      {(loadingAnnouncements || announcements.length > 0) && (
        <section
          id="events-news"
          className="border-t border-white/10 bg-gym-surface/50 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
                  Gym Bulletin
                </span>
                <h2 className="mt-1 font-heading text-3xl font-bold uppercase text-gym-white sm:text-4xl">
                  Events, News &amp; Updates
                </h2>
              </div>
              <p className="text-xs text-gym-gray">
                Live announcements from Golden Gym PostgreSQL database
              </p>
            </div>

            {loadingAnnouncements ? (
              <div className="mt-8 rounded-2xl border border-white/10 bg-gym-surface p-8 text-center text-xs text-gym-gray">
                Loading events and news...
              </div>
            ) : (
              <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {announcements.map((item) => {
                  const Icon = getAnnouncementIcon(item.type);
                  return (
                    <article
                      key={item.id}
                      className="flex flex-col justify-between rounded-2xl border border-white/10 bg-gym-surface p-6 transition hover:border-gym-orange/50"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-gym-orange/40 bg-gym-orange/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gym-amber">
                            <Icon className="h-3.5 w-3.5 text-gym-orange" />
                            {item.type}
                          </span>
                          <span className="font-mono text-xs text-gym-gray">
                            {item.date}
                          </span>
                        </div>

                        <h3 className="mt-4 font-heading text-xl font-bold uppercase text-gym-white">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm leading-relaxed text-gym-gray">
                          {item.summary}
                        </p>
                      </div>

                      <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-3.5 text-xs">
                        <span className="font-semibold text-gym-amber">
                          {item.badge || 'Golden Gym'}
                        </span>
                        <Link
                          to="/contact"
                          className="font-bold uppercase tracking-wider text-gym-white transition hover:text-gym-orange"
                        >
                          Details →
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. MEMBERSHIP PRICING PLANS */}
      <section className="border-t border-white/10 bg-gym-dark py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
              Transparent Pricing
            </span>
            <h2 className="mt-2 font-heading text-3xl font-bold uppercase text-gym-white sm:text-4xl">
              Choose Your Membership Plan
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-gym-gray">
              No hidden fees. Pick a flexible pass or commit to a multi-month transformation
              package.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {MEMBERSHIP_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`flex flex-col justify-between rounded-2xl border p-6 transition ${
                  plan.popular
                    ? 'border-gym-orange bg-gym-surface shadow-lg shadow-gym-orange/10'
                    : 'border-white/10 bg-gym-surface/85 hover:border-gym-orange/40'
                }`}
              >
                <div>
                  {plan.popular && (
                    <span className="mb-3 inline-block rounded-full bg-gym-orange px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gym-dark">
                      Most Popular
                    </span>
                  )}

                  <h3 className="font-heading text-xl font-bold uppercase text-gym-white">
                    {plan.name}
                  </h3>
                  <div className="mt-3 flex items-baseline gap-1">
                    <span className="font-heading text-3xl font-bold text-gym-orange">
                      {plan.price}
                    </span>
                    <span className="text-xs text-gym-gray">{plan.period}</span>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-gym-gray">
                    {plan.description}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-white/10 pt-5">
                    {plan.features.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2 text-xs text-gym-white"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gym-orange" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/signup?plan=${plan.id}`}
                  className={`mt-8 block w-full rounded-lg py-3 text-center text-xs font-bold uppercase tracking-wider transition ${
                    plan.popular
                      ? 'bg-gym-orange text-gym-dark hover:bg-gym-amber'
                      : 'border border-white/15 bg-gym-dark text-gym-white hover:border-gym-orange hover:text-gym-amber'
                  }`}
                >
                  Select Plan
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BOTTOM CALL TO ACTION */}
      <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-gym-orange/35 bg-gym-surface p-8 sm:p-12 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-heading text-3xl font-bold uppercase text-gym-white sm:text-4xl">
              Not Sure Which Plan Fits You?
            </h2>
            <p className="mt-2 max-w-xl text-sm text-gym-gray">
              Stop by Golden Gym for a tour of our equipment and turf studio, or send us a
              message to book a free trial workout.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/contact"
              className="rounded-lg bg-gym-orange px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
            >
              Book Free Trial
            </Link>
            <Link
              to="/about"
              className="rounded-lg border border-white/15 bg-gym-dark px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange hover:text-gym-amber"
            >
              Meet Our Coaches
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}