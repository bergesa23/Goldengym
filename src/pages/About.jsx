import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Clock,
  Dumbbell,
  Flame,
  MapPin,
  ShieldCheck,
  ArrowRight,
  Activity,
  Phone,
  Send,
  Mail,
  Copy,
  Check,
  User,
} from 'lucide-react';
import { TRAINING_PROGRAMS } from '../data/mockGymData';
import bgImg from '../assets/image/bg.jpg';

// 1. Place your trainer image files inside src/assets/image/ and import them here:
import birukPhoto from '../assets/image/biruk.jpg';
import adanePhoto from '../assets/image/adane.jpg';

// 2. Attach each imported photo directly inside TRAINERS:
const TRAINERS = [
  {
    id: 'trainer-resistance',
    name: 'Biruk Bekele',
    role: 'Resistance Training & Personal Coach',
    programs: 'Resistance Training • Personal Training',
    experience: '6+ Yrs Exp.',
    phone: '+251 984 688 063',
    telegram: 'https://t.me/Buraye_cr7',
    email: 'birukeboss68@gmail.com',
    address: 'Strength Floor, Main Road, Durame',
    photoUrl: birukPhoto,
  },
  {
    id: 'trainer-crossfit-taekwondo',
    name: 'Adane Markos',
    role: 'CrossFit & World Taekwondo Coach',
    programs: 'CrossFit • World Taekwondo',
    experience: '5+ Yrs Exp.',
    phone: '+251 994 156 015',
    telegram: 'https://t.me/GoldenGymOfficial',
    email: 'yohannes@goldengym.et',
    address: 'Turf & Mat Studio, Main Road, Durame',
    photoUrl: adanePhoto,
  },
  {
    id: 'trainer-aerobics-yoga',
    name: 'Biruk Bekele',
    role: 'Aerobics, Yoga & Hybrid Coach',
    programs: 'Aerobics • Yoga Exercise • Mixed Aerobics & Resistance',
    experience: '5+ Yrs Exp.',
    phone: '+251 984 688 063',
    telegram: 'https://t.me/GoldenGymOfficial',
    email: 'selamawit@goldengym.et',
    address: 'Conditioning Studio, Main Road, Durame',
    photoUrl: birukPhoto,
  },
];

const CORE_VALUES = [
  {
    title: 'Serious Equipment, Zero Ego',
    description:
      'Whether you are lifting your first dumbbell or chasing a personal record, the floor is welcoming, focused, and supportive.',
    icon: Dumbbell,
  },
  {
    title: 'Two Purpose-Built Zones',
    description:
      'Move seamlessly between heavy iron and cable stations for strength and our green turf + checkered mat studio for aerobics, yoga, CrossFit, and Taekwondo.',
    icon: Flame,
  },
  {
    title: 'Clean & Disciplined Environment',
    description:
      'Re-racked weights, clean indoor training shoes on the turf and mats, and structured sessions keep every workout safe and productive.',
    icon: ShieldCheck,
  },
];

export default function About() {
  const [copiedId, setCopiedId] = useState('');

  const handleCopyPhone = (trainer) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(trainer.phone).catch(() => {});
    }
    setCopiedId(trainer.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === trainer.id ? '' : prev));
    }, 1800);
  };

  return (
    <div className="bg-gym-dark text-gym-white">
      {/* 1. HERO / STORY HEADER */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-25"
          style={{ backgroundImage: `url(${bgImg})` }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-gym-dark via-gym-dark/90 to-gym-dark/70" />

        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
              About Golden Gym
            </span>
            <h1 className="mt-2 text-4xl font-bold uppercase leading-tight sm:text-5xl lg:text-6xl">
              Built For Real Work On <span className="text-gym-orange">Iron &amp; Turf</span>
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-gym-gray sm:text-base">
              Located on Main Road in Durame, Ethiopia, Golden Gym brings together
              dedicated training programs—Resistance Training, CrossFit, Yoga Exercise,
              Aerobics, Mixed Aerobics &amp; Resistance, World Taekwondo, and Personal
              Training—under one roof.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-6 text-xs text-gym-gray sm:text-sm">
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-gym-orange" />
                Main Road, Durame, Ethiopia
              </span>
              <span className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-gym-turf" />
                Mon–Sat 6:00 AM–9:30 PM • Sun 8:00 AM–2:00 PM
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. TRAINERS & COACHES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
            Coaching Team
          </span>
          <h2 className="mt-2 text-3xl font-bold uppercase sm:text-4xl">
            Meet Our Trainers
          </h2>
          <p className="mt-2.5 text-sm text-gym-gray">
            Connect directly with our trainers for session guidance, program questions,
            or personal training schedules.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {TRAINERS.map((trainer) => {
            const isCopied = copiedId === trainer.id;
            const telHref = `tel:${trainer.phone.replace(/\s+/g, '')}`;

            return (
              <div
                key={trainer.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-gym-surface p-6 transition hover:border-gym-orange/50"
              >
                <div>
                  <div className="flex items-center gap-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 border-gym-orange/60 bg-gym-dark">
                      {trainer.photoUrl ? (
                        <img
                          src={trainer.photoUrl}
                          alt={trainer.name}
                          className="h-full w-full object-cover object-top"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center text-gym-gray">
                          <User className="h-8 w-8 text-gym-orange" />
                          <span className="mt-0.5 text-[9px] font-bold uppercase">
                            Coach
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0">
                      <span className="inline-block rounded-full bg-gym-orange/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gym-orange">
                        {trainer.experience}
                      </span>
                      <h3 className="mt-1.5 truncate font-heading text-2xl font-bold uppercase text-gym-white">
                        {trainer.name}
                      </h3>
                      <p className="text-xs font-semibold text-gym-amber">
                        {trainer.role}
                      </p>
                    </div>
                  </div>

                  <p className="mt-4 text-xs font-medium text-emerald-400">
                    {trainer.programs}
                  </p>

                  {/* Phone Card */}
                  <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-gym-dark p-3.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="rounded-lg bg-gym-orange/15 p-2 text-gym-orange">
                        <Phone className="h-4 w-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-gym-gray">
                          Phone Card
                        </p>
                        <a
                          href={telHref}
                          className="block truncate font-mono text-sm font-bold text-gym-white hover:text-gym-orange"
                        >
                          {trainer.phone}
                        </a>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopyPhone(trainer)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/15 bg-gym-surface px-2.5 py-1.5 text-[11px] font-bold uppercase text-gym-gray transition hover:border-gym-orange hover:text-gym-white"
                    >
                      {isCopied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          Copy
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Contact Address Links */}
                <div className="mt-5 space-y-2.5 border-t border-white/10 pt-4 text-xs">
                  <Link
                    to="/contact"
                    className="flex items-center gap-2 text-gym-gray transition hover:text-gym-orange"
                  >
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-gym-orange" />
                    <span className="truncate">{trainer.address}</span>
                  </Link>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <a
                      href={telHref}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-gym-orange px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      Call
                    </a>

                    <a
                      href={trainer.telegram}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-gym-dark px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange hover:text-gym-orange"
                    >
                      <Send className="h-3.5 w-3.5 text-gym-orange" />
                      Telegram
                    </a>

                    {trainer.email && (
                      <a
                        href={`mailto:${trainer.email}`}
                        className="inline-flex items-center justify-center rounded-lg border border-white/15 bg-gym-dark p-2 text-gym-gray transition hover:border-gym-orange hover:text-gym-orange"
                        title={`Email ${trainer.name}`}
                      >
                        <Mail className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. TRAINING PROGRAMS */}
      <section className="border-t border-white/10 bg-gym-surface/30 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
              Training Disciplines
            </span>
            <h2 className="mt-2 text-3xl font-bold uppercase sm:text-4xl">
              Programs Tailored To Your Goals
            </h2>
            <p className="mt-2.5 text-sm text-gym-gray">
              Choose a focused discipline, martial art, or 1-on-1 coaching across our two
              training floors.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TRAINING_PROGRAMS.map((program) => (
              <div
                key={program.id}
                className="flex flex-col justify-between rounded-2xl border border-white/10 bg-gym-surface p-6 transition hover:border-gym-orange/50"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-gym-orange/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-gym-orange">
                      <Activity className="h-3.5 w-3.5" />
                      {program.level}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400">
                      {program.zone}
                    </span>
                  </div>

                  <h3 className="mt-4 text-2xl font-bold uppercase text-gym-white">
                    {program.name}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-gym-gray">
                    {program.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-white/10 pt-4">
                  <Link
                    to={`/signup?program=${program.id}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gym-orange transition hover:text-gym-amber"
                  >
                    Train In This Program
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. TRAINING PHILOSOPHY & VALUES */}
      <section className="border-t border-white/10 bg-gym-surface/40 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-gym-orange">
              Our Philosophy
            </span>
            <h2 className="mt-2 text-3xl font-bold uppercase sm:text-4xl">
              Why Members Train At Golden Gym
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {CORE_VALUES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-white/10 bg-gym-surface p-6 transition hover:border-gym-orange/40"
                >
                  <div className="inline-flex rounded-lg bg-gym-orange/15 p-3 text-gym-orange">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-xl font-bold uppercase text-gym-white">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-gym-gray">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. BOTTOM CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-gym-orange/30 bg-gym-surface p-8 sm:p-10 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-2xl font-bold uppercase sm:text-3xl">
              Ready To Start Your Program?
            </h2>
            <p className="mt-2 text-sm text-gym-gray">
              Pick a membership plan online or book a free trial workout at Golden Gym.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-lg bg-gym-orange px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
            >
              Join Golden Gym
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-white/20 px-6 py-3.5 text-sm font-bold uppercase tracking-wider text-gym-white transition hover:border-gym-orange"
            >
              Book Free Trial
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}