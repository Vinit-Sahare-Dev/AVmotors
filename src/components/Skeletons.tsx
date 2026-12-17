import React from 'react';

export const VehicleCardSkeleton: React.FC = () => (
  <div className="overflow-hidden rounded-2xl border border-brand-border bg-white shadow-card animate-pulse">
    <div className="aspect-[16/10] w-full bg-slate-200" />
    <div className="p-5 space-y-4">
      <div className="space-y-2">
        <div className="h-3 w-20 rounded bg-slate-200" />
        <div className="h-5 w-3/4 rounded bg-slate-200" />
      </div>
      <div className="h-7 w-1/2 rounded bg-slate-200" />
      <div className="grid grid-cols-2 gap-2 pt-2">
        <div className="h-4 rounded bg-slate-100" />
        <div className="h-4 rounded bg-slate-100" />
        <div className="h-4 rounded bg-slate-100" />
        <div className="h-4 rounded bg-slate-100" />
      </div>
      <div className="h-11 w-full rounded-xl bg-slate-200" />
    </div>
  </div>
);

export const VehicleDetailSkeleton: React.FC = () => (
  <div className="container-showroom py-10 animate-pulse space-y-8">
    <div className="h-5 w-48 rounded bg-slate-200" />
    <div className="grid gap-8 lg:grid-cols-12">
      <div className="lg:col-span-7 space-y-4">
        <div className="aspect-[16/10] rounded-2xl bg-slate-200" />
        <div className="grid grid-cols-4 gap-3">
          <div className="h-20 rounded-xl bg-slate-200" />
          <div className="h-20 rounded-xl bg-slate-200" />
          <div className="h-20 rounded-xl bg-slate-200" />
          <div className="h-20 rounded-xl bg-slate-200" />
        </div>
      </div>
      <div className="lg:col-span-5 space-y-4">
        <div className="h-8 w-3/4 rounded bg-slate-200" />
        <div className="h-10 w-1/2 rounded bg-slate-200" />
        <div className="h-48 rounded-2xl bg-slate-200" />
        <div className="h-12 rounded-xl bg-slate-200" />
      </div>
    </div>
  </div>
);
