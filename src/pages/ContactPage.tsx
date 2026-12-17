import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { submitEnquiry } from '../lib/api';
import { buildTelUrl, buildWhatsAppUrl } from '../lib/format';
import { SeoHead } from '../components/SeoHead';

export const ContactPage: React.FC = () => {
  const { settings, notify } = useStore();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const whatsappUrl = buildWhatsAppUrl(
    settings.whatsapp_number,
    `Hello ${settings.business_name}, I would like to visit your showroom or speak with an advisor.`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2 || phone.replace(/[^\d]/g, '').length < 10) {
      setError('Please enter your valid name and 10-digit phone number.');
      return;
    }
    setSubmitting(true);
    try {
      await submitEnquiry({
        vehicle_title: 'General Showroom Enquiry',
        customer_name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        source: 'contact_page',
        message: message.trim() || 'Requested a callback from Contact page.',
      });
      setSent(true);
      notify('success', 'Thank you! Your message has been sent to our team.');
    } catch (err: any) {
      setError(err?.message || 'Unable to submit enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen pb-20">
      <SeoHead
        title={`Contact Us | ${settings.business_name}`}
        description={`Visit ${settings.business_name} at ${settings.address}. Call ${settings.phone}, message on WhatsApp, or send an enquiry online.`}
      />

      <div className="bg-brand-charcoal text-white py-12 border-b border-white/10">
        <div className="container-showroom">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
            Get in Touch
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold">
            Visit or Contact {settings.business_name}
          </h1>
          <p className="mt-2 text-sm text-white/75 max-w-2xl">
            Have questions about a vehicle, financing, or scheduling a showroom visit? Our team is here to assist you.
          </p>
        </div>
      </div>

      <div className="container-showroom pt-10 grid gap-8 lg:grid-cols-12 items-start">
        {/* Contact Details */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-brand-border bg-white p-6 shadow-card space-y-5">
            <h2 className="font-display text-xl font-bold text-brand-charcoal">
              Showroom Details
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-brand-goldHover shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-charcoal">Showroom Address</p>
                  <p className="text-brand-muted mt-0.5">{settings.address}</p>
                  {settings.google_maps_url && (
                    <a
                      href={settings.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-block text-xs font-semibold text-brand-goldHover hover:underline"
                    >
                      Open in Google Maps →
                    </a>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-brand-goldHover shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-charcoal">Phone</p>
                  <a href={buildTelUrl(settings.phone)} className="text-brand-muted hover:text-brand-charcoal">
                    {settings.phone}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-brand-goldHover shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-charcoal">Email</p>
                  <a href={`mailto:${settings.email}`} className="text-brand-muted hover:text-brand-charcoal">
                    {settings.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-brand-goldHover shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-brand-charcoal">Business Hours</p>
                  <p className="text-brand-muted">{settings.business_hours}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2">
              <a
                href={buildTelUrl(settings.phone)}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-brand-border py-3 text-sm font-semibold text-brand-charcoal hover:bg-brand-bg transition"
              >
                <Phone className="h-4 w-4 text-brand-goldHover" /> Call Now
              </a>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3 text-sm font-semibold text-white hover:bg-[#20BD5A] transition"
              >
                <MessageCircle className="h-4 w-4 fill-current" /> WhatsApp
              </a>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 shadow-card">
            {sent ? (
              <div className="py-10 text-center space-y-4">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <h2 className="font-display text-2xl font-bold text-brand-charcoal">
                  Message Received
                </h2>
                <p className="text-sm text-brand-muted">
                  Thank you for contacting {settings.business_name}. Our team will get back to you promptly.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setMessage('');
                  }}
                  className="inline-flex items-center justify-center rounded-xl bg-brand-charcoal px-6 py-3 text-sm font-semibold text-white"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <>
                <h2 className="font-display text-2xl font-bold text-brand-charcoal mb-2">
                  Send Us a Message
                </h2>
                <p className="text-sm text-brand-muted mb-6">
                  Share your requirements or request a callback from our showroom team.
                </p>

                {error && (
                  <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="block text-xs font-semibold text-brand-charcoal mb-1">
                        Full Name *
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your name"
                        className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="c-phone" className="block text-xs font-semibold text-brand-charcoal mb-1">
                        Phone Number *
                      </label>
                      <input
                        id="c-phone"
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
                    <label htmlFor="c-email" className="block text-xs font-semibold text-brand-charcoal mb-1">
                      Email (Optional)
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="c-msg" className="block text-xs font-semibold text-brand-charcoal mb-1">
                      How Can We Help? *
                    </label>
                    <textarea
                      id="c-msg"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Let us know the model or budget you are looking for..."
                      className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-charcoal px-6 py-3.5 text-sm font-semibold text-white hover:bg-brand-charcoalLight disabled:opacity-60 transition"
                  >
                    <Send className="h-4 w-4 text-brand-gold" />
                    {submitting ? 'Sending Message...' : 'Send Enquiry'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
