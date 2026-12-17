import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Scale, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { fetchVehicles } from '../lib/api';
import { formatINR, formatKm, getPrimaryImage } from '../lib/format';
import type { Vehicle } from '../types';
import { SeoHead } from '../components/SeoHead';

export const ComparePage: React.FC = () => {
  const { compareIds, toggleCompare, clearCompare, settings } = useStore();
  const [cars, setCars] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!compareIds.length) {
      setCars([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    fetchVehicles({ pageSize: 50 })
      .then((res) => {
        const byId = new Map(res.items.map((v) => [v.id, v]));
        setCars(compareIds.map((id) => byId.get(id)).filter((v): v is Vehicle => Boolean(v)));
      })
      .finally(() => setLoading(false));
  }, [compareIds]);

  const rows: { label: string; getValue: (v: Vehicle) => string }[] = [
    { label: 'Asking Price', getValue: (v) => formatINR(v.price) },
    { label: 'Status', getValue: (v) => v.status.toUpperCase() },
    { label: 'Manufacturing Year', getValue: (v) => String(v.manufacturing_year) },
    { label: 'Registration Year', getValue: (v) => String(v.registration_year) },
    { label: 'Kilometres Driven', getValue: (v) => formatKm(v.kilometres_driven) },
    { label: 'Fuel Type', getValue: (v) => v.fuel_type },
    { label: 'Transmission', getValue: (v) => v.transmission },
    { label: 'Ownership', getValue: (v) => v.ownership },
    { label: 'Body Type', getValue: (v) => v.body_type },
    { label: 'Engine Capacity', getValue: (v) => v.engine_capacity },
    { label: 'Colour', getValue: (v) => v.colour },
    { label: 'Registration State', getValue: (v) => v.registration_state },
    { label: 'Insurance', getValue: (v) => v.insurance_validity },
    { label: 'Documentation', getValue: (v) => (v.documentation_verified ? 'Verified' : 'Standard') },
  ];

  return (
    <div className="bg-brand-bg min-h-screen pb-20">
      <SeoHead
        title={`Compare Vehicles | ${settings.business_name}`}
        description="Compare pre-owned cars side by side at AV Motors by price, year, mileage, fuel, transmission, and ownership."
      />

      <div className="bg-brand-charcoal text-white py-12">
        <div className="container-showroom flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
              Side-by-Side Comparison
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-bold">Compare Vehicles</h1>
          </div>
          {cars.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-semibold text-white hover:bg-white/10"
            >
              <Trash2 className="h-4 w-4" /> Clear All
            </button>
          )}
        </div>
      </div>

      <div className="container-showroom pt-10">
        {loading ? (
          <div className="rounded-2xl bg-white p-10 text-center text-sm text-brand-muted">
            Loading comparison...
          </div>
        ) : cars.length === 0 ? (
          <div className="rounded-2xl border border-brand-border bg-white p-12 text-center shadow-card">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-bg text-brand-muted">
              <Scale className="h-7 w-7" />
            </div>
            <h2 className="mt-4 font-display text-xl font-bold text-brand-charcoal">
              No Cars Selected for Comparison
            </h2>
            <p className="mt-2 text-sm text-brand-muted max-w-md mx-auto">
              Select the scale icon on up to 3 vehicles in our inventory to compare specifications side by side.
            </p>
            <Link
              to="/buy-cars"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-charcoal px-6 py-3 text-sm font-semibold text-white"
            >
              <ArrowLeft className="h-4 w-4" /> Browse Cars
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-brand-border bg-white shadow-card">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-border">
                  <th className="w-48 p-5 align-top font-display text-sm font-bold text-brand-muted">
                    Vehicle
                  </th>
                  {cars.map((car) => (
                    <th key={car.id} className="p-5 align-top min-w-[220px]">
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => toggleCompare(car.id)}
                          aria-label={`Remove ${car.brand} ${car.model}`}
                          className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white hover:bg-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <Link to={`/cars/${car.slug}`}>
                          <img
                            src={getPrimaryImage(car.images)}
                            alt={`${car.brand} ${car.model}`}
                            className="aspect-[16/10] w-full rounded-xl object-cover"
                          />
                        </Link>
                        <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand-goldHover">
                          {car.brand}
                        </p>
                        <Link
                          to={`/cars/${car.slug}`}
                          className="font-display text-base font-bold text-brand-charcoal hover:underline"
                        >
                          {car.manufacturing_year} {car.model} {car.variant}
                        </Link>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-brand-border">
                {rows.map((row) => (
                  <tr key={row.label} className="hover:bg-brand-bg/40">
                    <td className="p-4 font-semibold text-brand-muted">{row.label}</td>
                    {cars.map((car) => (
                      <td key={car.id} className="p-4 font-semibold text-brand-charcoal">
                        {row.getValue(car)}
                      </td>
                    ))}
                  </tr>
                ))}
                <tr>
                  <td className="p-4" />
                  {cars.map((car) => (
                    <td key={car.id} className="p-4">
                      <Link
                        to={`/cars/${car.slug}`}
                        className="inline-flex w-full items-center justify-center rounded-xl bg-brand-charcoal px-4 py-2.5 text-xs font-semibold text-white hover:bg-brand-charcoalLight"
                      >
                        View Details
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
