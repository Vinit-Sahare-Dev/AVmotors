import React, { useState } from 'react';
import { Star, Trash2, UploadCloud, X } from 'lucide-react';
import { createVehicle, updateVehicle, uploadImageFile } from '../../lib/api';
import {
  BODY_TYPES,
  FUEL_TYPES,
  OWNERSHIP_TYPES,
  POPULAR_BRANDS,
  TRANSMISSION_TYPES,
  type BodyType,
  type FuelType,
  type OwnershipType,
  type TransmissionType,
  type Vehicle,
  type VehicleImage,
  type VehicleStatus,
} from '../../types';
import { useStore } from '../../context/StoreContext';

interface VehicleFormModalProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onSaved: () => void;
}

export const VehicleFormModal: React.FC<VehicleFormModalProps> = ({
  vehicle,
  onClose,
  onSaved,
}) => {
  const { notify } = useStore();
  const isEditing = Boolean(vehicle);

  const [brand, setBrand] = useState(vehicle?.brand || 'Hyundai');
  const [model, setModel] = useState(vehicle?.model || '');
  const [variant, setVariant] = useState(vehicle?.variant || '');
  const [manufacturingYear, setManufacturingYear] = useState(vehicle?.manufacturing_year || 2022);
  const [registrationYear, setRegistrationYear] = useState(vehicle?.registration_year || 2022);
  const [price, setPrice] = useState(vehicle ? String(vehicle.price) : '');
  const [kilometres, setKilometres] = useState(vehicle ? String(vehicle.kilometres_driven) : '');
  const [fuelType, setFuelType] = useState<FuelType>(vehicle?.fuel_type || 'Petrol');
  const [transmission, setTransmission] = useState<TransmissionType>(
    vehicle?.transmission || 'Automatic'
  );
  const [ownership, setOwnership] = useState<OwnershipType>(vehicle?.ownership || '1st Owner');
  const [bodyType, setBodyType] = useState<BodyType>(vehicle?.body_type || 'SUV');
  const [colour, setColour] = useState(vehicle?.colour || '');
  const [registrationState, setRegistrationState] = useState(
    vehicle?.registration_state || 'Haryana (HR-26)'
  );
  const [registrationNumber, setRegistrationNumber] = useState(vehicle?.registration_number || '');
  const [showRegistrationNumber, setShowRegistrationNumber] = useState(
    vehicle?.show_registration_number || false
  );
  const [engineCapacity, setEngineCapacity] = useState(vehicle?.engine_capacity || '1498 cc');
  const [insuranceValidity, setInsuranceValidity] = useState(
    vehicle?.insurance_validity || 'Comprehensive valid'
  );
  const [description, setDescription] = useState(vehicle?.description || '');
  const [featuresText, setFeaturesText] = useState((vehicle?.features || []).join(', '));
  const [documentationVerified, setDocumentationVerified] = useState(
    vehicle?.documentation_verified ?? true
  );
  const [documentationNotes, setDocumentationNotes] = useState(vehicle?.documentation_notes || '');
  const [featured, setFeatured] = useState(vehicle?.featured || false);
  const [status, setStatus] = useState<VehicleStatus>(vehicle?.status || 'available');
  const [inspectionScore, setInspectionScore] = useState(
    vehicle?.inspection_report?.score || ''
  );
  const [inspectionNotes, setInspectionNotes] = useState(
    vehicle?.inspection_report?.notes || ''
  );

  const [images, setImages] = useState<Partial<VehicleImage>[]>(vehicle?.images || []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleUploadImages = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    setUploading(true);
    try {
      const next: Partial<VehicleImage>[] = [];
      for (const file of files) {
        const res = await uploadImageFile(file, 'vehicles');
        next.push({
          image_url: res.url,
          storage_path: res.storage_path,
          alt_text: `${manufacturingYear} ${brand} ${model}`.trim(),
          is_primary: images.length === 0 && next.length === 0,
          sort_order: images.length + next.length,
        });
      }
      setImages((prev) => [...prev, ...next]);
      notify('success', `Uploaded ${next.length} image(s).`);
    } catch (err: any) {
      notify('error', err?.message || 'Image upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const setPrimaryImage = (idx: number) => {
    setImages((prev) =>
      prev.map((img, i) => ({
        ...img,
        is_primary: i === idx,
      }))
    );
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const filtered = prev.filter((_, i) => i !== idx);
      if (filtered.length > 0 && !filtered.some((img) => img.is_primary)) {
        filtered[0] = { ...filtered[0], is_primary: true };
      }
      return filtered;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!brand.trim() || !model.trim() || !price || Number(price) <= 0) {
      setError('Brand, model, and valid asking price are required.');
      return;
    }

    const features = featuresText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const inspectionReport =
      inspectionScore.trim() || inspectionNotes.trim()
        ? {
            status: 'Showroom Inspected',
            inspected_by: 'AV Motors Technical Bay',
            inspected_at: new Date().toISOString().slice(0, 10),
            score: inspectionScore.trim() || '9.0 / 10',
            notes: inspectionNotes.trim(),
            checklist: vehicle?.inspection_report?.checklist || {
              'Engine & Transmission': 'Pass',
              'Chassis & Paint': 'Pass',
              'Electricals & AC': 'Pass',
            },
          }
        : null;

    const payload: Partial<Vehicle> = {
      brand: brand.trim(),
      model: model.trim(),
      variant: variant.trim(),
      manufacturing_year: Number(manufacturingYear),
      registration_year: Number(registrationYear),
      price: Number(price),
      kilometres_driven: Number(kilometres || 0),
      fuel_type: fuelType,
      transmission,
      ownership,
      body_type: bodyType,
      colour: colour.trim() || 'White',
      registration_state: registrationState.trim() || 'Haryana',
      registration_number: registrationNumber.trim() || null,
      show_registration_number: showRegistrationNumber,
      engine_capacity: engineCapacity.trim() || '1498 cc',
      insurance_validity: insuranceValidity.trim() || 'Comprehensive',
      description: description.trim(),
      features,
      inspection_report: inspectionReport,
      documentation_verified: documentationVerified,
      documentation_notes: documentationNotes.trim(),
      featured,
      status,
      images: images as VehicleImage[],
    };

    setSaving(true);
    try {
      if (isEditing && vehicle) {
        await updateVehicle(vehicle.id, payload);
        notify('success', 'Vehicle updated successfully.');
      } else {
        await createVehicle(payload);
        notify('success', 'New vehicle added to inventory.');
      }
      onSaved();
    } catch (err: any) {
      setError(err?.message || 'Failed to save vehicle.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-brand-charcoal/70 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-brand-border pb-4 mb-6">
          <div>
            <h2 className="font-display text-xl font-bold text-brand-charcoal">
              {isEditing ? `Edit ${vehicle?.brand} ${vehicle?.model}` : 'Add New Vehicle'}
            </h2>
            <p className="text-xs text-brand-muted">
              Manage listing specifications, pricing, registration privacy, and photos
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-brand-muted hover:bg-brand-bg"
            aria-label="Close vehicle form"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Brand *</label>
              <input
                list="admin-brands"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
              <datalist id="admin-brands">
                {POPULAR_BRANDS.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Model *</label>
              <input
                required
                value={model}
                onChange={(e) => setModel(e.target.value)}
                placeholder="e.g. Creta"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Variant</label>
              <input
                value={variant}
                onChange={(e) => setVariant(e.target.value)}
                placeholder="e.g. SX(O) IVT"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Mfg Year *</label>
              <input
                type="number"
                required
                value={manufacturingYear}
                onChange={(e) => setManufacturingYear(Number(e.target.value))}
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Reg Year *</label>
              <input
                type="number"
                required
                value={registrationYear}
                onChange={(e) => setRegistrationYear(Number(e.target.value))}
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Price (INR) *</label>
              <input
                type="number"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="1545000"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Kilometres *</label>
              <input
                type="number"
                required
                value={kilometres}
                onChange={(e) => setKilometres(e.target.value)}
                placeholder="24500"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Fuel Type</label>
              <select
                value={fuelType}
                onChange={(e) => setFuelType(e.target.value as FuelType)}
                className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2 text-sm"
              >
                {FUEL_TYPES.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Transmission</label>
              <select
                value={transmission}
                onChange={(e) => setTransmission(e.target.value as TransmissionType)}
                className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2 text-sm"
              >
                {TRANSMISSION_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Ownership</label>
              <select
                value={ownership}
                onChange={(e) => setOwnership(e.target.value as OwnershipType)}
                className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2 text-sm"
              >
                {OWNERSHIP_TYPES.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Body Type</label>
              <select
                value={bodyType}
                onChange={(e) => setBodyType(e.target.value as BodyType)}
                className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2 text-sm"
              >
                {BODY_TYPES.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-4">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Colour</label>
              <input
                value={colour}
                onChange={(e) => setColour(e.target.value)}
                placeholder="Phantom Black"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Reg State</label>
              <input
                value={registrationState}
                onChange={(e) => setRegistrationState(e.target.value)}
                placeholder="Haryana (HR-26)"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Engine Capacity</label>
              <input
                value={engineCapacity}
                onChange={(e) => setEngineCapacity(e.target.value)}
                placeholder="1497 cc"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">Insurance Validity</label>
              <input
                value={insuranceValidity}
                onChange={(e) => setInsuranceValidity(e.target.value)}
                placeholder="Valid till Nov 2027"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {/* Registration Number Visibility & Status */}
          <div className="grid gap-4 sm:grid-cols-3 rounded-xl bg-brand-bg p-4">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                Registration Number (Optional)
              </label>
              <input
                value={registrationNumber}
                onChange={(e) => setRegistrationNumber(e.target.value)}
                placeholder="HR 26 EV 4821"
                className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2 text-sm"
              />
              <label className="mt-2 inline-flex items-center gap-2 text-xs text-brand-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={showRegistrationNumber}
                  onChange={(e) => setShowRegistrationNumber(e.target.checked)}
                  className="rounded border-brand-border"
                />
                Show registration number publicly
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                Listing Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as VehicleStatus)}
                className="w-full rounded-xl border border-brand-border bg-white px-3.5 py-2 text-sm"
              >
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="sold">Sold</option>
                <option value="draft">Draft (Hidden)</option>
              </select>
            </div>

            <div className="flex flex-col justify-center gap-2.5 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                  className="rounded border-brand-border"
                />
                Highlight on Homepage (Featured)
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-brand-charcoal cursor-pointer">
                <input
                  type="checkbox"
                  checked={documentationVerified}
                  onChange={(e) => setDocumentationVerified(e.target.checked)}
                  className="rounded border-brand-border"
                />
                Documentation Verified Badge
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-charcoal mb-1">
              Vehicle Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe service history, condition, and standout highlights..."
              className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                Key Features (comma-separated)
              </label>
              <input
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                placeholder="Sunroof, 6 Airbags, Ventilated Seats, Cruise Control"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                Documentation Notes
              </label>
              <input
                value={documentationNotes}
                onChange={(e) => setDocumentationNotes(e.target.value)}
                placeholder="Original RC, valid insurance, both keys verified"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                Inspection Score (Optional)
              </label>
              <input
                value={inspectionScore}
                onChange={(e) => setInspectionScore(e.target.value)}
                placeholder="e.g. 9.4 / 10"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-brand-charcoal mb-1">
                Inspection Summary Notes (Optional)
              </label>
              <input
                value={inspectionNotes}
                onChange={(e) => setInspectionNotes(e.target.value)}
                placeholder="Engine, suspension, and paint verified"
                className="w-full rounded-xl border border-brand-border px-3.5 py-2 text-sm"
              />
            </div>
          </div>

          {/* Image Uploader */}
          <div>
            <label className="block text-xs font-semibold text-brand-charcoal mb-2">
              Vehicle Photographs
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-brand-border bg-brand-bg/50 py-5 text-sm font-semibold text-brand-charcoal hover:border-brand-gold transition">
              <UploadCloud className="h-5 w-5 text-brand-goldHover" />
              {uploading ? 'Uploading Images...' : 'Upload Multiple Vehicle Photos'}
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handleUploadImages}
                disabled={uploading}
                className="hidden"
              />
            </label>

            {images.length > 0 && (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                {images.map((img, idx) => (
                  <div
                    key={`${img.image_url}-${idx}`}
                    className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 ${
                      img.is_primary ? 'border-brand-gold' : 'border-brand-border'
                    }`}
                  >
                    <img src={img.image_url} alt="" className="h-full w-full object-cover" />
                    <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[10px] font-bold ${
                          img.is_primary
                            ? 'bg-brand-gold text-brand-charcoal'
                            : 'bg-black/70 text-white hover:bg-black'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        {img.is_primary ? 'Primary' : 'Set Cover'}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="rounded-md bg-rose-600/90 p-1 text-white hover:bg-rose-700"
                        aria-label="Remove image"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-brand-border pt-5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-brand-border px-5 py-2.5 text-sm font-semibold text-brand-charcoal hover:bg-brand-bg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="rounded-xl bg-brand-charcoal px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-charcoalLight disabled:opacity-60"
            >
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
