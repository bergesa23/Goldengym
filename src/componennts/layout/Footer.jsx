import { Link } from 'react-router-dom';
import { Dumbbell, MapPin, Phone, Clock, Send } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-gym-surface text-gym-gray">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand Column */}
        <div>
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gym-orange text-gym-dark">
              <Dumbbell className="h-5 w-5 stroke-[2.5]" />
            </div>
            <span className="font-heading text-2xl font-bold tracking-wider text-gym-white">
              GOLDEN <span className="text-gym-orange">GYM</span>
            </span>
          </Link>
          <p className="mt-4 text-sm leading-relaxed">
            Built for dedicated lifters, athletes, and beginners ready to transform.
            Featuring a full iron & machine floor and green functional turf studio.
          </p>
        </div>

        {/* Quick Navigation */}
        <div>
          <h3 className="text-lg font-bold uppercase tracking-wider text-gym-white">
            Navigation
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li>
              <Link to="/" className="transition hover:text-gym-orange">
                Home
              </Link>
            </li>
            <li>
              <Link to="/about" className="transition hover:text-gym-orange">
                About & Coaches
              </Link>
            </li>
            <li>
              <Link to="/signup" className="transition hover:text-gym-orange">
                Membership Sign Up
              </Link>
            </li>
            <li>
              <Link to="/contact" className="transition hover:text-gym-orange">
                Contact & Free Trial
              </Link>
            </li>
          </ul>
        </div>

        {/* Opening Hours */}
        <div>
          <h3 className="text-lg font-bold uppercase tracking-wider text-gym-white">
            Opening Hours
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gym-orange" />
              <div>
                <p className="font-medium text-gym-white">Monday – Saturday</p>
                <p>11:30:00 pm – 5:30 AM Local Time</p>
              </div>
            </li>
            <li className="flex items-start gap-2.5">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gym-turf" />
              <div>
                <p className="font-medium text-gym-white">Sunday</p>
                <p>8:00 AM – 3:00 PM (Open Turf & Weights)</p>
              </div>
            </li>
          </ul>
        </div>

        {/* Contact Info */}
        <div>
          <h3 className="text-lg font-bold uppercase tracking-wider text-gym-white">
            Visit Us
          </h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gym-orange" />
              <span>Main Road, Durame, Ethiopia</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-gym-orange" />
              <span>+251</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Send className="h-4 w-4 shrink-0 text-gym-orange" />
              <span>@GoldenGymOfficial</span>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-gym-gray">
        © {new Date().getFullYear()} Golden Gym. All rights reserved. Train Hard. Stay Golden.
      </div>
    </footer>
  );
}