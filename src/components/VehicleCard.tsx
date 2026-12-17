import React from 'react';
import { Link } from 'react-router-dom';
import { Fuel, Gauge, Heart, Scale, Settings2, ShieldCheck, Star, UserCheck } from 'lucide-react';
import type { Vehicle } from '../types';
import { formatINR, formatKm, getPrimaryImage } from '../lib/format';
import { useStore } from '../context/StoreContext';

interface VehicleCardProps {
  vehicle: Vehicle;
  showFeaturedBadge?: boolean;
}

export const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, showFeaturedBadge = true }) => {
  const { isFavourite, toggleFavourite, compareIds, toggleCompare } = useStore();
  const fav = isFavourite(vehicle.id);
  const compared = compareIds.includes(vehicle.id);
  const isSold = vehicle.status === 'sold';
  const isReserved = vehicle.status === 'reserved';

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-brand-border bg-white shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-cardHover">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
        <Link to={`/cars/${vehicle.slug}`} className="block h-full w-full">
          <img
            src={getPrimaryImage(vehicle.images)}
            alt={`${vehicle.manufacturing_year} ${vehicle.brand} ${vehicle.model}`}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 ${
              isSold ? 'grayscale-[35%] opacity-90' : ''
            }`}
          />
        </Link>

        {/* Top Badges */}
        <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
          {showFeaturedBadge && vehicle.featured && !isSold && (
            <span className="inline-flex items-center gap-1 rounded-full bg-brand-gold px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-charcoal shadow-sm">
              <Star className="h-3 w-3 fill-current" /> Featured
            </span>
          )}
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide shadow-sm ${
              isSold
                ? 'bg-rose-600 text-white'
                : isReserved
                ? 'bg-amber-500 text-brand-charcoal'
                : 'bg-brand-charcoal/90 text-white'
            }`}
          >
            {isSold ? 'SOLD' : isReserved ? 'RESERVED' : 'AVAILABLE'}
          </span>
          {vehicle.is_demo && (
            <span className="inline-flex items-center rounded-full bg-white/90 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-brand-charcoal backdrop-blur-sm">
              Demo
            </span>
          )}
        </div>

        {/* Favourite & Compare Buttons */}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleCompare(vehicle.id)}
            title={compared ? 'Remove from comparison' : 'Compare this car'}
            aria-label={compared ? 'Remove from comparison' : 'Compare this car'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition shadow-sm ${
              compared
                ? 'bg-brand-gold text-brand-charcoal'
                : 'bg-white/90 text-brand-charcoal hover:bg-white'
            }`}
          >
            <Scale className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => toggleFavourite(vehicle.id)}
            title={fav ? 'Remove from favourites' : 'Add to favourites'}
            aria-label={fav ? 'Remove from favourites' : 'Add to favourites'}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full backdrop-blur-md transition shadow-sm ${
              fav
                ? 'bg-rose-600 text-white'
                : 'bg-white/90 text-brand-charcoal hover:bg-white'
            }`}
          >
            <Heart className={`h-4 w-4 ${fav ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom verification pill */}
        {vehicle.documentation_verified && (
          <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-full bg-brand-charcoal/85 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
            <ShieldCheck className="h-3.5 w-3.5 text-brand-gold" />
            Verified Docs
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
              {vehicle.brand} • {vehicle.manufacturing_year}
            </p>
            <Link to={`/cars/${vehicle.slug}`}>
              <h3 className="mt-1 font-display text-lg font-bold text-brand-charcoal group-hover:text-brand-goldHover transition-colors line-clamp-1">
                {vehicle.model} {vehicle.variant}
              </h3>
            </Link>
          </div>
        </div>

        <div className="mt-3 flex items-baseline justify-between">
          <p className="font-display text-2xl font-bold text-brand-charcoal">
            {formatINR(vehicle.price)}
          </p>
          <span className="text-xs text-brand-muted">{vehicle.registration_state}</span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-y-2.5 gap-x-3 border-t border-brand-border pt-4 text-xs font-medium text-brand-muted">
          <div className="flex items-center gap-1.5">
            <Gauge className="h-3.5 w-3.5 text-brand-gold shrink-0" />
            <span>{formatKm(vehicle.kilometres_driven)}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Fuel className="h-3.5 w-3.5 text-brand-gold shrink-0" />
            <span>{vehicle.fuel_type}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Settings2 className="h-3.5 w-3.5 text-brand-gold shrink-0" />
            <span>{vehicle.transmission}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 text-brand-gold shrink-0" />
            <span>{vehicle.ownership}</span>
          </div>
        </div>

        <div className="mt-5 pt-1">
          <Link
            to={`/cars/${vehicle.slug}`}
            className={`inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
              isSold
                ? 'border border-brand-border bg-brand-bg text-brand-charcoal hover:bg-slate-200'
                : 'bg-brand-charcoal text-white hover:bg-brand-charcoalLight'
            }`}
          >
            {isSold ? 'View Sold Listing' : 'View Details'}
          </Link>
        </div>
      </div>
    </article>
  );
};
