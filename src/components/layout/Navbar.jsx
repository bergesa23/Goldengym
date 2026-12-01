import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Dumbbell, Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
  { to: '/login', label: 'Login' },
];

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-gym-dark/95 backdrop-blur print:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gym-orange text-gym-dark">
            <Dumbbell className="h-5 w-5 stroke-[2.5]" />
          </div>
          <span className="font-heading text-xl font-bold uppercase tracking-wider text-gym-white">
            GOLDEN <span className="text-gym-orange">GYM</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-xs font-bold uppercase tracking-wider transition ${
                  isActive
                    ? 'text-gym-orange'
                    : 'text-gym-gray hover:text-gym-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <Link
            to="/signup"
            className="rounded-lg bg-gym-orange px-4 py-2 text-xs font-bold uppercase tracking-wider text-gym-dark transition hover:bg-gym-amber"
          >
            Join Now
          </Link>
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          className="rounded-lg border border-white/15 p-2 text-gym-gray hover:text-gym-white md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Nav Drawer */}
      {menuOpen && (
        <div className="border-t border-white/10 bg-gym-surface px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wider ${
                    isActive
                      ? 'bg-gym-orange/15 text-gym-orange'
                      : 'text-gym-gray hover:bg-white/5 hover:text-gym-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <Link
              to="/signup"
              onClick={() => setMenuOpen(false)}
              className="mt-1 rounded-lg bg-gym-orange px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider text-gym-dark"
            >
              Join Now
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}