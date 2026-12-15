export const DEFAULT_FILTERS = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
};

export const FILTER_PRESETS = [
  { id: "none", label: "Original", v: DEFAULT_FILTERS },
  { id: "vivid", label: "Vivid", v: { ...DEFAULT_FILTERS, brightness: 105, contrast: 115, saturate: 140 } },
  { id: "warm", label: "Warm", v: { ...DEFAULT_FILTERS, brightness: 105, saturate: 120, sepia: 25 } },
  { id: "fade", label: "Fade", v: { ...DEFAULT_FILTERS, brightness: 110, contrast: 85, saturate: 85, sepia: 10 } },
  { id: "mono", label: "Mono", v: { ...DEFAULT_FILTERS, contrast: 110, grayscale: 100 } },
  { id: "noir", label: "Noir", v: { ...DEFAULT_FILTERS, brightness: 90, contrast: 140, grayscale: 100 } },
  { id: "sepia", label: "Sepia", v: { ...DEFAULT_FILTERS, sepia: 80 } },
];

export const toCssFilter = (f) =>
  `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) grayscale(${f.grayscale}%) sepia(${f.sepia}%)`;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image"));
    img.src = src;
  });
}

function toBlob(canvas, type, quality) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), type, quality)
  );
}

/** Shrinks huge photos so cropping + bg removal don't run out of memory. */
export async function downscaleImage(file, maxSide = 1600) {
  const bitmap = await createImageBitmap(file); // throws for unsupported formats (e.g. HEIC)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return toBlob(canvas, file.type === "image/png" ? "image/png" : "image/jpeg", 0.92);
}

// Fallback for browsers without ctx.filter (Safari)
function applyFilterManually(ctx, w, h, f) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const d = imgData.data;
  const b = f.brightness / 100, c = f.contrast / 100, s = f.saturate / 100;
  const g = f.grayscale / 100, se = f.sepia / 100;
  const clamp = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
  const lum = (r, gr, bl) => 0.2126 * r + 0.7152 * gr + 0.0722 * bl;

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i], gr = d[i + 1], bl = d[i + 2];

    r *= b; gr *= b; bl *= b;
    r = (r - 127.5) * c + 127.5; gr = (gr - 127.5) * c + 127.5; bl = (bl - 127.5) * c + 127.5;

    let l = lum(r, gr, bl);
    r = l + (r - l) * s; gr = l + (gr - l) * s; bl = l + (bl - l) * s;

    if (g > 0) {
      l = lum(r, gr, bl);
      r += (l - r) * g; gr += (l - gr) * g; bl += (l - bl) * g;
    }
    if (se > 0) {
      const sr = 0.393 * r + 0.769 * gr + 0.189 * bl;
      const sg = 0.349 * r + 0.686 * gr + 0.168 * bl;
      const sb = 0.272 * r + 0.534 * gr + 0.131 * bl;
      r += (sr - r) * se; gr += (sg - gr) * se; bl += (sb - bl) * se;
    }
    d[i] = clamp(r); d[i + 1] = clamp(gr); d[i + 2] = clamp(bl);
  }
  ctx.putImageData(imgData, 0, 0);
}

/** Crop + filter + flatten onto background colour -> JPEG under maxBytes. */
export async function exportCropped({ src, pixelCrop, filters, background = "#ffffff", maxBytes = 480 * 1024 }) {
  const img = await loadImage(src);

  const render = (maxSide) => {
    const scale = Math.min(1, maxSide / Math.max(pixelCrop.width, pixelCrop.height));
    const w = Math.round(pixelCrop.width * scale);
    const h = Math.round(pixelCrop.height * scale);

    // 1) draw + filter the image on a transparent layer
    const layer = document.createElement("canvas");
    layer.width = w; layer.height = h;
    const lctx = layer.getContext("2d", { willReadFrequently: true });
    const native = typeof lctx.filter === "string";
    if (native) lctx.filter = toCssFilter(filters);
    lctx.drawImage(img, pixelCrop.x, pixelCrop.y, pixelCrop.width, pixelCrop.height, 0, 0, w, h);
    if (!native) applyFilterManually(lctx, w, h, filters);

    // 2) flatten onto the background colour
    const out = document.createElement("canvas");
    out.width = w; out.height = h;
    const octx = out.getContext("2d");
    octx.fillStyle = background;
    octx.fillRect(0, 0, w, h);
    octx.drawImage(layer, 0, 0);
    return out;
  };

  for (const side of [1280, 1024, 800, 640]) {
    const canvas = render(side);
    for (const q of [0.9, 0.8, 0.7, 0.6, 0.5]) {
      const blob = await toBlob(canvas, "image/jpeg", q);
      if (blob.size <= maxBytes) return blob;
    }
  }
  throw new Error("Could not compress image under 500 KB");
}