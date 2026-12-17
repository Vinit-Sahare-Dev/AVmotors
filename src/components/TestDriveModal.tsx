import React, { useState } from 'react';
import { CalendarCheck2, CheckCircle2, X } from 'lucide-react';
import { submitTestDrive } from '../lib/api';
import { getTodayIsoDate, isTodayOrFuture } from '../lib/format';
import { useStore } from '../context/StoreContext';

interface TestDriveModalProps {
  open: boolean;
  onClose: () => void;
  vehicleId: string;
  vehicleTitle: string;
}

const TIME_SLOTS = [
  '10:30 AM - 11:30 AM',
  '12:00 PM - 01:00 PM',
  '02:30 PM - 03:30 PM',
  '04:00 PM - 05:00 PM',
  '05:30 PM - 06:30 PM',
];

export const TestDriveModal: React.FC<TestDriveModalProps> = ({
  open,
  onClose,
  vehicleId,
  vehicleTitle,
}) => {
  const { notify } = useStore();
  const minDate = getTodayIsoDate();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [preferredDate, setPreferredDate] = useState(minDate);
  const [preferredTime, setPreferredTime] = useState(TIME_SLOTS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (!email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!isTodayOrFuture(preferredDate)) {
      setError('Please select today or a future date for your test drive.');
      return;
    }

    setSubmitting(true);
    try {
      const booking = await submitTestDrive({
        vehicle_id: vehicleId,
        vehicle_title: vehicleTitle,
        customer_name: customerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        preferred_date: preferredDate,
        preferred_time: preferredTime,
        message: message.trim(),
      });
      setSubmittedRef(booking.id.slice(0, 8).toUpperCase());
      notify('success', 'Test-drive request submitted! Our team will contact you to confirm.');
    } catch (err: any) {
      setError(err?.message || 'Unable to submit booking request.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSubmittedRef(null);
    setError('');
    setMessage('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="td-modal-title"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl max-h-[92vh] overflow-y-auto">
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-brand-muted hover:bg-brand-bg hover:text-brand-charcoal"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {submittedRef ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 id="td-modal-title" className="font-display text-xl font-bold text-brand-charcoal">
              Test-Drive Request Received
            </h3>
            <p className="text-sm text-brand-muted">
              Reference <span className="font-semibold text-brand-charcoal">#{submittedRef}</span> for{' '}
              <span className="font-semibold text-brand-charcoal">{vehicleTitle}</span> on{' '}
              <span className="font-semibold text-brand-charcoal">{preferredDate}</span> ({preferredTime}).
            </p>
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-left text-xs text-amber-900">
              <strong>Please note:</strong> This booking is currently a request and is not a confirmed appointment until our dealership team verifies vehicle availability and approves your slot.
            </div>
            <button
              type="button"
              onClick={resetAndClose}
              className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-5 pr-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-goldSoft text-brand-charcoal">
                <CalendarCheck2 className="h-5 w-5 text-brand-goldHover" />
              </div>
              <div>
                <h3 id="td-modal-title" className="font-display text-xl font-bold text-brand-charcoal">
                  Book a Test Drive
                </h3>
                <p className="text-xs text-brand-muted line-clamp-1">{vehicleTitle}</p>
              </div>
            </div>

            {error && (
              <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-brand-muted mb-1">
                  Selected Vehicle
                </label>
                <input
                  type="text"
                  readOnly
                  value={vehicleTitle}
                  className="w-full rounded-xl border border-brand-border bg-brand-bg px-3.5 py-2.5 text-sm font-medium text-brand-charcoal"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="td-name" className="block text-xs font-semibold text-brand-charcoal mb-1">
                    Full Name *
                  </label>
                  <input
                    id="td-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="td-phone" className="block text-xs font-semibold text-brand-charcoal mb-1">
                    Phone Number *
                  </label>
                  <input
                    id="td-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="td-email" className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Email Address *
                </label>
                <input
                  id="td-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="td-date" className="block text-xs font-semibold text-brand-charcoal mb-1">
                    Preferred Date *
                  </label>
                  <input
                    id="td-date"
                    type="date"
                    required
                    min={minDate}
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="td-time" className="block text-xs font-semibold text-brand-charcoal mb-1">
                    Preferred Time *
                  </label>
                  <select
                    id="td-time"
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="td-message" className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Additional Message (Optional)
                </label>
                <textarea
                  id="td-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Any preferred route or questions before visiting?"
                  className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                />
              </div>

              <p className="text-[11px] text-brand-muted">
                Note: Submitting creates a test-drive request. Our showroom team will confirm your appointment shortly.
              </p>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center rounded-xl bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight disabled:opacity-60 transition"
              >
                {submitting ? 'Submitting Request...' : 'Request Test Drive'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
