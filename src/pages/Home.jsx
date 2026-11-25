import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Flame,
  Shield,
  Users,
  Clock,
} from 'lucide-react';
import { FACILITY_ZONES, MEMBERSHIP_PLANS } from '../data/mockGymData';
import bgImg from '../assets/image/bg.jpg';
import cardImg from '../assets/image/bg.jpg';

export default function Home() {
  const cardBgStyle = {
    backgroundImage: `url(${cardImg})`,
  };

  return (
    <div className="bg-gym-dark text-gym-white">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden border-b border-white/10">
        {/* Background Image + Dark Charcoal Gradient Overlay */}
        <div
          className="absolute inset-0 bg-cover bg-center opacity-35"
          style={{
            backgroundImage: `url(${bgImg})`,
          }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-gym-dark via-gym-dark/90 to-gym-dark/60" />

        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-gym-orange/40 bg-gym-orange/15 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-gym-orange">
              <Flame className="h-4 w-4" />
              Strength • Bodybuilding • Functional Turf
            </div>

            <h1 className="text-5xl font-bold uppercase leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
              Forge Your <span className="text-gym-orange">Strength</span> At Golden Gym
            </h1>

            <p className="mt-6 text-base leading-relaxed text-gym-gray sm:text-lg">
              Train in a high-energy environment built for real results—combining a heavy
              iron &amp; machine floor with a dedicated green turf and padded conditioning studio.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-lg bg-gym-orange px-7 py-4 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
              >
                Start Membership
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#zones"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-gym-surface/80 px-7 py-4 text-sm font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange"
              >
                Explore Facility
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 2. QUICK STATS BAR (WITH SUBTLE CARD BACKGROUNDS) */}
      <section className="relative overflow-hidden border-b border-white/10 bg-gym-surface">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-10"
          style={cardBgStyle}
        />
        <div className="relative mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 md:grid-cols-4 lg:px-8">
          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gym-dark/80 p-4">
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
              style={cardBgStyle}
            />
            <div className="relative flex items-center gap-3.5">
              <div className="rounded-lg bg-gym-orange/15 p-3 text-gym-orange">
                <Dumbbell className="h-6 w-6" />
              </div>
              <div>
                <p className="font-heading text-2xl font-bold">2 Dedicated Zones</p>
                <p className="text-xs text-gym-gray">Iron Floor + Turf Studio</p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gym-dark/80 p-4">
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
              style={cardBgStyle}
            />
            <div className="relative flex items-center gap-3.5">
              <div className="rounded-lg bg-gym-turf/20 p-3 text-emerald-400">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="font-heading text-2xl font-bold">Expert Coaches</p>
                <p className="text-xs text-gym-gray">Strength &amp; Boxing Guidance</p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gym-dark/80 p-4">
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
              style={cardBgStyle}
            />
            <div className="relative flex items-center gap-3.5">
              <div className="rounded-lg bg-gym-orange/15 p-3 text-gym-orange">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="font-heading text-2xl font-bold">15+ Hrs Daily</p>
                <p className="text-xs text-gym-gray">6:00 AM – 9:30 PM</p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-white/10 bg-gym-dark/80 p-4">
            <div
              className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
              style={cardBgStyle}
            />
            <div className="relative flex items-center gap-3.5">
              <div className="rounded-lg bg-gym-turf/20 p-3 text-emerald-400">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <p className="font-heading text-2xl font-bold">All Levels</p>
                <p className="text-xs text-gym-gray">Beginners to Athletes</p>
              </div>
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
          <h2 className="mt-2 text-3xl font-bold uppercase sm:text-4xl">
            Two Purpose-Built Training Zones
          </h2>
          <p className="mt-3 text-gym-gray">
            Whether you are lifting heavy on our cable and bench stations or running
            conditioning drills on the turf, every square meter is designed for performance.
          </p>
        </div>

        <div className="mt-12 grid gap-8 lg:grid-cols-2">
          {FACILITY_ZONES.map((zone) => (
            <div
              key={zone.id}
              className="relative overflow-hidden rounded-2xl border border-white/10 bg-gym-surface transition hover:border-gym-orange/50"
            >
              {/* Subtle card background texture */}
              <div
                className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-10"
                style={cardBgStyle}
              />

              <div className="relative h-64 w-full overflow-hidden">
                <img
                  src={zone.imagePlaceholder || cardImg}
                  alt={zone.title}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                />
                <div className="absolute inset-0 bg-linear-to-t from-gym-surface via-transparent to-transparent" />
                <span
                  className={`absolute left-4 top-4 rounded-full border px-3.5 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-md ${zone.badgeColor}`}
                >
                  {zone.badge}
                </span>
              </div>

              <div className="relative p-6 sm:p-8">
                <h3 className="text-2xl font-bold uppercase text-gym-white">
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

      {/* 4. MEMBERSHIP PRICING PLANS (WITH CARD BACKGROUNDS) */}
      <section className="relative overflow-hidden border-t border-white/10 bg-gym-surface/40 py-20">
        <div
          className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-10"
          style={cardBgStyle}
        />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
              Transparent Pricing
            </span>
            <h2 className="mt-2 text-3xl font-bold uppercase sm:text-4xl">
              Choose Your Membership Plan
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm text-gym-gray">
              No hidden fees. Pick a flexible pass or commit to a multi-month transformation
              package.
            </p>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {MEMBERSHIP_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`relative flex flex-col justify-between overflow-hidden rounded-2xl border p-6 transition ${
                  plan.popular
                    ? 'border-gym-orange bg-gym-surface shadow-lg shadow-gym-orange/10'
                    : 'border-white/10 bg-gym-surface/90 hover:border-white/25'
                }`}
              >
                {/* Background image layer inside each pricing card */}
                <div
                  className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
                  style={cardBgStyle}
                />
                <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-gym-dark/70 via-gym-surface/85 to-gym-dark/95" />

                {plan.popular && (
                  <span className="relative z-10 mb-3 self-end rounded-full bg-gym-orange px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-gym-dark">
                    Most Popular
                  </span>
                )}

                <div className="relative z-10">
                  <h3 className="text-xl font-bold uppercase text-gym-white">
                    {plan.name}
                  </h3>
                  <div className="mt-4 flex items-baseline gap-1">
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
                  className={`relative z-10 mt-8 block w-full rounded-lg py-3 text-center text-xs font-bold uppercase tracking-wider transition ${
                    plan.popular
                      ? 'bg-gym-orange text-gym-dark hover:bg-gym-amber'
                      : 'border border-white/15 bg-gym-dark/90 text-gym-white hover:border-gym-orange hover:text-gym-orange'
                  }`}
                >
                  Select Plan
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. BOTTOM CALL TO ACTION */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-2xl border border-gym-orange/30 bg-linear-to-r from-gym-surface to-gym-dark p-8 sm:p-12">
          <div
            className="pointer-events-none absolute inset-0 bg-cover bg-center opacity-15"
            style={cardBgStyle}
          />
          <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-3xl font-bold uppercase sm:text-4xl">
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
                className="rounded-lg bg-gym-orange px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
              >
                Book Free Trial
              </Link>
              <Link
                to="/about"
                className="rounded-lg border border-white/20 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange"
              >
                Meet Our Coaches
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}