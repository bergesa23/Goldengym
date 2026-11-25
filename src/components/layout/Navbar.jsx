import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Dumbbell, Menu, X, ShieldCheck } from 'lucide-react';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'About', path: '/about' },
    { name: 'Contact', path: '/contact' },
  ];

  const linkClass = ({ isActive }) =>
    `text-sm font-semibold uppercase tracking-wider transition-colors ${
      isActive ? 'text-gym-orange' : 'text-gym-white hover:text-gym-amber'
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-gym-dark/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gym-orange text-gym-dark transition-transform group-hover:scale-105">
            <Dumbbell className="h-6 w-6 stroke-[2.5]" />
          </div>
          <div className="leading-none">
            <span className="font-heading text-2xl font-bold tracking-wider text-gym-white">
              GOLDEN <span className="text-gym-orange">GYM</span>
            </span>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-gym-gray">
              Strength & Turf Studio
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-8 md:flex">
          {navItems.map((item) => (
            <NavLink key={item.path} to={item.path} className={linkClass}>
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/admin"
            className="flex items-center gap-1.5 rounded-lg border border-white/15 px-3.5 py-2 text-xs font-semibold uppercase tracking-wider text-gym-gray transition hover:border-gym-orange hover:text-gym-white"
          >
            <ShieldCheck className="h-4 w-4 text-gym-orange" />
            Admin
          </Link>
          <Link
            to="/signup"
            className="rounded-lg bg-gym-orange px-5 py-2.5 text-sm font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
          >
            Join Now
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="rounded-lg p-2 text-gym-white hover:bg-gym-surface md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-gym-surface px-4 py-5 md:hidden">
          <nav className="flex flex-col space-y-4">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setMobileOpen(false)}
                className={linkClass}
              >
                {item.name}
              </NavLink>
            ))}
            <hr className="border-white/10" />
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-gym-gray hover:text-gym-white"
            >
              <ShieldCheck className="h-4 w-4 text-gym-orange" />
              Admin Dashboard
            </Link>
            <Link
              to="/signup"
              onClick={() => setMobileOpen(false)}
              className="w-full rounded-lg bg-gym-orange py-3 text-center text-sm font-bold uppercase tracking-wider text-gym-dark hover:bg-gym-amber"
            >
              Join Golden Gym
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}