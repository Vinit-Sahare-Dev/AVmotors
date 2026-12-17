import React, { useState } from 'react';
import { CheckCircle2, MessageSquareText, X } from 'lucide-react';
import { submitEnquiry } from '../lib/api';
import { useStore } from '../context/StoreContext';

interface EnquiryModalProps {
  open: boolean;
  onClose: () => void;
  vehicleId: string;
  vehicleTitle: string;
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  open,
  onClose,
  vehicleId,
  vehicleTitle,
}) => {
  const { notify } = useStore();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(
    `I am interested in the ${vehicleTitle}. Please share more information and availability.`
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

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
    setSubmitting(true);
    try {
      await submitEnquiry({
        vehicle_id: vehicleId,
        vehicle_title: vehicleTitle,
        customer_name: customerName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        source: 'vehicle_page',
        message: message.trim(),
      });
      setDone(true);
      notify('success', 'Enquiry sent! Our team will reach out shortly.');
    } catch (err: any) {
      setError(err?.message || 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setDone(false);
    setError('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enq-modal-title"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-brand-muted hover:bg-brand-bg hover:text-brand-charcoal"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        {done ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 id="enq-modal-title" className="font-display text-xl font-bold text-brand-charcoal">
              Enquiry Submitted
            </h3>
            <p className="text-sm text-brand-muted">
              Thank you! Our AV Motors showroom specialist will contact you regarding{' '}
              <span className="font-semibold text-brand-charcoal">{vehicleTitle}</span>.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="inline-flex w-full items-center justify-center rounded-xl bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight"
            >
              Close
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 mb-5 pr-8">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-goldSoft text-brand-charcoal">
                <MessageSquareText className="h-5 w-5 text-brand-goldHover" />
              </div>
              <div>
                <h3 id="enq-modal-title" className="font-display text-xl font-bold text-brand-charcoal">
                  Request More Information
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
                <label htmlFor="enq-name" className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Your Name *
                </label>
                <input
                  id="enq-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name"
                  className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="enq-phone" className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Phone Number *
                </label>
                <input
                  id="enq-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="enq-email" className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Email (Optional)
                </label>
                <input
                  id="enq-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="enq-msg" className="block text-xs font-semibold text-brand-charcoal mb-1">
                  Message *
                </label>
                <textarea
                  id="enq-msg"
                  rows={3}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center rounded-xl bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight disabled:opacity-60 transition"
              >
                {submitting ? 'Sending...' : 'Send Enquiry'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};
