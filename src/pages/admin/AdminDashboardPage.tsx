import React, { useCallback, useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import {
  CalendarCheck,
  Car,
  CarFront,
  CheckCircle2,
  Edit3,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MessageSquare,
  Plus,
  Settings,
  Star,
  Trash2,
} from 'lucide-react';
import {
  deleteEnquiry,
  deleteVehicle,
  fetchAdminOverview,
  fetchEnquiries,
  fetchSellCarRequests,
  fetchTestDrives,
  fetchVehicles,
  updateEnquiry,
  updateSellCarRequest,
  updateSiteSettings,
  updateTestDrive,
  updateVehicle,
} from '../../lib/api';
import type {
  AdminOverview,
  Enquiry,
  EnquiryStatus,
  SellCarRequest,
  SellRequestStatus,
  SiteSettings,
  TestDriveBooking,
  TestDriveStatus,
  Vehicle,
  VehicleStatus,
} from '../../types';
import { formatINR, formatKm, getPrimaryImage } from '../../lib/format';
import { useStore } from '../../context/StoreContext';
import { BrandLogo } from '../../components/BrandLogo';
import { SeoHead } from '../../components/SeoHead';
import { VehicleFormModal } from './VehicleFormModal';

type AdminTab = 'overview' | 'vehicles' | 'enquiries' | 'test-drives' | 'sell-requests' | 'settings';

export const AdminDashboardPage: React.FC = () => {
  const { admin, adminLoading, logoutAdmin, settings, refreshSettings, notify } = useStore();
  const [tab, setTab] = useState<AdminTab>('overview');

  const [overview, setOverview] = useState<AdminOverview | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [testDrives, setTestDrives] = useState<TestDriveBooking[]>([]);
  const [sellRequests, setSellRequests] = useState<SellCarRequest[]>([]);
  const [settingsForm, setSettingsForm] = useState<SiteSettings>(settings);

  const [loadingData, setLoadingData] = useState(true);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null | undefined>(undefined);
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const loadAll = useCallback(async () => {
    if (!admin) return;
    setLoadingData(true);
    try {
      const [ov, vRes, eRes, tdRes, scRes] = await Promise.all([
        fetchAdminOverview(),
        fetchVehicles({ includeDrafts: true, pageSize: 50, sort: 'newest' }),
        fetchEnquiries(),
        fetchTestDrives(),
        fetchSellCarRequests(),
      ]);
      setOverview(ov);
      setVehicles(vRes.items);
      setEnquiries(eRes);
      setTestDrives(tdRes);
      setSellRequests(scRes);
    } catch (err: any) {
      notify('error', err?.message || 'Failed to load dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, [admin, notify]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  if (adminLoading) {
    return (
      <div className="min-h-screen bg-brand-bg flex items-center justify-center text-sm text-brand-muted">
        Verifying admin session...
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/admin/login" replace />;
  }

  const handleToggleFeatured = async (car: Vehicle) => {
    try {
      await updateVehicle(car.id, { featured: !car.featured });
      notify('success', `${car.brand} ${car.model} ${!car.featured ? 'featured' : 'unfeatured'}.`);
      loadAll();
    } catch (err: any) {
      notify('error', err?.message || 'Update failed.');
    }
  };

  const handleStatusChange = async (car: Vehicle, nextStatus: VehicleStatus) => {
    try {
      await updateVehicle(car.id, { status: nextStatus });
      notify('success', `Marked ${car.brand} ${car.model} as ${nextStatus.toUpperCase()}.`);
      loadAll();
    } catch (err: any) {
      notify('error', err?.message || 'Failed to update status.');
    }
  };

  const handleDeleteVehicle = async (car: Vehicle) => {
    if (!window.confirm(`Delete ${car.manufacturing_year} ${car.brand} ${car.model}? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteVehicle(car.id);
      notify('success', 'Vehicle deleted.');
      loadAll();
    } catch (err: any) {
      notify('error', err?.message || 'Delete failed.');
    }
  };

  const handleUpdateEnquiry = async (id: string, patch: { status?: EnquiryStatus; internal_notes?: string }) => {
    try {
      const updated = await updateEnquiry(id, patch);
      setEnquiries((prev) => prev.map((e) => (e.id === id ? updated : e)));
      notify('success', 'Enquiry updated.');
      fetchAdminOverview().then(setOverview).catch(() => {});
    } catch (err: any) {
      notify('error', err?.message || 'Failed to update enquiry.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!window.confirm('Delete this customer enquiry?')) return;
    try {
      await deleteEnquiry(id);
      setEnquiries((prev) => prev.filter((e) => e.id !== id));
      notify('info', 'Enquiry deleted.');
      fetchAdminOverview().then(setOverview).catch(() => {});
    } catch (err: any) {
      notify('error', err?.message || 'Delete failed.');
    }
  };

  const handleUpdateTestDrive = async (
    id: string,
    patch: { status?: TestDriveStatus; internal_notes?: string }
  ) => {
    try {
      const updated = await updateTestDrive(id, patch);
      setTestDrives((prev) => prev.map((t) => (t.id === id ? updated : t)));
      notify('success', 'Test-drive booking updated.');
      fetchAdminOverview().then(setOverview).catch(() => {});
    } catch (err: any) {
      notify('error', err?.message || 'Update failed.');
    }
  };

  const handleUpdateSellRequest = async (
    id: string,
    patch: { status?: SellRequestStatus; internal_notes?: string }
  ) => {
    try {
      const updated = await updateSellCarRequest(id, patch);
      setSellRequests((prev) => prev.map((s) => (s.id === id ? updated : s)));
      notify('success', 'Sell-car request updated.');
      fetchAdminOverview().then(setOverview).catch(() => {});
    } catch (err: any) {
      notify('error', err?.message || 'Update failed.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSiteSettings(settingsForm);
      await refreshSettings();
      notify('success', 'Showroom site settings saved.');
    } catch (err: any) {
      notify('error', err?.message || 'Failed to save settings.');
    }
  };

  const navTabs: { id: AdminTab; label: string; icon: React.ComponentType<any>; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'vehicles', label: 'Vehicles', icon: Car, badge: overview?.total_vehicles },
    { id: 'enquiries', label: 'Enquiries', icon: MessageSquare, badge: overview?.pending_enquiries },
    { id: 'test-drives', label: 'Test Drives', icon: CalendarCheck, badge: overview?.pending_test_drives },
    { id: 'sell-requests', label: 'Sell Requests', icon: CarFront, badge: overview?.pending_sell_requests },
    { id: 'settings', label: 'Site Settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-brand-bg">
      <SeoHead title="Admin Dashboard | AV MOTORS" />

      {/* Admin Top Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-brand-charcoal text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <BrandLogo variant="light" />
            <span className="hidden sm:inline-block rounded-full bg-brand-gold/20 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-brand-gold">
              Admin ({admin.role})
            </span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-white/85 hover:bg-white/10"
            >
              View Site <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <button
              type="button"
              onClick={logoutAdmin}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-rose-600 transition"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto border-t border-white/10 py-2">
          {navTabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition ${
                  active
                    ? 'bg-brand-gold text-brand-charcoal'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                      active ? 'bg-brand-charcoal text-white' : 'bg-white/15 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
        {loadingData && !overview ? (
          <div className="rounded-2xl bg-white p-10 text-center text-sm text-brand-muted">
            Loading dealership workspace...
          </div>
        ) : (
          <>
            {/* OVERVIEW TAB */}
            {tab === 'overview' && overview && (
              <div className="space-y-8">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-brand-charcoal">
                      Welcome, {admin.full_name}
                    </h1>
                    <p className="text-sm text-brand-muted">
                      Live dealership summary across inventory, enquiries, test drives, and seller submissions.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTab('vehicles');
                      setEditingVehicle(null);
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight"
                  >
                    <Plus className="h-4 w-4 text-brand-gold" /> Add New Vehicle
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Total Vehicles', value: overview.total_vehicles, sub: 'In catalog' },
                    { label: 'Available Vehicles', value: overview.available_vehicles, sub: 'Ready for sale' },
                    { label: 'Sold Vehicles', value: overview.sold_vehicles, sub: 'Completed deals' },
                    { label: 'Featured Vehicles', value: overview.featured_vehicles, sub: 'Shown on homepage' },
                    { label: 'Total Enquiries', value: overview.total_enquiries, sub: 'All channels' },
                    { label: 'Pending Enquiries', value: overview.pending_enquiries, sub: 'Needs callback' },
                    { label: 'Test-Drive Requests', value: overview.test_drive_requests, sub: `${overview.pending_test_drives} pending approval` },
                    { label: 'Car-Selling Requests', value: overview.sell_car_requests, sub: `${overview.pending_sell_requests} awaiting review` },
                  ].map((kpi) => (
                    <div
                      key={kpi.label}
                      className="rounded-2xl border border-brand-border bg-white p-5 shadow-card"
                    >
                      <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                        {kpi.label}
                      </p>
                      <p className="mt-2 font-display text-3xl font-bold text-brand-charcoal">
                        {kpi.value}
                      </p>
                      <p className="mt-1 text-xs text-brand-muted">{kpi.sub}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                  <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-card">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-display text-lg font-bold text-brand-charcoal">
                        Recent Enquiries
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab('enquiries')}
                        className="text-xs font-semibold text-brand-goldHover hover:underline"
                      >
                        Manage All →
                      </button>
                    </div>
                    {enquiries.length === 0 ? (
                      <p className="text-sm text-brand-muted">No enquiries received yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {enquiries.slice(0, 4).map((e) => (
                          <div
                            key={e.id}
                            className="flex items-center justify-between rounded-xl bg-brand-bg/70 p-3 text-sm"
                          >
                            <div>
                              <p className="font-semibold text-brand-charcoal">{e.customer_name}</p>
                              <p className="text-xs text-brand-muted">
                                {e.vehicle_title} • {e.phone}
                              </p>
                            </div>
                            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold capitalize text-brand-charcoal">
                              {e.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-card">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-display text-lg font-bold text-brand-charcoal">
                        Upcoming Test-Drive Requests
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab('test-drives')}
                        className="text-xs font-semibold text-brand-goldHover hover:underline"
                      >
                        Manage All →
                      </button>
                    </div>
                    {testDrives.length === 0 ? (
                      <p className="text-sm text-brand-muted">No test-drive bookings yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {testDrives.slice(0, 4).map((td) => (
                          <div
                            key={td.id}
                            className="flex items-center justify-between rounded-xl bg-brand-bg/70 p-3 text-sm"
                          >
                            <div>
                              <p className="font-semibold text-brand-charcoal">{td.customer_name}</p>
                              <p className="text-xs text-brand-muted">
                                {td.vehicle_title} • {td.preferred_date} ({td.preferred_time})
                              </p>
                            </div>
                            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold capitalize text-brand-charcoal">
                              {td.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* VEHICLES TAB */}
            {tab === 'vehicles' && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h1 className="font-display text-2xl font-bold text-brand-charcoal">
                      Vehicle Inventory Management
                    </h1>
                    <p className="text-sm text-brand-muted">
                      Add new cars, update pricing/details, toggle Featured status, or mark vehicles as Sold.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingVehicle(null)}
                    className="inline-flex items-center gap-2 rounded-xl bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight"
                  >
                    <Plus className="h-4 w-4 text-brand-gold" /> Add Vehicle
                  </button>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-brand-border bg-white shadow-card">
                  <table className="w-full min-w-[780px] text-left text-sm">
                    <thead className="border-b border-brand-border bg-brand-bg/60 text-xs uppercase text-brand-muted">
                      <tr>
                        <th className="p-4">Vehicle</th>
                        <th className="p-4">Price & Mileage</th>
                        <th className="p-4">Status</th>
                        <th className="p-4">Featured</th>
                        <th className="p-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-brand-border">
                      {vehicles.map((car) => (
                        <tr key={car.id} className="hover:bg-brand-bg/30">
                          <td className="p-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={getPrimaryImage(car.images)}
                                alt=""
                                className="h-12 w-16 rounded-lg object-cover shrink-0 bg-slate-100"
                              />
                              <div>
                                <p className="font-bold text-brand-charcoal">
                                  {car.manufacturing_year} {car.brand} {car.model}
                                </p>
                                <p className="text-xs text-brand-muted">
                                  {car.variant} • {car.fuel_type} • {car.transmission}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <p className="font-bold text-brand-charcoal">{formatINR(car.price)}</p>
                            <p className="text-xs text-brand-muted">{formatKm(car.kilometres_driven)}</p>
                          </td>
                          <td className="p-4">
                            <select
                              value={car.status}
                              onChange={(e) => handleStatusChange(car, e.target.value as VehicleStatus)}
                              className="rounded-lg border border-brand-border bg-white px-2.5 py-1.5 text-xs font-semibold capitalize"
                            >
                              <option value="available">Available</option>
                              <option value="reserved">Reserved</option>
                              <option value="sold">Sold</option>
                              <option value="draft">Draft</option>
                            </select>
                          </td>
                          <td className="p-4">
                            <button
                              type="button"
                              onClick={() => handleToggleFeatured(car)}
                              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                                car.featured
                                  ? 'bg-brand-gold text-brand-charcoal'
                                  : 'bg-brand-bg text-brand-muted hover:bg-slate-200'
                              }`}
                            >
                              <Star className={`h-3.5 w-3.5 ${car.featured ? 'fill-current' : ''}`} />
                              {car.featured ? 'Featured' : 'Standard'}
                            </button>
                          </td>
                          <td className="p-4 text-right">
                            <div className="inline-flex items-center gap-2">
                              {car.status !== 'sold' && (
                                <button
                                  type="button"
                                  onClick={() => handleStatusChange(car, 'sold')}
                                  className="rounded-lg border border-brand-border px-2.5 py-1.5 text-xs font-semibold text-brand-charcoal hover:bg-rose-50 hover:text-rose-700"
                                >
                                  Mark Sold
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setEditingVehicle(car)}
                                className="rounded-lg border border-brand-border p-2 text-brand-charcoal hover:bg-brand-bg"
                                title="Edit vehicle"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteVehicle(car)}
                                className="rounded-lg border border-brand-border p-2 text-rose-600 hover:bg-rose-50"
                                title="Delete vehicle"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* ENQUIRIES TAB */}
            {tab === 'enquiries' && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-2xl font-bold text-brand-charcoal">
                    Customer Enquiries
                  </h1>
                  <p className="text-sm text-brand-muted">
                    Track callback requests, add internal follow-up notes, and mark enquiries as contacted or converted.
                  </p>
                </div>

                {enquiries.length === 0 ? (
                  <div className="rounded-2xl border border-brand-border bg-white p-10 text-center text-sm text-brand-muted">
                    No customer enquiries yet.
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-2xl border border-brand-border bg-white p-5 shadow-card space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2.5">
                              <h3 className="font-display text-base font-bold text-brand-charcoal">
                                {enq.customer_name}
                              </h3>
                              <span className="rounded-full bg-brand-bg px-2.5 py-0.5 text-xs font-semibold capitalize text-brand-charcoal">
                                {enq.status}
                              </span>
                            </div>
                            <p className="text-xs text-brand-muted mt-0.5">
                              Phone: <strong className="text-brand-charcoal">{enq.phone}</strong>
                              {enq.email ? ` • ${enq.email}` : ''} • Interested in:{' '}
                              <strong className="text-brand-charcoal">{enq.vehicle_title}</strong> •{' '}
                              {new Date(enq.created_at).toLocaleDateString('en-IN')}
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleUpdateEnquiry(enq.id, { status: 'contacted' })}
                              className="rounded-lg border border-brand-border px-3 py-1.5 text-xs font-semibold text-brand-charcoal hover:bg-brand-bg"
                            >
                              Mark Contacted
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateEnquiry(enq.id, { status: 'converted' })}
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" /> Mark Converted
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteEnquiry(enq.id)}
                              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                              title="Delete enquiry"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        {enq.message && (
                          <p className="rounded-xl bg-brand-bg/70 p-3 text-sm text-brand-text">
                            {enq.message}
                          </p>
                        )}

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            defaultValue={enq.internal_notes}
                            placeholder="Add internal follow-up note and press Save Note..."
                            id={`enq-note-${enq.id}`}
                            className="flex-1 rounded-xl border border-brand-border px-3 py-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const input = document.getElementById(
                                `enq-note-${enq.id}`
                              ) as HTMLInputElement | null;
                              handleUpdateEnquiry(enq.id, { internal_notes: input?.value || '' });
                            }}
                            className="rounded-xl bg-brand-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-brand-charcoalLight"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TEST DRIVES TAB */}
            {tab === 'test-drives' && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-2xl font-bold text-brand-charcoal">
                    Test-Drive Booking Requests
                  </h1>
                  <p className="text-sm text-brand-muted">
                    Review requested dates and approve or complete showroom test-drive appointments.
                  </p>
                </div>

                {testDrives.length === 0 ? (
                  <div className="rounded-2xl border border-brand-border bg-white p-10 text-center text-sm text-brand-muted">
                    No test-drive requests submitted yet.
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {testDrives.map((td) => (
                      <div
                        key={td.id}
                        className="rounded-2xl border border-brand-border bg-white p-5 shadow-card space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-base font-bold text-brand-charcoal">
                              {td.customer_name} — {td.vehicle_title}
                            </h3>
                            <p className="text-xs text-brand-muted mt-0.5">
                              Date: <strong className="text-brand-charcoal">{td.preferred_date}</strong> • Slot:{' '}
                              <strong className="text-brand-charcoal">{td.preferred_time}</strong> • Phone:{' '}
                              <strong className="text-brand-charcoal">{td.phone}</strong> • {td.email}
                            </p>
                          </div>

                          <select
                            value={td.status}
                            onChange={(e) =>
                              handleUpdateTestDrive(td.id, { status: e.target.value as TestDriveStatus })
                            }
                            className="rounded-xl border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold capitalize"
                          >
                            <option value="requested">Requested</option>
                            <option value="approved">Approved</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </div>

                        {td.message && (
                          <p className="rounded-xl bg-brand-bg/70 p-3 text-sm text-brand-text">
                            {td.message}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SELL REQUESTS TAB */}
            {tab === 'sell-requests' && (
              <div className="space-y-5">
                <div>
                  <h1 className="font-display text-2xl font-bold text-brand-charcoal">
                    Sell-Your-Car Submissions
                  </h1>
                  <p className="text-sm text-brand-muted">
                    Review customer vehicles, inspect uploaded photographs, and manage evaluation progress.
                  </p>
                </div>

                {sellRequests.length === 0 ? (
                  <div className="rounded-2xl border border-brand-border bg-white p-10 text-center text-sm text-brand-muted">
                    No customer car-selling requests submitted yet.
                  </div>
                ) : (
                  <div className="grid gap-4">
                    {sellRequests.map((req) => (
                      <div
                        key={req.id}
                        className="rounded-2xl border border-brand-border bg-white p-5 shadow-card space-y-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-lg font-bold text-brand-charcoal">
                              {req.manufacturing_year} {req.brand} {req.model} {req.variant}
                            </h3>
                            <p className="text-xs text-brand-muted mt-0.5">
                              Seller: <strong className="text-brand-charcoal">{req.customer_name}</strong> ({req.phone}
                              {req.email ? `, ${req.email}` : ''}) • City:{' '}
                              <strong className="text-brand-charcoal">{req.city}</strong>
                            </p>
                            <p className="text-xs text-brand-muted mt-1">
                              Expected Price:{' '}
                              <strong className="text-brand-charcoal">{formatINR(req.expected_price)}</strong> •{' '}
                              {formatKm(req.kilometres_driven)} • {req.fuel_type} • {req.transmission}
                            </p>
                          </div>

                          <select
                            value={req.status}
                            onChange={(e) =>
                              handleUpdateSellRequest(req.id, {
                                status: e.target.value as SellRequestStatus,
                              })
                            }
                            className="rounded-xl border border-brand-border bg-white px-3 py-1.5 text-xs font-semibold capitalize"
                          >
                            <option value="new">New</option>
                            <option value="under_review">Under Review</option>
                            <option value="contacted">Contacted</option>
                            <option value="inspected">Inspected</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>

                        {req.additional_info && (
                          <p className="rounded-xl bg-brand-bg/70 p-3 text-sm text-brand-text">
                            {req.additional_info}
                          </p>
                        )}

                        {req.photo_urls && req.photo_urls.length > 0 && (
                          <div className="flex flex-wrap gap-2.5">
                            {req.photo_urls.map((url) => (
                              <button
                                key={url}
                                type="button"
                                onClick={() => setPreviewPhoto(url)}
                                className="h-20 w-28 overflow-hidden rounded-xl border border-brand-border hover:ring-2 hover:ring-brand-gold"
                              >
                                <img src={url} alt="Customer vehicle" className="h-full w-full object-cover" />
                              </button>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            defaultValue={req.internal_notes}
                            placeholder="Internal evaluation notes..."
                            id={`sc-note-${req.id}`}
                            className="flex-1 rounded-xl border border-brand-border px-3 py-2 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const input = document.getElementById(
                                `sc-note-${req.id}`
                              ) as HTMLInputElement | null;
                              handleUpdateSellRequest(req.id, {
                                internal_notes: input?.value || '',
                              });
                            }}
                            className="rounded-xl bg-brand-charcoal px-4 py-2 text-xs font-semibold text-white hover:bg-brand-charcoalLight"
                          >
                            Save Note
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* SITE SETTINGS TAB */}
            {tab === 'settings' && (
              <div className="max-w-3xl">
                <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 shadow-card">
                  <h1 className="font-display text-2xl font-bold text-brand-charcoal mb-1">
                    Dealership Site Settings
                  </h1>
                  <p className="text-sm text-brand-muted mb-6">
                    Update showroom phone number, WhatsApp number, address, business hours, and social links across the entire site.
                  </p>

                  <form onSubmit={handleSaveSettings} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Phone Number
                        </label>
                        <input
                          value={settingsForm.phone}
                          onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                          WhatsApp Number (Country code + digits)
                        </label>
                        <input
                          value={settingsForm.whatsapp_number}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, whatsapp_number: e.target.value })
                          }
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Email
                        </label>
                        <input
                          value={settingsForm.email}
                          onChange={(e) => setSettingsForm({ ...settingsForm, email: e.target.value })}
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                          City
                        </label>
                        <input
                          value={settingsForm.city}
                          onChange={(e) => setSettingsForm({ ...settingsForm, city: e.target.value })}
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                        Showroom Address
                      </label>
                      <input
                        value={settingsForm.address}
                        onChange={(e) => setSettingsForm({ ...settingsForm, address: e.target.value })}
                        className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                        Business Hours
                      </label>
                      <input
                        value={settingsForm.business_hours}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, business_hours: e.target.value })
                        }
                        className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Instagram URL
                        </label>
                        <input
                          value={settingsForm.instagram_url}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, instagram_url: e.target.value })
                          }
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Facebook URL
                        </label>
                        <input
                          value={settingsForm.facebook_url}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, facebook_url: e.target.value })
                          }
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                          YouTube URL
                        </label>
                        <input
                          value={settingsForm.youtube_url}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, youtube_url: e.target.value })
                          }
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm"
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-2 text-xs font-medium text-brand-charcoal cursor-pointer pt-2">
                      <input
                        type="checkbox"
                        checked={settingsForm.show_demo_notice}
                        onChange={(e) =>
                          setSettingsForm({ ...settingsForm, show_demo_notice: e.target.checked })
                        }
                        className="rounded border-brand-border"
                      />
                      Display Demonstration Inventory Notice in footer
                    </label>

                    <div className="pt-3">
                      <button
                        type="submit"
                        className="rounded-xl bg-brand-charcoal px-6 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight"
                      >
                        Save Site Settings
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </main>

      {editingVehicle !== undefined && (
        <VehicleFormModal
          vehicle={editingVehicle}
          onClose={() => setEditingVehicle(undefined)}
          onSaved={() => {
            setEditingVehicle(undefined);
            loadAll();
          }}
        />
      )}

      {previewPhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={() => setPreviewPhoto(null)}
        >
          <img
            src={previewPhoto}
            alt="Customer vehicle"
            className="max-h-[85vh] max-w-4xl rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
};
