import React, { useState } from 'react';
import { ImagePlus, Shield, Trash2, X } from 'lucide-react';
import {
  NCR_MACHINERY_HUBS,
  RENTAL_CATEGORIES,
  RENTAL_CATEGORY_IMAGES,
} from '../data/rentals';
import {
  CustomerAccount,
  RentalCategorySlug,
  RentalItem,
  RentalItemCondition,
  RentalListingType,
  ResidentVerificationProfile,
} from '../types/marketplace';
import { sanitizePublicCommunityText } from '../utils/rentalLogic';

interface ListRentalItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  account: CustomerAccount;
  residentProfile: ResidentVerificationProfile;
  existingItem?: RentalItem | null;
  onSaveItem: (item: RentalItem) => void;
}

export const ListRentalItemModal: React.FC<ListRentalItemModalProps> = ({
  isOpen,
  onClose,
  account,
  residentProfile,
  existingItem,
  onSaveItem,
}) => {
  const today = new Date().toISOString().slice(0, 10);
  const defaultEnd = '2027-06-30';

  const [listingType, setListingType] = useState<RentalListingType>(
    existingItem?.listingType || 'rent'
  );
  const [title, setTitle] = useState(existingItem?.title || '');
  const [category, setCategory] = useState<RentalCategorySlug>(
    existingItem?.category || 'earthmoving-jcb'
  );
  const [condition, setCondition] = useState<RentalItemCondition>(
    existingItem?.condition || 'Good'
  );
  const [specsLabel, setSpecsLabel] = useState(
    existingItem?.specsLabel || ''
  );
  const [pricePerDay, setPricePerDay] = useState(
    existingItem ? String(existingItem.pricePerDay || '2500') : '2500'
  );
  const [salePrice, setSalePrice] = useState(
    existingItem?.salePrice ? String(existingItem.salePrice) : '1250000'
  );
  const [yearOfManufacture, setYearOfManufacture] = useState(
    existingItem?.yearOfManufacture ? String(existingItem.yearOfManufacture) : '2020'
  );
  const [hoursLoggedLabel, setHoursLoggedLabel] = useState(
    existingItem?.hoursLoggedLabel || '2,800 hrs · 1st Owner'
  );
  const [depositAmount, setDepositAmount] = useState(
    existingItem ? String(existingItem.depositAmount) : '5000'
  );
  const [operatorAvailable, setOperatorAvailable] = useState(
    existingItem?.operatorAvailable ?? true
  );
  const [operatorDailyRate, setOperatorDailyRate] = useState(
    existingItem?.operatorDailyRate ? String(existingItem.operatorDailyRate) : '950'
  );
  const [availableFrom, setAvailableFrom] = useState(
    existingItem?.availableFrom || today
  );
  const [availableTo, setAvailableTo] = useState(
    existingItem?.availableTo || defaultEnd
  );
  const [societyName, setSocietyName] = useState(
    existingItem?.societyName ||
      residentProfile.societyName ||
      NCR_MACHINERY_HUBS[0]
  );
  const [localityZone, setLocalityZone] = useState(
    existingItem?.localityZone ||
      residentProfile.localityZone ||
      'Main Yard Weighbridge / Gate Access'
  );
  const [description, setDescription] = useState(
    existingItem?.description || ''
  );
  const [rules, setRules] = useState(
    existingItem?.rules ||
      'Fuel borne by renter. Log hour-meter reading and pre-dispatch condition photos at yard gate.'
  );
  const [photos, setPhotos] = useState<string[]>(
    existingItem?.photos.length
      ? existingItem.photos
      : [RENTAL_CATEGORY_IMAGES[existingItem?.category || 'earthmoving-jcb']]
  );
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCategoryChange = (nextCat: RentalCategorySlug) => {
    setCategory(nextCat);
    if (
      photos.length === 1 &&
      Object.values(RENTAL_CATEGORY_IMAGES).includes(photos[0])
    ) {
      setPhotos([RENTAL_CATEGORY_IMAGES[nextCat]]);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files)
      .slice(0, Math.max(0, 4 - photos.length))
      .forEach((file) => {
        const reader = new FileReader();
        reader.onload = () => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxDim = 720;
            const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              const compressed = canvas.toDataURL('image/jpeg', 0.72);
              setPhotos((prev) =>
                prev.length < 4 ? [...prev, compressed] : prev
              );
            }
          };
          if (typeof reader.result === 'string') {
            img.src = reader.result;
          }
        };
        reader.readAsDataURL(file);
      });
    e.target.value = '';
  };

  const handleAddPresetPhoto = () => {
    const preset = RENTAL_CATEGORY_IMAGES[category];
    if (photos.length < 4 && !photos.includes(preset)) {
      setPhotos((prev) => [...prev, preset]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const cleanTitle = sanitizePublicCommunityText(title.trim());
    const cleanDesc = sanitizePublicCommunityText(description.trim());
    const cleanSpecs = sanitizePublicCommunityText(specsLabel.trim());
    const cleanZone = sanitizePublicCommunityText(localityZone.trim());
    const cleanRules = sanitizePublicCommunityText(rules.trim());

    if (cleanTitle.length < 4) {
      setError('Machine / equipment name must be at least 4 characters.');
      return;
    }
    if (cleanDesc.length < 15) {
      setError('Please describe the machine condition, capacity, and included attachments (min 15 chars).');
      return;
    }
    const isSale = listingType === 'sale';
    const price = Number(pricePerDay);
    const outrightPrice = Number(salePrice);
    const modelYear = Number(yearOfManufacture || 2020);
    const deposit = Number(depositAmount || 0);
    const opRate = Number(operatorDailyRate || 0);

    if (isSale) {
      if (!Number.isFinite(outrightPrice) || outrightPrice < 1000) {
        setError('Outright sale price must be at least ₹1,000.');
        return;
      }
      if (!Number.isFinite(modelYear) || modelYear < 1980 || modelYear > 2030) {
        setError('Enter a valid model manufacture year (1980–2030).');
        return;
      }
    } else {
      if (!Number.isFinite(price) || price < 10) {
        setError('Daily / shift rate must be at least ₹10.');
        return;
      }
      if (!Number.isFinite(deposit) || deposit < 0) {
        setError('Security deposit cannot be negative.');
        return;
      }
      if (operatorAvailable && (!Number.isFinite(opRate) || opRate < 100)) {
        setError('Operator daily rate must be at least ₹100 when operator option is enabled.');
        return;
      }
    }

    if (!availableFrom || !availableTo || availableTo < availableFrom) {
      setError('Available end date must be on or after the start date.');
      return;
    }
    if (photos.length === 0) {
      setError('Add at least one photo for your machinery listing.');
      return;
    }

    const now = new Date().toISOString();
    const isVerified = residentProfile.verificationStatus === 'Verified Resident';

    const saved: RentalItem = {
      id: existingItem?.id || `mach-user-${Date.now()}`,
      ownerId: existingItem?.ownerId || account.id,
      ownerName:
        existingItem?.ownerName || account.name.replace(' (Demo User)', ''),
      ownerVerified: isVerified,
      ownerVerificationLabel: residentProfile.verificationStatus,
      societyName: societyName.trim(),
      localityZone: cleanZone,
      category,
      listingType,
      title: cleanTitle,
      specsLabel: cleanSpecs || undefined,
      operatorAvailable: isSale ? false : operatorAvailable,
      operatorDailyRate:
        !isSale && operatorAvailable ? Math.round(opRate) : undefined,
      shiftHoursLabel: isSale ? 'Outright Purchase' : '8-Hr Shift / Day',
      description: cleanDesc,
      photos,
      condition,
      pricePerDay: isSale ? 0 : Math.round(price),
      salePrice: isSale ? Math.round(outrightPrice) : undefined,
      yearOfManufacture: isSale ? Math.round(modelYear) : undefined,
      hoursLoggedLabel: isSale
        ? sanitizePublicCommunityText(hoursLoggedLabel.trim()) || undefined
        : undefined,
      depositAmount: isSale ? 0 : Math.round(deposit),
      availableFrom,
      availableTo,
      blockedDates: existingItem?.blockedDates || [],
      rules: cleanRules,
      listingStatus: existingItem?.listingStatus || 'Active',
      isSampleCatalog: false,
      createdAt: existingItem?.createdAt || now,
      updatedAt: now,
    };

    onSaveItem(saved);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0E2440]/55 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="list-rental-title"
    >
      <div className="w-full max-w-2xl bg-white dark:bg-[#0F1D32] border border-[#0E2440]/15 dark:border-slate-700 rounded-2xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-[#0E2440]/10 dark:border-slate-700 flex items-center justify-between bg-[#F6FAFD] dark:bg-[#13233B]">
          <div>
            <h2
              id="list-rental-title"
              className="text-base sm:text-lg font-bold text-[#0E2440] dark:text-white"
            >
              {existingItem ? 'Edit Machinery Listing' : 'List Heavy Machinery or Commercial Tool'}
            </h2>
            <p className="text-[11px] text-[#202B38]/65 dark:text-slate-400">
              Rent idle earthmovers, cranes, tractors, DG sets &amp; site tools across NCR · Plot # &amp; direct phone hidden
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close list machinery modal"
            className="p-1.5 rounded-lg text-[#202B38]/70 dark:text-slate-300 hover:bg-[#0E2440]/10 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-6 space-y-4 overflow-y-auto text-sm"
        >
          {/* Listing Type Toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200">
              Listing Type *
            </span>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                aria-pressed={listingType === 'rent'}
                onClick={() => setListingType('rent')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  listingType === 'rent'
                    ? 'border-[#0D8A7E] bg-[#0D8A7E]/10 dark:bg-[#0D8A7E]/20 text-[#0E2440] dark:text-white'
                    : 'border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/75 dark:text-slate-300'
                }`}
              >
                <div className="text-xs font-bold">For Rent (Shift / Day)</div>
                <div className="text-[11px] opacity-80">Hire out with optional operator</div>
              </button>
              <button
                type="button"
                aria-pressed={listingType === 'sale'}
                onClick={() => setListingType('sale')}
                className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                  listingType === 'sale'
                    ? 'border-[#E06D22] bg-[#E06D22]/10 dark:bg-[#E06D22]/20 text-[#0E2440] dark:text-white'
                    : 'border-[#0E2440]/15 dark:border-slate-700 text-[#202B38]/75 dark:text-slate-300'
                }`}
              >
                <div className="text-xs font-bold">For Sale (Used Equipment)</div>
                <div className="text-[11px] opacity-80">Sell JCB, crane, drill or tractor</div>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label
                htmlFor="rent-item-name"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Machine / Tool Name &amp; Model *
              </label>
              <input
                id="rent-item-name"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  listingType === 'sale'
                    ? 'e.g. Used Escorts Hydra 14T Pick & Carry Crane (2019 · For Sale)'
                    : 'e.g. JCB 3DX Super Backhoe Loader (76 HP Diesel)'
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rent-item-cat"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Machinery Category *
              </label>
              <select
                id="rent-item-cat"
                value={category}
                onChange={(e) =>
                  handleCategoryChange(e.target.value as RentalCategorySlug)
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
              >
                {RENTAL_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rent-item-condition"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Machine Condition *
              </label>
              <select
                id="rent-item-condition"
                value={condition}
                onChange={(e) =>
                  setCondition(e.target.value as RentalItemCondition)
                }
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
              >
                <option value="Like New">Like New (Low Hours)</option>
                <option value="Good">Good (Site-Serviced)</option>
                <option value="Gently Used">Gently Used (Heavy Duty)</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="rent-item-specs"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Capacity / HP / Key Specs
              </label>
              <input
                id="rent-item-specs"
                type="text"
                value={specsLabel}
                onChange={(e) => setSpecsLabel(e.target.value)}
                placeholder="e.g. 76 HP · 1.1 cu.m front bucket · 4.7m dig depth"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
              />
            </div>

            {listingType === 'sale' ? (
              <>
                <div className="sm:col-span-2">
                  <label
                    htmlFor="sale-price-input"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                  >
                    Outright Sale Price (₹) *
                  </label>
                  <input
                    id="sale-price-input"
                    type="number"
                    min={1000}
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100 tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sale-year-input"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                  >
                    Manufacture Year *
                  </label>
                  <input
                    id="sale-year-input"
                    type="number"
                    min={1980}
                    max={2030}
                    value={yearOfManufacture}
                    onChange={(e) => setYearOfManufacture(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100 tabular-nums"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sale-hours-input"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                  >
                    Hour-Meter / Ownership Note
                  </label>
                  <input
                    id="sale-hours-input"
                    type="text"
                    value={hoursLoggedLabel}
                    onChange={(e) => setHoursLoggedLabel(e.target.value)}
                    placeholder="e.g. 3,450 hrs · 1st Owner HR-26"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label
                    htmlFor="rent-price-day"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                  >
                    Machine Rate per 8-Hr Shift / Day (₹) *
                  </label>
                  <input
                    id="rent-price-day"
                    type="number"
                    min={10}
                    value={pricePerDay}
                    onChange={(e) => setPricePerDay(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100 tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="rent-deposit"
                    className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
                  >
                    Refundable Security Deposit (₹)
                  </label>
                  <input
                    id="rent-deposit"
                    type="number"
                    min={0}
                    value={depositAmount}
                    onChange={(e) => setDepositAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100 tabular-nums"
                  />
                </div>

                <div className="sm:col-span-2 p-3.5 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#0E2440] dark:text-white cursor-pointer">
                    <input
                      type="checkbox"
                      checked={operatorAvailable}
                      onChange={(e) => setOperatorAvailable(e.target.checked)}
                      className="rounded border-[#0E2440]/30 text-[#0D8A7E]"
                    />
                    <span>Provide Certified Operator Option</span>
                  </label>
                  {operatorAvailable && (
                    <div className="flex items-center gap-2">
                      <label
                        htmlFor="rent-operator-rate"
                        className="text-xs text-[#202B38]/75 dark:text-slate-300"
                      >
                        Operator Daily Fee (₹):
                      </label>
                      <input
                        id="rent-operator-rate"
                        type="number"
                        min={100}
                        value={operatorDailyRate}
                        onChange={(e) => setOperatorDailyRate(e.target.value)}
                        className="w-28 px-2.5 py-1.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#0B1728] text-xs tabular-nums"
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            <div>
              <label
                htmlFor="rent-avail-from"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Available From *
              </label>
              <input
                id="rent-avail-from"
                type="date"
                value={availableFrom}
                onChange={(e) => setAvailableFrom(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rent-avail-to"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Available Until *
              </label>
              <input
                id="rent-avail-to"
                type="date"
                value={availableTo}
                onChange={(e) => setAvailableTo(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
              />
            </div>

            <div>
              <label
                htmlFor="rent-society"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                NCR Yard / Industrial Hub *
              </label>
              <select
                id="rent-society"
                value={societyName}
                onChange={(e) => setSocietyName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
              >
                {NCR_MACHINERY_HUBS.map((soc) => (
                  <option key={soc} value={soc}>
                    {soc}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="rent-zone"
                className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
              >
                Dispatch Gate / Landmark (No Plot #) *
              </label>
              <input
                id="rent-zone"
                type="text"
                value={localityZone}
                onChange={(e) => setLocalityZone(e.target.value)}
                placeholder="e.g. Sector 63 Yard Gate / NH-48 Weighbridge"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
              />
            </div>
          </div>

          {/* Multiple Photos */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#0E2440] dark:text-slate-200">
                Machine Photos ({photos.length}/4)
              </span>
              <div className="flex items-center gap-2">
                <label className="btn-3d-surface px-3 py-1.5 rounded-lg text-xs font-semibold text-[#0E2440] dark:text-slate-100 inline-flex items-center gap-1.5 cursor-pointer">
                  <ImagePlus className="w-3.5 h-3.5 text-[#0E76BD]" aria-hidden="true" />
                  <span>Upload Photos</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={handleAddPresetPhoto}
                  className="text-xs font-medium text-[#0E76BD] dark:text-[#5BA8DF] hover:underline cursor-pointer"
                >
                  + Category Photo
                </button>
              </div>
            </div>
            <div className="grid grid-cols-4 gap-2.5">
              {photos.map((photo, idx) => (
                <div
                  key={`${photo.slice(0, 24)}-${idx}`}
                  className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#0E2440]/15 dark:border-slate-700 bg-[#F6FAFD] dark:bg-[#13233B]"
                >
                  <img
                    src={photo}
                    alt={`Machine preview ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                  {photos.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((prev) => prev.filter((_, i) => i !== idx))
                      }
                      aria-label={`Remove photo ${idx + 1}`}
                      className="absolute top-1 right-1 p-1 rounded-md bg-black/65 text-white hover:bg-red-600 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" aria-hidden="true" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="rent-desc"
              className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
            >
              Description, Service History &amp; Included Attachments *
            </label>
            <textarea
              id="rent-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe hydraulic condition, engine hours, included buckets/chisels/hoses, and site suitability..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor="rent-rules"
              className="block text-xs font-semibold text-[#0E2440] dark:text-slate-200 mb-1"
            >
              Operational Rules, Fuel &amp; Transport Terms
            </label>
            <textarea
              id="rent-rules"
              rows={2}
              value={rules}
              onChange={(e) => setRules(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#0E2440]/20 dark:border-slate-700 bg-white dark:bg-[#13233B] text-xs sm:text-sm text-[#202B38] dark:text-slate-100"
            />
          </div>

          <div className="p-3 rounded-xl bg-[#F6FAFD] dark:bg-[#13233B] border border-[#0E2440]/10 dark:border-slate-700 flex items-center gap-2 text-[11px] text-[#202B38]/75 dark:text-slate-300">
            <Shield className="w-4 h-4 text-[#0D8A7E] shrink-0" aria-hidden="true" />
            <span>
              Any accidental plot numbers or 10-digit mobile numbers entered in public fields are automatically redacted for yard &amp; owner safety.
            </span>
          </div>

          {error && (
            <p className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-[#0E2440]/10 dark:border-slate-700">
            <button
              type="button"
              onClick={onClose}
              className="btn-3d-surface px-4 py-2 rounded-xl text-xs font-semibold text-[#0E2440] dark:text-slate-200 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-3d-navy px-5 py-2.5 rounded-xl text-xs font-semibold text-white cursor-pointer"
            >
              {existingItem ? 'Save Listing Updates' : 'Publish Machinery Listing'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
