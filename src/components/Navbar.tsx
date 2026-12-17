import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Menu, MessageCircle, Phone, Scale, X } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { buildTelUrl, buildWhatsAppUrl } from '../lib/format';

export const Navbar: React.FC = () => {
  const { settings, favourites, compareIds } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  if (location.pathname.startsWith('/admin')) return null;

  const navItems = [
    { label: 'Home', to: '/' },
    { label: 'Buy Cars', to: '/buy-cars' },
    { label: 'Sell Your Car', to: '/sell-your-car' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
  ];

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.business_name}, I would like to enquire about your pre-owned cars.`
  );

  return (
    <header className="sticky top-0 z-40 border-b border-brand-border bg-white/95 backdrop-blur-md shadow-nav">
      <div className="container-showroom flex h-16 sm:h-20 items-center justify-between gap-4">
        <Link to="/" onClick={() => setMobileOpen(false)} className="shrink-0">
          <BrandLogo variant="dark" showTagline />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `text-sm font-medium transition-colors ${
                  isActive
                    ? 'text-brand-charcoal font-semibold border-b-2 border-brand-gold pb-1'
                    : 'text-brand-muted hover:text-brand-charcoal'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-2.5">
          <Link
            to="/buy-cars?favourites=1"
            title="Saved Favourites"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border text-brand-charcoal hover:border-brand-gold hover:text-brand-gold transition"
          >
            <Heart className="h-4 w-4" />
            {favourites.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-charcoal px-1 text-[11px] font-semibold text-white">
                {favourites.length}
              </span>
            )}
          </Link>

          <Link
            to="/compare"
            title="Compare Vehicles"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border text-brand-charcoal hover:border-brand-gold hover:text-brand-gold transition"
          >
            <Scale className="h-4 w-4" />
            {compareIds.length > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-brand-gold px-1 text-[11px] font-bold text-brand-charcoal">
                {compareIds.length}
              </span>
            )}
          </Link>

          <a
            href={buildTelUrl(settings.phone)}
            className="inline-flex h-10 items-center gap-2 rounded-xl border border-brand-border px-3.5 text-sm font-medium text-brand-charcoal hover:bg-brand-bg transition"
          >
            <Phone className="h-4 w-4 text-brand-gold" />
            <span>Call</span>
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-charcoal px-4 text-sm font-semibold text-white hover:bg-brand-charcoalLight transition"
          >
            <MessageCircle className="h-4 w-4 text-brand-gold" />
            <span>WhatsApp</span>
          </a>
        </div>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <Link
            to="/buy-cars?favourites=1"
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border text-brand-charcoal"
            aria-label="Saved favourites"
          >
            <Heart className="h-4 w-4" />
            {favourites.length > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-charcoal px-1 text-[10px] font-bold text-white">
                {favourites.length}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-border text-brand-charcoal"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-brand-border bg-white px-4 pb-5 pt-3 shadow-lg">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-base font-medium ${
                    isActive
                      ? 'bg-brand-charcoal text-white'
                      : 'text-brand-text hover:bg-brand-bg'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <Link
              to="/compare"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3.5 py-2.5 text-base font-medium text-brand-text hover:bg-brand-bg flex items-center justify-between"
            >
              <span>Compare Cars</span>
              {compareIds.length > 0 && (
                <span className="rounded-full bg-brand-gold px-2 py-0.5 text-xs font-bold text-brand-charcoal">
                  {compareIds.length}
                </span>
              )}
            </Link>
          </nav>

          <div className="mt-4 grid grid-cols-2 gap-2.5">
            <a
              href={buildTelUrl(settings.phone)}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-brand-border text-sm font-semibold text-brand-charcoal"
            >
              <Phone className="h-4 w-4 text-brand-gold" />
              Call Showroom
            </a>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-brand-charcoal text-sm font-semibold text-white"
            >
              <MessageCircle className="h-4 w-4 text-brand-gold" />
              WhatsApp
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
