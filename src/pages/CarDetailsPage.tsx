import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileCheck2,
  Heart,
  Maximize2,
  MessageCircle,
  MessageSquareText,
  Phone,
  Scale,
  ShieldCheck,
  X,
} from 'lucide-react';
import { fetchVehicleBySlugOrId, fetchVehicles } from '../lib/api';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  formatINR,
  formatKm,
  getVehicleDisplayTitle,
} from '../lib/format';
import type { Vehicle } from '../types';
import { useStore } from '../context/StoreContext';
import { VehicleDetailSkeleton } from '../components/Skeletons';
import { EmiCalculator } from '../components/EmiCalculator';
import { TestDriveModal } from '../components/TestDriveModal';
import { EnquiryModal } from '../components/EnquiryModal';
import { VehicleCard } from '../components/VehicleCard';
import { SeoHead } from '../components/SeoHead';

export const CarDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const {
    settings,
    isFavourite,
    toggleFavourite,
    compareIds,
    toggleCompare,
    recordViewed,
  } = useStore();

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [similar, setSimilar] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [testDriveOpen, setTestDriveOpen] = useState(false);
  const [enquiryOpen, setEnquiryOpen] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    setError('');
    setActiveImageIdx(0);

    fetchVehicleBySlugOrId(slug)
      .then((car) => {
        if (!active) return;
        setVehicle(car);
        recordViewed(car.id);

        fetchVehicles({ bodyType: car.body_type, status: 'available', pageSize: 4 })
          .then((res) => {
            if (!active) return;
            setSimilar(res.items.filter((v) => v.id !== car.id).slice(0, 3));
          })
          .catch(() => {});
      })
      .catch((err: any) => {
        if (!active) return;
        setError(err?.message || 'Vehicle not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug, recordViewed]);

  useEffect(() => {
    if (!lightboxOpen || !vehicle?.images.length) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveImageIdx((i) => (i + 1) % vehicle.images.length);
      }
      if (e.key === 'ArrowLeft') {
        setActiveImageIdx((i) => (i - 1 + vehicle.images.length) % vehicle.images.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, vehicle]);

  if (loading) return <VehicleDetailSkeleton />;

  if (error || !vehicle) {
    return (
      <div className="container-showroom py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-brand-charcoal">Vehicle Not Found</h1>
        <p className="mt-2 text-sm text-brand-muted">
          This listing may have been removed or is no longer available.
        </p>
        <Link
          to="/buy-cars"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Inventory
        </Link>
      </div>
    );
  }

  const title = getVehicleDisplayTitle(vehicle);
  const images = vehicle.images.length
    ? vehicle.images
    : [{ id: 'fallback', vehicle_id: vehicle.id, image_url: '/images/cars/hyundai-creta.jpg', alt_text: title, is_primary: true, sort_order: 0 }];
  const activeImage = images[activeImageIdx] || images[0];
  const listingUrl = typeof window !== 'undefined' ? window.location.href : `/cars/${vehicle.slug}`;
  const isSold = vehicle.status === 'sold';
  const isReserved = vehicle.status === 'reserved';

  const whatsappMessage = `Hello ${settings.business_name}, I am interested in the ${title} listed at ${formatINR(
    vehicle.price
  )}.\nListing URL: ${listingUrl}\nPlease share availability and inspection details.`;

  const whatsappUrl = buildWhatsAppUrl(settings.whatsapp_number, whatsappMessage);
  const fav = isFavourite(vehicle.id);
  const compared = compareIds.includes(vehicle.id);

  const specs = [
    { label: 'Brand', value: vehicle.brand },
    { label: 'Model', value: vehicle.model },
    { label: 'Variant', value: vehicle.variant || 'Standard' },
    { label: 'Manufacturing Year', value: String(vehicle.manufacturing_year) },
    { label: 'Registration Year', value: String(vehicle.registration_year) },
    { label: 'Kilometres Driven', value: formatKm(vehicle.kilometres_driven) },
    { label: 'Fuel Type', value: vehicle.fuel_type },
    { label: 'Transmission', value: vehicle.transmission },
    { label: 'Ownership', value: vehicle.ownership },
    { label: 'Registration State', value: vehicle.registration_state },
    { label: 'Colour', value: vehicle.colour },
    { label: 'Body Type', value: vehicle.body_type },
    { label: 'Engine Capacity', value: vehicle.engine_capacity },
    { label: 'Insurance Validity', value: vehicle.insurance_validity },
  ];

  if (vehicle.registration_number) {
    specs.push({ label: 'Registration Number', value: vehicle.registration_number });
  }

  return (
    <div className="bg-brand-bg min-h-screen pb-20">
      <SeoHead
        title={`${title} — ${formatINR(vehicle.price)} | ${settings.business_name}`}
        description={`${title}, ${formatKm(vehicle.kilometres_driven)}, ${vehicle.fuel_type}, ${vehicle.transmission}. Inspected pre-owned car at ${settings.business_name}.`}
      />

      <div className="container-showroom pt-6 pb-4">
        <Link
          to="/buy-cars"
          className="inline-flex items-center gap-2 text-sm font-medium text-brand-muted hover:text-brand-charcoal transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to All Cars
        </Link>
      </div>

      <div className="container-showroom">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Left Column: Gallery + Description + Features + Inspection */}
          <div className="lg:col-span-7 space-y-6">
            {/* Image Gallery */}
            <div className="overflow-hidden rounded-2xl border border-brand-border bg-white p-3 shadow-card">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100">
                <img
                  src={activeImage.image_url}
                  alt={activeImage.alt_text || title}
                  className="h-full w-full object-cover cursor-zoom-in"
                  onClick={() => setLightboxOpen(true)}
                />

                <div className="absolute left-3 top-3 flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider shadow ${
                      isSold
                        ? 'bg-rose-600 text-white'
                        : isReserved
                        ? 'bg-amber-500 text-brand-charcoal'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {isSold ? 'SOLD' : isReserved ? 'RESERVED' : 'AVAILABLE'}
                  </span>
                  {vehicle.is_demo && (
                    <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-brand-charcoal">
                      Demo Listing
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setLightboxOpen(true)}
                  className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-xl bg-brand-charcoal/80 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm hover:bg-brand-charcoal transition"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                  Full Screen
                </button>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setActiveImageIdx((i) => (i - 1 + images.length) % images.length)
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-brand-charcoal shadow hover:bg-white"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-brand-charcoal shadow hover:bg-white"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="mt-3 grid grid-cols-4 sm:grid-cols-6 gap-2.5">
                  {images.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`aspect-[16/10] overflow-hidden rounded-lg border-2 transition ${
                        idx === activeImageIdx
                          ? 'border-brand-gold ring-2 ring-brand-gold/30'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img.image_url}
                        alt={img.alt_text || `${title} view ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Vehicle Description */}
            <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-card">
              <h2 className="font-display text-xl font-bold text-brand-charcoal mb-3">
                Vehicle Overview
              </h2>
              <p className="text-sm text-brand-text leading-relaxed whitespace-pre-line">
                {vehicle.description || 'Contact our showroom team for complete history and walkaround details.'}
              </p>
            </section>

            {/* Full Specifications Grid */}
            <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-card">
              <h2 className="font-display text-xl font-bold text-brand-charcoal mb-4">
                Vehicle Information & Specifications
              </h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3.5 text-sm">
                {specs.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between border-b border-brand-border/70 pb-2.5 gap-3"
                  >
                    <dt className="text-brand-muted">{item.label}</dt>
                    <dd className="font-semibold text-brand-charcoal text-right">{item.value}</dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Key Features */}
            {vehicle.features && vehicle.features.length > 0 && (
              <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-card">
                <h2 className="font-display text-xl font-bold text-brand-charcoal mb-4">
                  Key Features & Equipment
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {vehicle.features.map((feat) => (
                    <div
                      key={feat}
                      className="flex items-center gap-2 rounded-xl bg-brand-bg/70 px-3.5 py-2.5 text-sm font-medium text-brand-charcoal"
                    >
                      <CheckCircle2 className="h-4 w-4 text-brand-goldHover shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Documentation Status (only if verified) */}
            {vehicle.documentation_verified && (
              <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-6">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shrink-0">
                    <FileCheck2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-bold text-emerald-950">
                      Documentation Verified
                    </h2>
                    <p className="mt-1 text-sm text-emerald-900 leading-relaxed">
                      {vehicle.documentation_notes ||
                        'Registration Certificate, insurance validity, and ownership transfer documents have been verified by our showroom team.'}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Inspection Report (only if available) */}
            {vehicle.inspection_report && (
              <section className="rounded-2xl border border-brand-border bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <ClipboardCheck className="h-5 w-5 text-brand-goldHover" />
                    <h2 className="font-display text-xl font-bold text-brand-charcoal">
                      Showroom Inspection Summary
                    </h2>
                  </div>
                  <span className="rounded-full bg-brand-goldSoft px-3 py-1 text-xs font-bold text-brand-charcoal">
                    Score: {vehicle.inspection_report.score}
                  </span>
                </div>
                <p className="text-xs text-brand-muted mb-4">
                  {vehicle.inspection_report.status} • {vehicle.inspection_report.inspected_by} (
                  {vehicle.inspection_report.inspected_at})
                </p>
                {vehicle.inspection_report.notes && (
                  <p className="text-sm text-brand-text mb-4 leading-relaxed">
                    {vehicle.inspection_report.notes}
                  </p>
                )}
                {vehicle.inspection_report.checklist && (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {Object.entries(vehicle.inspection_report.checklist).map(([area, result]) => (
                      <div
                        key={area}
                        className="flex items-center justify-between rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                      >
                        <span className="text-brand-muted">{area}</span>
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <ShieldCheck className="h-4 w-4" />
                          {result}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </div>

          {/* Right Column: Sticky Pricing, CTAs & EMI Calculator */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-card space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-goldHover">
                    {vehicle.brand} • {vehicle.manufacturing_year}
                  </p>
                  <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-brand-charcoal">
                    {vehicle.model} {vehicle.variant}
                  </h1>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleCompare(vehicle.id)}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                      compared
                        ? 'border-brand-gold bg-brand-gold text-brand-charcoal'
                        : 'border-brand-border text-brand-charcoal hover:bg-brand-bg'
                    }`}
                    title="Compare vehicle"
                  >
                    <Scale className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFavourite(vehicle.id)}
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition ${
                      fav
                        ? 'border-rose-600 bg-rose-600 text-white'
                        : 'border-brand-border text-brand-charcoal hover:bg-brand-bg'
                    }`}
                    title="Save to favourites"
                  >
                    <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
                  </button>
                </div>
              </div>

              <div className="rounded-xl bg-brand-bg p-4">
                <p className="text-xs uppercase tracking-wider text-brand-muted">Asking Price</p>
                <div className="mt-1 flex items-baseline justify-between gap-2">
                  <p className="font-display text-3xl font-bold text-brand-charcoal">
                    {formatINR(vehicle.price)}
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase ${
                      isSold
                        ? 'bg-rose-100 text-rose-800'
                        : isReserved
                        ? 'bg-amber-100 text-amber-900'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {isSold ? 'SOLD' : isReserved ? 'RESERVED' : 'AVAILABLE'}
                  </span>
                </div>
                <p className="mt-1 text-xs text-brand-muted">
                  Includes dealership documentation verification. RTO transfer & insurance charges discussed transparently at showroom.
                </p>
              </div>

              {/* Primary CTA Buttons */}
              <div className="space-y-2.5">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#20BD5A] transition"
                >
                  <MessageCircle className="h-5 w-5 fill-current" />
                  Enquire on WhatsApp
                </a>

                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={buildTelUrl(settings.phone)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-border bg-white px-4 py-3 text-sm font-semibold text-brand-charcoal hover:bg-brand-bg transition"
                  >
                    <Phone className="h-4 w-4 text-brand-goldHover" />
                    Call Now
                  </a>
                  <button
                    type="button"
                    disabled={isSold}
                    onClick={() => setTestDriveOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-charcoal px-4 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight disabled:opacity-50 disabled:cursor-not-allowed transition"
                  >
                    <CalendarCheck className="h-4 w-4 text-brand-gold" />
                    {isSold ? 'Sold Out' : 'Book a Test Drive'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setEnquiryOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-gold bg-brand-goldSoft/60 px-5 py-3 text-sm font-semibold text-brand-charcoal hover:bg-brand-goldSoft transition"
                >
                  <MessageSquareText className="h-4 w-4 text-brand-goldHover" />
                  Request More Information
                </button>
              </div>
            </div>

            {!isSold && <EmiCalculator vehiclePrice={vehicle.price} />}
          </div>
        </div>

        {/* Similar Vehicles */}
        {similar.length > 0 && (
          <section className="mt-16 pt-12 border-t border-brand-border">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-bold text-brand-charcoal">
                Similar Vehicles You May Like
              </h2>
              <Link to="/buy-cars" className="text-sm font-semibold text-brand-goldHover hover:underline">
                View All Cars
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {similar.map((car) => (
                <VehicleCard key={car.id} vehicle={car} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Full screen vehicle gallery"
        >
          <button
            type="button"
            onClick={() => setLightboxOpen(false)}
            className="absolute right-5 top-5 rounded-full bg-white/10 p-2.5 text-white hover:bg-white/20"
            aria-label="Close full-screen viewer"
          >
            <X className="h-6 w-6" />
          </button>

          {images.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveImageIdx((i) => (i - 1 + images.length) % images.length)}
              className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
              aria-label="Previous photo"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}

          <div className="max-w-5xl max-h-[85vh] flex flex-col items-center">
            <img
              src={activeImage.image_url}
              alt={activeImage.alt_text || title}
              className="max-h-[78vh] w-auto rounded-xl object-contain"
            />
            <p className="mt-3 text-xs text-white/75">
              {activeImageIdx + 1} / {images.length} — {title}
            </p>
          </div>

          {images.length > 1 && (
            <button
              type="button"
              onClick={() => setActiveImageIdx((i) => (i + 1) % images.length)}
              className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
              aria-label="Next photo"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}
        </div>
      )}

      <TestDriveModal
        open={testDriveOpen}
        onClose={() => setTestDriveOpen(false)}
        vehicleId={vehicle.id}
        vehicleTitle={title}
      />
      <EnquiryModal
        open={enquiryOpen}
        onClose={() => setEnquiryOpen(false)}
        vehicleId={vehicle.id}
        vehicleTitle={title}
      />
    </div>
  );
};
