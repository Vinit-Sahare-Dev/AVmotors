import React, { useState } from 'react';
import { CheckCircle2, ImagePlus, ShieldCheck, Trash2, UploadCloud } from 'lucide-react';
import { submitSellCarRequest, uploadImageFile } from '../lib/api';
import { FUEL_TYPES, POPULAR_BRANDS, TRANSMISSION_TYPES } from '../types';
import { useStore } from '../context/StoreContext';
import { SeoHead } from '../components/SeoHead';

export const SellCarPage: React.FC = () => {
  const { settings, notify } = useStore();

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [variant, setVariant] = useState('');
  const [manufacturingYear, setManufacturingYear] = useState<number>(2021);
  const [kilometresDriven, setKilometresDriven] = useState<string>('');
  const [fuelType, setFuelType] = useState('Petrol');
  const [transmission, setTransmission] = useState('Manual');
  const [expectedPrice, setExpectedPrice] = useState<string>('');
  const [city, setCity] = useState('');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    if (photoUrls.length + files.length > 8) {
      notify('error', 'You can upload up to 8 photographs per submission.');
      return;
    }

    setUploadingPhotos(true);
    try {
      const uploaded: string[] = [];
      for (const file of files) {
        const res = await uploadImageFile(file, 'sell-requests');
        uploaded.push(res.url);
      }
      setPhotoUrls((prev) => [...prev, ...uploaded]);
      notify('success', `${uploaded.length} photograph(s) uploaded.`);
    } catch (err: any) {
      notify('error', err?.message || 'Failed to upload image.');
    } finally {
      setUploadingPhotos(false);
      e.target.value = '';
    }
  };

  const removePhoto = (url: string) => {
    setPhotoUrls((prev) => prev.filter((u) => u !== url));
  };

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
    if (!brand.trim() || !model.trim() || !city.trim()) {
      setError('Please enter your car brand, model, and city.');
      return;
    }
    const km = Number(kilometresDriven);
    const price = Number(expectedPrice);
    if (Number.isNaN(km) || km < 0) {
      setError('Please enter valid kilometres driven.');
      return;
    }
    if (Number.isNaN(price) || price <= 0) {
      setError('Please enter your expected selling price in INR.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await submitSellCarRequest({
        customer_name: customerName.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        brand: brand.trim(),
        model: model.trim(),
        variant: variant.trim(),
        manufacturing_year: manufacturingYear,
        kilometres_driven: km,
        fuel_type: fuelType,
        transmission,
        expected_price: price,
        city: city.trim(),
        additional_info: additionalInfo.trim(),
        photo_urls: photoUrls,
      });
      setSubmittedId(created.id.slice(0, 8).toUpperCase());
      notify('success', 'Your car-selling request has been submitted!');
    } catch (err: any) {
      setError(err?.message || 'Unable to submit your request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-brand-bg min-h-screen pb-20">
      <SeoHead
        title={`Sell Your Car | ${settings.business_name}`}
        description="Submit your car details and photographs to AV Motors for a personal showroom evaluation and transparent purchase discussion."
      />

      <div className="bg-brand-charcoal text-white py-12 border-b border-white/10">
        <div className="container-showroom">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-gold">
            Sell Your Vehicle
          </p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold">
            Sell Your Car to {settings.business_name}
          </h1>
          <p className="mt-2 text-sm text-white/75 max-w-2xl">
            Share your vehicle details and photographs below. Our procurement specialists will review your submission and contact you to schedule a physical inspection.
          </p>
        </div>
      </div>

      <div className="container-showroom pt-10">
        <div className="grid gap-8 lg:grid-cols-12 items-start">
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-brand-border bg-white p-6 sm:p-8 shadow-card">
              {submittedId ? (
                <div className="py-10 text-center space-y-4">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                    <CheckCircle2 className="h-9 w-9" />
                  </div>
                  <h2 className="font-display text-2xl font-bold text-brand-charcoal">
                    Submission Received Successfully
                  </h2>
                  <p className="text-sm text-brand-muted max-w-md mx-auto">
                    Your request reference is <span className="font-bold text-brand-charcoal">#{submittedId}</span>. Our team will review your {manufacturingYear} {brand} {model} details and reach out to arrange a physical inspection.
                  </p>
                  <div className="mx-auto max-w-md rounded-xl border border-brand-border bg-brand-bg p-4 text-xs text-brand-muted text-left">
                    Final purchase eligibility and valuation are determined only after physical inspection and document verification by our team.
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedId(null);
                      setBrand('');
                      setModel('');
                      setVariant('');
                      setKilometresDriven('');
                      setExpectedPrice('');
                      setAdditionalInfo('');
                      setPhotoUrls([]);
                    }}
                    className="inline-flex items-center justify-center rounded-xl bg-brand-charcoal px-6 py-3 text-sm font-semibold text-white hover:bg-brand-charcoalLight"
                  >
                    Submit Another Car
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-bold text-brand-charcoal">
                      1. Your Contact Details
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="sell-name" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Full Name *
                        </label>
                        <input
                          id="sell-name"
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Full name"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="sell-phone" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Phone Number *
                        </label>
                        <input
                          id="sell-phone"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98XXXXXXXX"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="sell-email" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Email (Optional)
                        </label>
                        <input
                          id="sell-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-brand-border pt-6">
                    <h2 className="font-display text-xl font-bold text-brand-charcoal">
                      2. Vehicle Details
                    </h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="sell-brand" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Car Brand *
                        </label>
                        <input
                          id="sell-brand"
                          list="sell-brands-list"
                          required
                          value={brand}
                          onChange={(e) => setBrand(e.target.value)}
                          placeholder="e.g. Hyundai"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                        <datalist id="sell-brands-list">
                          {POPULAR_BRANDS.map((b) => (
                            <option key={b} value={b} />
                          ))}
                        </datalist>
                      </div>
                      <div>
                        <label htmlFor="sell-model" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Car Model *
                        </label>
                        <input
                          id="sell-model"
                          type="text"
                          required
                          value={model}
                          onChange={(e) => setModel(e.target.value)}
                          placeholder="e.g. Creta"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="sell-variant" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Variant
                        </label>
                        <input
                          id="sell-variant"
                          type="text"
                          value={variant}
                          onChange={(e) => setVariant(e.target.value)}
                          placeholder="e.g. SX(O) IVT"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="sell-year" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Manufacturing Year *
                        </label>
                        <input
                          id="sell-year"
                          type="number"
                          min={2000}
                          max={2027}
                          required
                          value={manufacturingYear}
                          onChange={(e) => setManufacturingYear(Number(e.target.value))}
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="sell-km" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Kilometres Driven *
                        </label>
                        <input
                          id="sell-km"
                          type="number"
                          min={0}
                          required
                          value={kilometresDriven}
                          onChange={(e) => setKilometresDriven(e.target.value)}
                          placeholder="e.g. 32000"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="sell-price" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Expected Price (INR) *
                        </label>
                        <input
                          id="sell-price"
                          type="number"
                          min={50000}
                          required
                          value={expectedPrice}
                          onChange={(e) => setExpectedPrice(e.target.value)}
                          placeholder="e.g. 1150000"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 sm:grid-cols-3">
                      <div>
                        <label htmlFor="sell-fuel" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Fuel Type *
                        </label>
                        <select
                          id="sell-fuel"
                          value={fuelType}
                          onChange={(e) => setFuelType(e.target.value)}
                          className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        >
                          {FUEL_TYPES.map((f) => (
                            <option key={f} value={f}>
                              {f}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="sell-trans" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          Transmission *
                        </label>
                        <select
                          id="sell-trans"
                          value={transmission}
                          onChange={(e) => setTransmission(e.target.value)}
                          className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        >
                          {TRANSMISSION_TYPES.map((t) => (
                            <option key={t} value={t}>
                              {t}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="sell-city" className="block text-xs font-semibold text-brand-charcoal mb-1">
                          City *
                        </label>
                        <input
                          id="sell-city"
                          type="text"
                          required
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          placeholder="e.g. Gurugram"
                          className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="mt-4">
                      <label htmlFor="sell-info" className="block text-xs font-semibold text-brand-charcoal mb-1">
                        Additional Information
                      </label>
                      <textarea
                        id="sell-info"
                        rows={3}
                        value={additionalInfo}
                        onChange={(e) => setAdditionalInfo(e.target.value)}
                        placeholder="Mention service history, insurance validity, ownership count, or hypothecation status."
                        className="w-full rounded-xl border border-brand-border px-3.5 py-2.5 text-sm focus:border-brand-gold focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Photo Upload */}
                  <div className="border-t border-brand-border pt-6">
                    <h2 className="font-display text-xl font-bold text-brand-charcoal">
                      3. Upload Car Photographs
                    </h2>
                    <p className="mt-1 text-xs text-brand-muted">
                      Upload clear exterior and interior photos (JPEG, PNG, or WebP, up to 8 images).
                    </p>

                    <label className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-brand-border bg-brand-bg/50 p-6 text-center hover:border-brand-gold transition">
                      <UploadCloud className="h-8 w-8 text-brand-goldHover mb-2" />
                      <span className="text-sm font-semibold text-brand-charcoal">
                        {uploadingPhotos ? 'Uploading photographs...' : 'Click to select car photographs'}
                      </span>
                      <span className="mt-1 text-xs text-brand-muted">
                        Front, rear, sides, and odometer shots help speed up evaluation
                      </span>
                      <input
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handlePhotoSelect}
                        disabled={uploadingPhotos}
                        className="hidden"
                      />
                    </label>

                    {photoUrls.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {photoUrls.map((url) => (
                          <div key={url} className="relative aspect-[4/3] overflow-hidden rounded-xl border border-brand-border">
                            <img src={url} alt="Uploaded vehicle" className="h-full w-full object-cover" />
                            <button
                              type="button"
                              onClick={() => removePhoto(url)}
                              aria-label="Remove photograph"
                              className="absolute right-1.5 top-1.5 rounded-full bg-black/70 p-1.5 text-white hover:bg-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {error && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || uploadingPhotos}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-charcoal px-6 py-4 text-sm font-bold text-white hover:bg-brand-charcoalLight disabled:opacity-60 transition"
                  >
                    <ImagePlus className="h-4 w-4 text-brand-gold" />
                    {submitting ? 'Submitting Your Details...' : 'Submit Car for Evaluation'}
                  </button>
                </form>
              )}
            </div>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-2xl border border-brand-border bg-brand-charcoal p-6 text-white shadow-card space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand-gold">
                <ShieldCheck className="h-4 w-4" /> Transparent Process
              </div>
              <h3 className="font-display text-xl font-bold">What Happens Next?</h3>
              <ul className="space-y-3 text-sm text-white/80">
                <li className="flex items-start gap-2.5">
                  <span className="font-bold text-brand-gold">1.</span>
                  Our team reviews your vehicle specifications and photos.
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-bold text-brand-gold">2.</span>
                  We call you to schedule an in-person inspection at our showroom or doorstep.
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-bold text-brand-gold">3.</span>
                  After checking mechanical condition and documents, we present a fair, transparent offer.
                </li>
              </ul>
              <p className="border-t border-white/15 pt-3 text-xs text-white/65">
                Submission does not bind you to sell, and final valuation is only confirmed after physical inspection.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
