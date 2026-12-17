import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Clock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { useStore } from '../context/StoreContext';
import { buildTelUrl, buildWhatsAppUrl } from '../lib/format';

export const Footer: React.FC = () => {
  const { settings } = useStore();
  const location = useLocation();
  if (location.pathname.startsWith('/admin')) return null;

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.business_name}, I would like to connect with your showroom team.`
  );

  return (
    <footer className="bg-brand-charcoal text-white border-t border-white/10">
      {settings.show_demo_notice && (
        <div className="border-b border-white/10 bg-brand-charcoalLight/80 py-2.5 px-4 text-center text-xs text-white/80">
          Demonstration Environment Notice: Sample vehicle listings, inspection notes, and customer testimonials marked as <span className="font-semibold text-brand-gold">Demo</span> are initial showroom demonstration records.
        </div>
      )}

      <div className="container-showroom py-14 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <BrandLogo variant="light" showTagline />
          <p className="text-sm text-white/75 leading-relaxed">
            {settings.supporting_tagline} A boutique pre-owned automotive showroom focused on inspected cars, clear paperwork, and attentive service.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {settings.instagram_url && (
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/80 hover:border-brand-gold hover:text-brand-gold transition"
              >
                Instagram
              </a>
            )}
            {settings.facebook_url && (
              <a
                href={settings.facebook_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/80 hover:border-brand-gold hover:text-brand-gold transition"
              >
                Facebook
              </a>
            )}
            {settings.youtube_url && (
              <a
                href={settings.youtube_url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/80 hover:border-brand-gold hover:text-brand-gold transition"
              >
                YouTube
              </a>
            )}
          </div>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-brand-gold mb-4">
            Navigation
          </h3>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li><Link to="/" className="hover:text-brand-gold transition">Home</Link></li>
            <li><Link to="/buy-cars" className="hover:text-brand-gold transition">Buy Cars</Link></li>
            <li><Link to="/sell-your-car" className="hover:text-brand-gold transition">Sell Your Car</Link></li>
            <li><Link to="/compare" className="hover:text-brand-gold transition">Compare Vehicles</Link></li>
            <li><Link to="/about" className="hover:text-brand-gold transition">About AV Motors</Link></li>
            <li><Link to="/contact" className="hover:text-brand-gold transition">Contact & Visit</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-brand-gold mb-4">
            Showroom Contact
          </h3>
          <ul className="space-y-3 text-sm text-white/80">
            <li className="flex items-start gap-2.5">
              <MapPin className="h-4 w-4 text-brand-gold shrink-0 mt-1" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-brand-gold shrink-0" />
              <a href={buildTelUrl(settings.phone)} className="hover:text-brand-gold transition">
                {settings.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-brand-gold shrink-0" />
              <a href={`mailto:${settings.email}`} className="hover:text-brand-gold transition">
                {settings.email}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 text-brand-gold shrink-0" />
              <span>{settings.business_hours}</span>
            </li>
          </ul>
        </div>

        <div className="space-y-4">
          <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-brand-gold">
            Direct Assistance
          </h3>
          <p className="text-sm text-white/75 leading-relaxed">
            Looking for a specific model, finance estimate, or inspection sheet? Chat directly with our showroom team.
          </p>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gold px-4 py-3 text-sm font-semibold text-brand-charcoal hover:bg-brand-goldHover transition"
          >
            <MessageCircle className="h-4 w-4" />
            Enquire on WhatsApp
          </a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-showroom py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {settings.business_name}. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/privacy-policy" className="hover:text-white transition">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-white transition">Terms & Conditions</Link>
            <Link to="/admin" className="hover:text-brand-gold transition">Owner Portal</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
