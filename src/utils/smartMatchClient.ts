import { RentalItem, SmartMatchResponse } from '../types/marketplace';

export interface CompressedImagePayload {
  dataUrl: string;
  base64: string;
  mimeType: 'image/jpeg';
}

export async function compressImageToJpeg(
  source: File | Blob | HTMLVideoElement,
  maxEdge = 1024,
  quality = 0.82
): Promise<CompressedImagePayload> {
  if (source instanceof HTMLVideoElement) {
    const w = source.videoWidth || 640;
    const h = source.videoHeight || 480;
    const scale = Math.min(1, maxEdge / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to capture frame from camera.');
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.split(',')[1] ?? '';
    return { dataUrl, base64, mimeType: 'image/jpeg' };
  }

  if (!source.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const bitmapUrl = URL.createObjectURL(source);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Could not read the selected image.'));
      el.src = bitmapUrl;
    });

    const w = img.naturalWidth || 800;
    const h = img.naturalHeight || 600;
    const scale = Math.min(1, maxEdge / Math.max(w, h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(w * scale));
    canvas.height = Math.max(1, Math.round(h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Unable to process the image.');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', quality);
    const base64 = dataUrl.split(',')[1] ?? '';
    return { dataUrl, base64, mimeType: 'image/jpeg' };
  } finally {
    URL.revokeObjectURL(bitmapUrl);
  }
}

export async function requestSmartMatch(params: {
  query?: string;
  imageBase64?: string;
  imageMimeType?: string;
  activeRentalItems?: RentalItem[];
  cityZone?: string;
}): Promise<SmartMatchResponse> {
  const response = await fetch('/api/search/smart-match', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      query: params.query,
      imageBase64: params.imageBase64,
      imageMimeType: params.imageMimeType,
      cityZone: params.cityZone,
      activeRentalItems: (params.activeRentalItems ?? [])
        .filter((item) => item.listingStatus === 'Active')
        .slice(0, 40)
        .map((r) => ({
          id: r.id,
          title: r.title,
          category: r.category,
          listingType: r.listingType ?? 'rent',
          condition: r.condition,
          specsLabel: r.specsLabel,
          pricePerDay: r.pricePerDay,
          salePrice: r.salePrice,
          yearOfManufacture: r.yearOfManufacture,
          hoursLoggedLabel: r.hoursLoggedLabel,
          operatorDailyRate: r.operatorAvailable ? r.operatorDailyRate : undefined,
          depositAmount: r.depositAmount,
          societyName: r.societyName,
        })),
    }),
  });

  const data = (await response.json()) as SmartMatchResponse & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || 'Smart Match is unavailable right now.');
  }
  return data;
}
