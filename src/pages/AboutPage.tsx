import React from 'react';
import { Link } from 'react-router-dom';
import { Award, CheckCircle2, FileCheck2, Handshake, ShieldCheck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { SeoHead } from '../components/SeoHead';

export const AboutPage: React.FC = () => {
  const { settings } = useStore();

  return (
    <div className="bg-brand-bg min-h-screen pb-20">
      <SeoHead
        title={`About Us | ${settings.business_name}`}
        description={`Learn about ${settings.business_name} — ${settings.supporting_tagline} Our showroom philosophy, inspection discipline, and customer-first approach.`}
      />

      <section className="bg-brand-charcoal text-white py-14 sm:py-20">
        <div className="container-showroom max-w-4xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
            About {settings.business_name}
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-5xl font-bold leading-tight">
            {settings.supporting_tagline}
          </h1>
          <p className="mt-4 text-base text-white/80 leading-relaxed">
            {settings.business_name} was founded to bring showroom dignity, mechanical clarity, and transparent paperwork to pre-owned car buying in India. We curate well-maintained vehicles and walk every buyer through inspection findings and documentation before any commitment.
          </p>
        </div>
      </section>

      <section className="container-showroom py-14">
        <div className="grid gap-8 md:grid-cols-3">
          <div className="rounded-2xl border border-brand-border bg-white p-7 shadow-card">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-charcoal text-brand-gold mb-4">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-brand-charcoal">
              Inspected Inventory Only
            </h2>
            <p className="mt-2 text-sm text-brand-muted leading-relaxed">
              Every car enters our showroom floor only after mechanical checks, diagnostic scans, and a road test by our technicians.
            </p>
          </div>

          <div className="rounded-2xl border border-brand-border bg-white p-7 shadow-card">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-charcoal text-brand-gold mb-4">
              <FileCheck2 className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-brand-charcoal">
              Clear Paperwork & RC Support
            </h2>
            <p className="mt-2 text-sm text-brand-muted leading-relaxed">
              We verify registration certificates, insurance validity, hypothecation status, and assist through ownership transfer.
            </p>
          </div>

          <div className="rounded-2xl border border-brand-border bg-white p-7 shadow-card">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-charcoal text-brand-gold mb-4">
              <Handshake className="h-6 w-6" />
            </div>
            <h2 className="font-display text-xl font-bold text-brand-charcoal">
              Respectful Showroom Experience
            </h2>
            <p className="mt-2 text-sm text-brand-muted leading-relaxed">
              No hidden dealer surprises or rushed decisions. Take a scheduled test drive, compare models, and consult our advisors openly.
            </p>
          </div>
        </div>

        <div className="mt-12 rounded-3xl border border-brand-border bg-white p-8 sm:p-10 shadow-card grid gap-8 lg:grid-cols-12 items-center">
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-goldHover">
              <Award className="h-4 w-4" /> Our Showroom Promise
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-brand-charcoal">
              Built on Long-Term Trust, Not One-Time Transactions
            </h2>
            <p className="text-sm text-brand-muted leading-relaxed">
              Whether you are purchasing your first hatchback, upgrading to a family SUV, or looking for a pre-owned luxury sedan, {settings.business_name} focuses on honest representation of every vehicle&apos;s condition, ownership history, and pricing.
            </p>
            <ul className="space-y-2 text-sm text-brand-charcoal pt-2">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-goldHover" />
                Transparent asking price displayed on every listing
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-goldHover" />
                Admin-controlled registration privacy until showroom inspection
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-brand-goldHover" />
                Dedicated test-drive appointments and WhatsApp assistance
              </li>
            </ul>
          </div>
          <div className="lg:col-span-5 flex flex-col gap-3">
            <Link
              to="/buy-cars"
              className="inline-flex items-center justify-center rounded-xl bg-brand-charcoal px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-charcoalLight transition"
            >
              Browse Available Cars
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center rounded-xl border border-brand-border bg-brand-bg px-6 py-3.5 text-sm font-semibold text-brand-charcoal hover:bg-slate-200 transition"
            >
              Visit {settings.city} Showroom
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
