import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CarFront,
  CheckCircle2,
  FileCheck2,
  Headset,
  IndianRupee,
  Quote,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { fetchTestimonials, fetchVehicles } from '../lib/api';
import { POPULAR_BRANDS, type Testimonial, type Vehicle } from '../types';
import { useStore } from '../context/StoreContext';
import { VehicleCard } from '../components/VehicleCard';
import { VehicleCardSkeleton } from '../components/Skeletons';
import { SeoHead } from '../components/SeoHead';

const BUDGET_OPTIONS = [
  { label: 'Any Budget', value: '' },
  { label: 'Under ₹10 Lakh', value: '1000000' },
  { label: 'Under ₹15 Lakh', value: '1500000' },
  { label: 'Under ₹20 Lakh', value: '2000000' },
  { label: 'Under ₹30 Lakh', value: '3000000' },
  { label: 'Under ₹50 Lakh', value: '5000000' },
];

export const HomePage: React.FC = () => {
  const navigate = useNavigate();
  const { settings, recentlyViewedIds } = useStore();
  const [featuredVehicles, setFeaturedVehicles] = useState<Vehicle[]>([]);
  const [recentVehicles, setRecentVehicles] = useState<Vehicle[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loadingFeatured, setLoadingFeatured] = useState(true);

  const [heroSearch, setHeroSearch] = useState('');
  const [heroBudget, setHeroBudget] = useState('');

  useEffect(() => {
    let active = true;
    setLoadingFeatured(true);
    Promise.all([
      fetchVehicles({ featured: true, status: 'available', pageSize: 6 }),
      fetchTestimonials(),
    ])
      .then(([vRes, tRes]) => {
        if (!active) return;
        setFeaturedVehicles(vRes.items.slice(0, 6));
        setTestimonials(tRes.filter((t) => t.is_published));
      })
      .catch(() => {
        // handled cleanly with empty fallback
      })
      .finally(() => {
        if (active) setLoadingFeatured(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!recentlyViewedIds.length) {
      setRecentVehicles([]);
      return;
    }
    fetchVehicles({ pageSize: 20 })
      .then((res) => {
        const byId = new Map(res.items.map((v) => [v.id, v]));
        const ordered = recentlyViewedIds
          .map((id) => byId.get(id))
          .filter((v): v is Vehicle => Boolean(v))
          .slice(0, 3);
        setRecentVehicles(ordered);
      })
      .catch(() => {});
  }, [recentlyViewedIds]);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (heroSearch.trim()) params.set('search', heroSearch.trim());
    if (heroBudget) params.set('maxPrice', heroBudget);
    navigate(`/buy-cars${params.toString() ? `?${params.toString()}` : ''}`);
  };

  const whyChooseItems = [
    {
      icon: ShieldCheck,
      title: 'Quality Inspected Vehicles',
      desc: 'Every showroom vehicle undergoes mechanical, chassis, and road-test checks before being listed.',
    },
    {
      icon: IndianRupee,
      title: 'Transparent Pricing',
      desc: 'Clear asking prices with upfront ownership, insurance, and service details—no surprise showroom add-ons.',
    },
    {
      icon: FileCheck2,
      title: 'Verified Documentation',
      desc: 'We verify Registration Certificate, insurance status, PUC, and ownership transfer readiness.',
    },
    {
      icon: Headset,
      title: 'Friendly Customer Support',
      desc: 'Dedicated showroom advisors help you compare models, review history, and plan financing comfortably.',
    },
    {
      icon: CalendarCheck,
      title: 'Easy Test-Drive Bookings',
      desc: 'Request a scheduled showroom test drive online for your preferred date and time slot.',
    },
  ];

  const howItWorks = [
    {
      step: '01',
      title: 'Browse available cars.',
      desc: 'Filter our curated inventory by brand, budget, fuel type, transmission, and ownership.',
    },
    {
      step: '02',
      title: 'Select your preferred vehicle.',
      desc: 'Review full specifications, high-resolution galleries, inspection notes, and EMI estimates.',
    },
    {
      step: '03',
      title: 'Contact our team.',
      desc: 'Connect instantly on WhatsApp, call our showroom, or send an online enquiry.',
    },
    {
      step: '04',
      title: 'Schedule a test drive.',
      desc: 'Book a convenient showroom visit and experience the vehicle on the road.',
    },
    {
      step: '05',
      title: 'Complete the purchase.',
      desc: 'Finalize documentation, RC transfer assistance, and drive home with confidence.',
    },
  ];

  return (
    <div>
      <SeoHead
        title={`${settings.business_name} — ${settings.tagline} | Quality Pre-Owned Cars`}
        description={`${settings.business_name}: ${settings.supporting_tagline} Browse inspected pre-owned cars, book test drives, or request an evaluation to sell your car.`}
      />

      {/* B. Hero Section */}
      <section className="relative overflow-hidden bg-brand-charcoal text-white">
        <div className="absolute inset-0">
          <img
            src="/images/hero-showroom.jpg"
            alt="AV Motors luxury pre-owned car showroom"
            className="h-full w-full object-cover object-center opacity-45"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-charcoal via-brand-charcoal/85 to-brand-charcoal/40" />
        </div>

        <div className="container-showroom relative py-16 sm:py-24 lg:py-28">
          <div className="max-w-2xl space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-charcoal/70 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              {settings.supporting_tagline}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight leading-[1.1]">
              {settings.tagline}
            </h1>

            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl">
              Discover handpicked, thoroughly inspected pre-owned automobiles backed by verified documentation, transparent pricing, and personalised showroom assistance.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/buy-cars"
                className="inline-flex items-center gap-2 rounded-xl bg-brand-gold px-6 py-3.5 text-sm font-bold text-brand-charcoal shadow-lg hover:bg-brand-goldHover transition"
              >
                Explore Cars
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/sell-your-car"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition"
              >
                Sell Your Car
              </Link>
            </div>
          </div>

          {/* Hero Search Bar */}
          <form
            onSubmit={handleHeroSearch}
            className="mt-10 max-w-4xl rounded-2xl border border-white/15 bg-white p-2.5 shadow-2xl"
          >
            <div className="grid gap-2.5 sm:grid-cols-12">
              <div className="relative sm:col-span-6">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
                <input
                  type="text"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  placeholder="Search brand or model (e.g. Creta, City, BMW)..."
                  aria-label="Search by brand or model"
                  className="h-12 w-full rounded-xl bg-brand-bg pl-10 pr-4 text-sm text-brand-charcoal placeholder:text-brand-muted focus:outline-none focus:ring-2 focus:ring-brand-gold"
                />
              </div>
              <div className="sm:col-span-3">
                <select
                  value={heroBudget}
                  onChange={(e) => setHeroBudget(e.target.value)}
                  aria-label="Select maximum budget"
                  className="h-12 w-full rounded-xl bg-brand-bg px-3.5 text-sm font-medium text-brand-charcoal focus:outline-none focus:ring-2 focus:ring-brand-gold"
                >
                  {BUDGET_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-3">
                <button
                  type="submit"
                  className="h-12 w-full rounded-xl bg-brand-charcoal text-sm font-semibold text-white hover:bg-brand-charcoalLight transition"
                >
                  Search Inventory
                </button>
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* C. Featured Cars */}
      <section className="py-16 sm:py-20 bg-brand-bg">
        <div className="container-showroom">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-goldHover">
                Showroom Highlights
              </p>
              <h2 className="mt-1.5 font-display text-3xl font-bold text-brand-charcoal">
                Featured Pre-Owned Cars
              </h2>
              <p className="mt-2 text-sm text-brand-muted max-w-xl">
                Handpicked automobiles ready for showroom inspection and scheduled test drives.
              </p>
            </div>
            <Link
              to="/buy-cars"
              className="inline-flex items-center gap-2 text-sm font-semibold text-brand-charcoal hover:text-brand-goldHover transition"
            >
              View All Inventory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingFeatured ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <VehicleCardSkeleton key={idx} />
              ))}
            </div>
          ) : featuredVehicles.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featuredVehicles.map((car) => (
                <VehicleCard key={car.id} vehicle={car} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-brand-border bg-white p-10 text-center">
              <p className="text-sm text-brand-muted">
                No featured vehicles are currently highlighted. Browse our full inventory to see available cars.
              </p>
              <Link
                to="/buy-cars"
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-brand-charcoal px-5 py-2.5 text-sm font-semibold text-white"
              >
                Browse All Cars
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Recently Viewed (if any) */}
      {recentVehicles.length > 0 && (
        <section className="py-12 bg-white border-t border-brand-border">
          <div className="container-showroom">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold text-brand-charcoal">
                Recently Viewed Vehicles
              </h2>
              <Link to="/buy-cars" className="text-sm font-semibold text-brand-goldHover hover:underline">
                Explore more
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recentVehicles.map((car) => (
                <VehicleCard key={car.id} vehicle={car} showFeaturedBadge={false} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* D. Browse by Brand */}
      <section className="py-16 bg-white border-y border-brand-border">
        <div className="container-showroom">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-goldHover">
              Trusted Marques
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-brand-charcoal">
              Browse by Brand
            </h2>
            <p className="mt-2 text-sm text-brand-muted">
              Select a manufacturer to explore available pre-owned models in our showroom.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
            {POPULAR_BRANDS.map((brand) => (
              <Link
                key={brand}
                to={`/buy-cars?brand=${encodeURIComponent(brand)}`}
                className="group flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-brand-border bg-brand-bg/50 px-4 py-5 text-center transition hover:border-brand-gold hover:bg-white hover:shadow-card"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-charcoal text-xs font-display font-bold text-brand-gold group-hover:scale-105 transition">
                  {brand
                    .split(/[\s-]+/)
                    .map((w) => w[0])
                    .join('')
                    .slice(0, 2)
                    .toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-brand-charcoal group-hover:text-brand-goldHover">
                  {brand}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* E. Why Choose AV Motors? */}
      <section className="py-16 sm:py-20 bg-brand-bg">
        <div className="container-showroom">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-goldHover">
              The AV Motors Standard
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-brand-charcoal">
              Why Choose AV Motors?
            </h2>
            <p className="mt-2 text-sm text-brand-muted">
              We focus on verified vehicle condition, clear documentation, and respectful customer service over high-pressure sales.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {whyChooseItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-brand-border bg-white p-6 shadow-card"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-charcoal text-brand-gold mb-4">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-lg font-bold text-brand-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm text-brand-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}

            <div className="rounded-2xl border border-brand-gold/40 bg-brand-charcoal p-6 text-white flex flex-col justify-between shadow-card">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-gold">
                  <BadgeCheck className="h-4 w-4" /> Visit Our Showroom
                </div>
                <h3 className="mt-3 font-display text-xl font-bold">
                  See Every Paper & Service Record Upfront
                </h3>
                <p className="mt-2 text-sm text-white/75 leading-relaxed">
                  Book a test drive or inspect the car with our technical team at {settings.city}.
                </p>
              </div>
              <Link
                to="/contact"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-gold hover:underline"
              >
                Plan a Showroom Visit <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* F. How It Works */}
      <section className="py-16 sm:py-20 bg-white border-y border-brand-border">
        <div className="container-showroom">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-goldHover">
              Simple 5-Step Journey
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-bold text-brand-charcoal">
              How It Works
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-5">
            {howItWorks.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-brand-border bg-brand-bg/60 p-5"
              >
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-brand-charcoal font-display text-xs font-bold text-brand-gold">
                  {item.step}
                </span>
                <h3 className="mt-4 font-display text-base font-bold text-brand-charcoal">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs text-brand-muted leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* G. Customer Testimonials */}
      {testimonials.length > 0 && (
        <section className="py-16 sm:py-20 bg-brand-bg">
          <div className="container-showroom">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-goldHover">
                  Client Experiences
                </p>
                <h2 className="mt-1.5 font-display text-3xl font-bold text-brand-charcoal">
                  Customer Testimonials
                </h2>
              </div>
              <span className="text-xs text-brand-muted">
                {testimonials.some((t) => t.is_demo)
                  ? 'Sample demonstration testimonials shown for preview'
                  : 'Verified AV Motors customers'}
              </span>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {testimonials.map((t) => (
                <article
                  key={t.id}
                  className="flex flex-col justify-between rounded-2xl border border-brand-border bg-white p-6 shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-0.5 text-brand-gold">
                        {Array.from({ length: t.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                      <Quote className="h-5 w-5 text-brand-gold/50" />
                    </div>
                    <p className="text-sm text-brand-text leading-relaxed">“{t.quote}”</p>
                  </div>

                  <div className="mt-5 border-t border-brand-border pt-4 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-brand-charcoal">{t.customer_name}</p>
                      <p className="text-xs text-brand-muted">
                        {t.vehicle_purchased} • {t.city}
                      </p>
                    </div>
                    {t.is_demo && (
                      <span className="rounded-full bg-brand-bg px-2 py-0.5 text-[10px] font-semibold uppercase text-brand-muted">
                        Demo
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* H. Sell Your Car Promotional Banner */}
      <section className="py-16 bg-white">
        <div className="container-showroom">
          <div className="overflow-hidden rounded-3xl bg-brand-charcoal text-white shadow-xl">
            <div className="grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-brand-gold">
                  <CarFront className="h-4 w-4" /> Sell With Confidence
                </div>
                <h2 className="font-display text-3xl sm:text-4xl font-bold leading-tight">
                  Planning to Upgrade or Sell Your Current Car?
                </h2>
                <p className="text-sm sm:text-base text-white/80 max-w-2xl leading-relaxed">
                  Share your car details and photographs online. Our evaluation team reviews every submission personally and schedules a physical inspection before presenting a transparent offer.
                </p>
                <div className="flex flex-wrap gap-4 pt-1 text-xs text-white/80">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-gold" /> Personal showroom evaluation
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-brand-gold" /> RC & loan closure guidance
                  </span>
                </div>
              </div>
              <div className="lg:col-span-4 flex lg:justify-end">
                <Link
                  to="/sell-your-car"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-gold px-7 py-4 text-sm font-bold text-brand-charcoal hover:bg-brand-goldHover transition w-full sm:w-auto"
                >
                  Submit Your Car Details
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
