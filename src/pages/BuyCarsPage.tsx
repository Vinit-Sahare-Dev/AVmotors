import React, { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Car, ChevronLeft, ChevronRight, Heart, RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import { fetchVehicles } from '../lib/api';
import {
  BODY_TYPES,
  FUEL_TYPES,
  OWNERSHIP_TYPES,
  POPULAR_BRANDS,
  TRANSMISSION_TYPES,
  type Vehicle,
  type VehicleFilters,
} from '../types';
import { VehicleCard } from '../components/VehicleCard';
import { VehicleCardSkeleton } from '../components/Skeletons';
import { SeoHead } from '../components/SeoHead';
import { useStore } from '../context/StoreContext';

const PRICE_RANGES = [
  { label: 'Any Price', min: undefined, max: undefined },
  { label: 'Under ₹10 Lakh', min: undefined, max: 1000000 },
  { label: '₹10L – ₹15 Lakh', min: 1000000, max: 1500000 },
  { label: '₹15L – ₹25 Lakh', min: 1500000, max: 2500000 },
  { label: '₹25L – ₹40 Lakh', min: 2500000, max: 4000000 },
  { label: 'Above ₹40 Lakh', min: 4000000, max: undefined },
];

const YEAR_OPTIONS = [2024, 2023, 2022, 2021, 2020, 2019, 2018];
const KM_OPTIONS = [
  { label: 'Any Kilometres', value: undefined },
  { label: 'Under 20,000 km', value: 20000 },
  { label: 'Under 35,000 km', value: 35000 },
  { label: 'Under 50,000 km', value: 50000 },
  { label: 'Under 75,000 km', value: 75000 },
];

export const BuyCarsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { favourites } = useStore();

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [brand, setBrand] = useState(searchParams.get('brand') || 'all');
  const [priceRangeIdx, setPriceRangeIdx] = useState<number>(() => {
    const maxP = Number(searchParams.get('maxPrice'));
    if (!maxP) return 0;
    const match = PRICE_RANGES.findIndex((r) => r.max === maxP);
    return match >= 0 ? match : 0;
  });
  const [minYear, setMinYear] = useState<number | undefined>(() => {
    const y = Number(searchParams.get('minYear'));
    return y > 0 ? y : undefined;
  });
  const [maxKm, setMaxKm] = useState<number | undefined>(undefined);
  const [fuelType, setFuelType] = useState('all');
  const [transmission, setTransmission] = useState('all');
  const [ownership, setOwnership] = useState('all');
  const [bodyType, setBodyType] = useState('all');
  const [sort, setSort] = useState<VehicleFilters['sort']>('newest');
  const [onlyFavourites, setOnlyFavourites] = useState(searchParams.get('favourites') === '1');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const pageSize = 9;

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setBrand(searchParams.get('brand') || 'all');
    setOnlyFavourites(searchParams.get('favourites') === '1');
  }, [searchParams]);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const range = PRICE_RANGES[priceRangeIdx] || PRICE_RANGES[0];
      const res = await fetchVehicles({
        search: search.trim() || undefined,
        brand: brand !== 'all' ? brand : undefined,
        minPrice: range.min,
        maxPrice: range.max,
        minYear,
        maxKm,
        fuelType: fuelType !== 'all' ? fuelType : undefined,
        transmission: transmission !== 'all' ? transmission : undefined,
        ownership: ownership !== 'all' ? ownership : undefined,
        bodyType: bodyType !== 'all' ? bodyType : undefined,
        sort,
        page: onlyFavourites ? 1 : page,
        pageSize: onlyFavourites ? 50 : pageSize,
      });

      if (onlyFavourites) {
        const favItems = res.items.filter((v) => favourites.includes(v.id));
        setVehicles(favItems);
        setTotal(favItems.length);
      } else {
        setVehicles(res.items);
        setTotal(res.total);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load inventory.');
    } finally {
      setLoading(false);
    }
  }, [
    search,
    brand,
    priceRangeIdx,
    minYear,
    maxKm,
    fuelType,
    transmission,
    ownership,
    bodyType,
    sort,
    page,
    onlyFavourites,
    favourites,
  ]);

  useEffect(() => {
    loadInventory();
  }, [loadInventory]);

  const resetFilters = () => {
    setSearch('');
    setBrand('all');
    setPriceRangeIdx(0);
    setMinYear(undefined);
    setMaxKm(undefined);
    setFuelType('all');
    setTransmission('all');
    setOwnership('all');
    setBodyType('all');
    setSort('newest');
    setOnlyFavourites(false);
    setPage(1);
    setSearchParams({});
  };

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const filterFormContent = (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
          Brand
        </label>
        <select
          value={brand}
          onChange={(e) => {
            setBrand(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
        >
          <option value="all">All Brands</option>
          {POPULAR_BRANDS.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
          Price Range
        </label>
        <select
          value={priceRangeIdx}
          onChange={(e) => {
            setPriceRangeIdx(Number(e.target.value));
            setPage(1);
          }}
          className="w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
        >
          {PRICE_RANGES.map((r, i) => (
            <option key={r.label} value={i}>
              {r.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
          Manufacturing Year (From)
        </label>
        <select
          value={minYear || ''}
          onChange={(e) => {
            setMinYear(e.target.value ? Number(e.target.value) : undefined);
            setPage(1);
          }}
          className="w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
        >
          <option value="">Any Year</option>
          {YEAR_OPTIONS.map((y) => (
            <option key={y} value={y}>
              {y} & Newer
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
          Kilometres Driven
        </label>
        <select
          value={maxKm || ''}
          onChange={(e) => {
            setMaxKm(e.target.value ? Number(e.target.value) : undefined);
            setPage(1);
          }}
          className="w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
        >
          {KM_OPTIONS.map((k) => (
            <option key={k.label} value={k.value || ''}>
              {k.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
          Fuel Type
        </label>
        <select
          value={fuelType}
          onChange={(e) => {
            setFuelType(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
        >
          <option value="all">All Fuel Types</option>
          {FUEL_TYPES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
          Transmission
        </label>
        <select
          value={transmission}
          onChange={(e) => {
            setTransmission(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
        >
          <option value="all">All Transmissions</option>
          {TRANSMISSION_TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
          Ownership
        </label>
        <select
          value={ownership}
          onChange={(e) => {
            setOwnership(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
        >
          <option value="all">Any Ownership</option>
          {OWNERSHIP_TYPES.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-bold uppercase tracking-wider text-brand-muted mb-1.5">
          Body Type
        </label>
        <select
          value={bodyType}
          onChange={(e) => {
            setBodyType(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-brand-border bg-white px-3 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
        >
          <option value="all">All Body Types</option>
          {BODY_TYPES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={resetFilters}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-border bg-brand-bg px-4 py-2.5 text-sm font-semibold text-brand-charcoal hover:bg-slate-200 transition"
      >
        <RotateCcw className="h-4 w-4" />
        Reset All Filters
      </button>
    </div>
  );

  return (
    <div className="bg-brand-bg min-h-screen pb-20">
      <SeoHead
        title="Buy Pre-Owned Cars | AV MOTORS Showroom Inventory"
        description="Browse quality inspected pre-owned cars at AV Motors. Filter by brand, budget, manufacturing year, fuel type, transmission, and ownership."
      />

      {/* Page Header */}
      <div className="bg-brand-charcoal text-white py-12 border-b border-white/10">
        <div className="container-showroom">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
            Showroom Inventory
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold">
            Explore Quality Pre-Owned Cars
          </h1>
          <p className="mt-2 text-sm text-white/75 max-w-2xl">
            Filter by brand, budget, mileage, fuel type, or ownership to find the right drive for your family.
          </p>
        </div>
      </div>

      <div className="container-showroom pt-8">
        {/* Top Search & Sort Toolbar */}
        <div className="mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 rounded-2xl border border-brand-border bg-white p-4 shadow-card">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-brand-muted" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by brand, model, or variant..."
              aria-label="Search vehicles"
              className="h-11 w-full rounded-xl border border-brand-border bg-brand-bg/50 pl-10 pr-4 text-sm focus:border-brand-gold focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                setOnlyFavourites((v) => !v);
                setPage(1);
              }}
              className={`inline-flex h-11 items-center gap-2 rounded-xl border px-4 text-sm font-semibold transition ${
                onlyFavourites
                  ? 'border-rose-600 bg-rose-600 text-white'
                  : 'border-brand-border bg-white text-brand-charcoal hover:bg-brand-bg'
              }`}
            >
              <Heart className={`h-4 w-4 ${onlyFavourites ? 'fill-current' : ''}`} />
              Saved ({favourites.length})
            </button>

            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="lg:hidden inline-flex h-11 items-center gap-2 rounded-xl border border-brand-border bg-white px-4 text-sm font-semibold text-brand-charcoal"
            >
              <SlidersHorizontal className="h-4 w-4 text-brand-gold" />
              Filters
            </button>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as VehicleFilters['sort']);
                setPage(1);
              }}
              aria-label="Sort inventory"
              className="h-11 rounded-xl border border-brand-border bg-white px-3.5 text-sm font-medium text-brand-charcoal focus:border-brand-gold focus:outline-none"
            >
              <option value="newest">Sort: Newest Listings</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 items-start">
          {/* Desktop Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 rounded-2xl border border-brand-border bg-white p-6 shadow-card sticky top-24">
            <div className="flex items-center justify-between mb-5 pb-3 border-b border-brand-border">
              <h2 className="font-display text-base font-bold text-brand-charcoal flex items-center gap-2">
                <SlidersHorizontal className="h-4 w-4 text-brand-gold" />
                Refine Inventory
              </h2>
              <span className="text-xs font-medium text-brand-muted">{total} found</span>
            </div>
            {filterFormContent}
          </aside>

          {/* Mobile Filter Drawer */}
          {mobileFiltersOpen && (
            <div className="fixed inset-0 z-50 lg:hidden bg-brand-charcoal/70 backdrop-blur-sm flex justify-end">
              <div className="w-full max-w-sm bg-white h-full overflow-y-auto p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-brand-border">
                  <h2 className="font-display text-lg font-bold text-brand-charcoal">
                    Filter Vehicles
                  </h2>
                  <button
                    type="button"
                    onClick={() => setMobileFiltersOpen(false)}
                    className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-bg"
                    aria-label="Close filters"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                {filterFormContent}
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="mt-5 w-full rounded-xl bg-brand-charcoal py-3 text-sm font-semibold text-white"
                >
                  Show {total} Vehicles
                </button>
              </div>
            </div>
          )}

          {/* Inventory Grid */}
          <div className="lg:col-span-9">
            <div className="mb-4 flex items-center justify-between text-sm text-brand-muted">
              <span>
                Showing <strong className="text-brand-charcoal">{vehicles.length}</strong> of{' '}
                <strong className="text-brand-charcoal">{total}</strong> vehicles
              </span>
              {onlyFavourites && (
                <button
                  type="button"
                  onClick={() => setOnlyFavourites(false)}
                  className="text-xs font-semibold text-brand-goldHover hover:underline"
                >
                  Show all inventory
                </button>
              )}
            </div>

            {error && (
              <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 p-5 text-sm text-rose-800">
                {error}
              </div>
            )}

            {loading ? (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, idx) => (
                  <VehicleCardSkeleton key={idx} />
                ))}
              </div>
            ) : vehicles.length === 0 ? (
              <div className="rounded-2xl border border-brand-border bg-white p-12 text-center shadow-card">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-bg text-brand-muted">
                  <Car className="h-7 w-7" />
                </div>
                <h3 className="mt-4 font-display text-xl font-bold text-brand-charcoal">
                  {onlyFavourites ? 'No Saved Favourites Yet' : 'No Matching Vehicles Found'}
                </h3>
                <p className="mt-2 text-sm text-brand-muted max-w-md mx-auto">
                  {onlyFavourites
                    ? 'Tap the heart icon on any car card to save your favourite vehicles here.'
                    : 'Try adjusting your price range, year, or brand filters to see more pre-owned cars in our showroom.'}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-charcoal px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-charcoalLight"
                >
                  <RotateCcw className="h-4 w-4" />
                  Clear Filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {vehicles.map((car) => (
                    <VehicleCard key={car.id} vehicle={car} />
                  ))}
                </div>

                {/* Pagination */}
                {!onlyFavourites && totalPages > 1 && (
                  <div className="mt-10 flex items-center justify-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex h-10 items-center gap-1 rounded-xl border border-brand-border bg-white px-3.5 text-sm font-medium text-brand-charcoal disabled:opacity-40 hover:bg-brand-bg"
                    >
                      <ChevronLeft className="h-4 w-4" /> Prev
                    </button>
                    {Array.from({ length: totalPages }).map((_, idx) => {
                      const p = idx + 1;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPage(p)}
                          className={`h-10 w-10 rounded-xl text-sm font-semibold transition ${
                            page === p
                              ? 'bg-brand-charcoal text-white'
                              : 'border border-brand-border bg-white text-brand-charcoal hover:bg-brand-bg'
                          }`}
                        >
                          {p}
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      disabled={page >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex h-10 items-center gap-1 rounded-xl border border-brand-border bg-white px-3.5 text-sm font-medium text-brand-charcoal disabled:opacity-40 hover:bg-brand-bg"
                    >
                      Next <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
