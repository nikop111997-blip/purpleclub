// lib/imageEngine.js
// Pure browser-side image engine (canvas). Never import this in server code.

export const DEFAULT_ADJ = {
  // Light
  exposure: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  // Color
  temperature: 0,
  tint: 0,
  vibrance: 0,
  saturation: 0,
  // Effect
  blur: 0,
  texture: 0,
  dehaze: 0,
  grain: 0,
  // Advanced
  whites: 0,
  blacks: 0,
  hue: 0,
  fade: 0,
  vignette: 0,
  mono: 0,
  sepia: 0,
  sharpen: 0,
};

const P = (o) => ({ ...DEFAULT_ADJ, ...o });

export const PRESETS = [
  { id: "original", label: "Original", adj: P({}) },
  { id: "vivid", label: "Vivid", adj: P({ contrast: 15, vibrance: 35, saturation: 18, texture: 15 }) },
  { id: "warm", label: "Warm", adj: P({ temperature: 30, tint: 5, exposure: 6, saturation: 10 }) },
  { id: "cool", label: "Cool", adj: P({ temperature: -30, tint: -4, contrast: 8 }) },
  { id: "golden", label: "Golden", adj: P({ temperature: 45, highlights: -15, shadows: 15, vibrance: 20, vignette: 20 }) },
  { id: "fade", label: "Fade", adj: P({ contrast: -18, fade: 30, saturation: -15, exposure: 8, blacks: 20 }) },
  { id: "soft", label: "Soft", adj: P({ contrast: -10, exposure: 8, dehaze: -20, shadows: 22 }) },
  { id: "cinema", label: "Cinema", adj: P({ contrast: 18, temperature: -10, tint: 6, saturation: -8, shadows: -10, vignette: 25, fade: 8 }) },
  { id: "mono", label: "Mono", adj: P({ mono: 100, contrast: 12 }) },
  { id: "noir", label: "Noir", adj: P({ mono: 100, contrast: 40, exposure: -8, vignette: 35, grain: 20 }) },
];

export function canvasToBlob(canvas, type = "image/jpeg", quality = 0.92) {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Export failed"))), type, quality)
  );
}

/** Decode a File and shrink it so editing + bg removal never run out of memory. */
export async function fileToCanvas(file, maxSide = 1600) {
  const bmp = await createImageBitmap(file); // throws on unsupported formats (e.g. HEIC)
  const s = Math.min(1, maxSide / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(bmp.width * s));
  c.height = Math.max(1, Math.round(bmp.height * s));
  const ctx = c.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close?.();
  return c;
}

export function transformCanvas(src, op) {
  const rotated = op === "rotateL" || op === "rotateR";
  const out = document.createElement("canvas");
  out.width = rotated ? src.height : src.width;
  out.height = rotated ? src.width : src.height;
  const ctx = out.getContext("2d");
  ctx.translate(out.width / 2, out.height / 2);
  if (op === "rotateR") ctx.rotate(Math.PI / 2);
  if (op === "rotateL") ctx.rotate(-Math.PI / 2);
  if (op === "flipH") ctx.scale(-1, 1);
  ctx.drawImage(src, -src.width / 2, -src.height / 2);
  return out;
}

// Cheap blur that works everywhere (incl. Safari): progressive down-scale, then up-scale.
function makeBlurred(src, divisor) {
  const w = src.width;
  const h = src.height;
  const tw = Math.max(1, Math.round(w / divisor));
  const th = Math.max(1, Math.round(h / divisor));
  let cur = src;
  let cw = w;
  let ch = h;
  while (cw / 2 >= tw && ch / 2 >= th) {
    const n = document.createElement("canvas");
    cw = Math.round(cw / 2);
    ch = Math.round(ch / 2);
    n.width = cw;
    n.height = ch;
    const x = n.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(cur, 0, 0, cw, ch);
    cur = n;
  }
  const small = document.createElement("canvas");
  small.width = tw;
  small.height = th;
  const sx = small.getContext("2d");
  sx.imageSmoothingQuality = "high";
  sx.drawImage(cur, 0, 0, tw, th);

  const out = document.createElement("canvas");
  out.width = w;
  out.height = h;
  const ox = out.getContext("2d");
  ox.imageSmoothingQuality = "high";
  ox.drawImage(small, 0, 0, w, h);
  return out;
}

/**
 * Crop `rect` out of `source`, scale to width x height, apply all adjustments.
 * `background` (CSS colour) is painted first so transparent cut-outs get flattened.
 */
export function renderToCanvas({ source, rect, width, height, adj, background }) {
  const a = { ...DEFAULT_ADJ, ...adj };
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";

  if (background) {
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.drawImage(source, rect.x, rect.y, rect.width, rect.height, 0, 0, width, height);

  const scale = Math.max(width, height) / 900; // keeps look consistent between preview & export

  if (a.blur > 0) {
    const b = makeBlurred(canvas, Math.max(1.5, (1 + a.blur * 0.15) * Math.max(scale, 0.3)));
    ctx.drawImage(b, 0, 0);
  }

  const needsPixels = Object.keys(a).some((k) => k !== "blur" && a[k] !== 0);
  if (!needsPixels) return canvas;

  const detail = (a.texture / 100) * 1.0 + (a.sharpen / 100) * 1.6;
  let bd = null;
  if (detail !== 0) {
    const blurred = makeBlurred(canvas, Math.max(1.5, 5 * Math.max(scale, 0.3)));
    bd = blurred.getContext("2d").getImageData(0, 0, width, height).data;
  }

  const img = ctx.getImageData(0, 0, width, height);
  const d = img.data;

  const ev = Math.pow(2, a.exposure / 50);
  const con = a.contrast / 100;
  const cf = con >= 0 ? 1 + con : 1 + con * 0.85;
  const hl = a.highlights / 100;
  const sh = a.shadows / 100;
  const wh = a.whites / 100;
  const bl = a.blacks / 100;
  const tmp = a.temperature / 100;
  const tnt = a.tint / 100;
  const vib = a.vibrance / 100;
  const sat = 1 + a.saturation / 100;
  const dh = a.dehaze / 100;
  const fade = a.fade / 100;
  const mono = a.mono / 100;
  const sep = a.sepia / 100;
  const grain = (a.grain / 100) * 60;
  const vig = a.vignette / 100;

  const hasHue = a.hue !== 0;
  const ang = (a.hue * Math.PI) / 180;
  const cos = Math.cos(ang);
  const sin = Math.sin(ang);
  const m0 = 0.213 + cos * 0.787 - sin * 0.213;
  const m1 = 0.715 - cos * 0.715 - sin * 0.715;
  const m2 = 0.072 - cos * 0.072 + sin * 0.928;
  const m3 = 0.213 - cos * 0.213 + sin * 0.143;
  const m4 = 0.715 + cos * 0.285 + sin * 0.14;
  const m5 = 0.072 - cos * 0.072 - sin * 0.283;
  const m6 = 0.213 - cos * 0.213 - sin * 0.787;
  const m7 = 0.715 - cos * 0.715 + sin * 0.715;
  const m8 = 0.072 + cos * 0.928 + sin * 0.072;

  for (let i = 0; i < d.length; i += 4) {
    const pi = i >> 2;
    let r = d[i];
    let g = d[i + 1];
    let b = d[i + 2];

    // Texture / sharpen (unsharp mask)
    if (bd) {
      r += (r - bd[i]) * detail;
      g += (g - bd[i + 1]) * detail;
      b += (b - bd[i + 2]) * detail;
    }

    // Exposure
    r *= ev;
    g *= ev;
    b *= ev;

    // White balance
    r += tmp * 40 + tnt * 10;
    b += -tmp * 40 + tnt * 10;
    g += -tnt * 30;

    // Tonal regions
    let l = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
    l = l < 0 ? 0 : l > 1 ? 1 : l;
    const sm = (1 - l) * (1 - l);
    const hm = l * l;
    const add = sh * sm * 70 + hl * hm * 70 + bl * sm * sm * 50 + wh * hm * hm * 50;
    r += add;
    g += add;
    b += add;

    // Contrast
    r = (r - 128) * cf + 128;
    g = (g - 128) * cf + 128;
    b = (b - 128) * cf + 128;

    // Dehaze (negative = add haze)
    if (dh !== 0) {
      r = (r - dh * 40) * (1 + dh * 0.35);
      g = (g - dh * 40) * (1 + dh * 0.35);
      b = (b - dh * 40) * (1 + dh * 0.35);
    }

    // Vibrance + saturation
    const mx = Math.max(r, g, b);
    const mn = Math.min(r, g, b);
    const s = Math.min(1, Math.max(0, (mx - mn) / 255));
    const sf = sat * (1 + vib * (1 - s)) + dh * 0.15;
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;
    r = gray + (r - gray) * sf;
    g = gray + (g - gray) * sf;
    b = gray + (b - gray) * sf;

    if (hasHue) {
      const nr = m0 * r + m1 * g + m2 * b;
      const ng = m3 * r + m4 * g + m5 * b;
      const nb = m6 * r + m7 * g + m8 * b;
      r = nr;
      g = ng;
      b = nb;
    }

    if (mono > 0) {
      const gy = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      r += (gy - r) * mono;
      g += (gy - g) * mono;
      b += (gy - b) * mono;
    }
    if (sep > 0) {
      const sr = 0.393 * r + 0.769 * g + 0.189 * b;
      const sg = 0.349 * r + 0.686 * g + 0.168 * b;
      const sb = 0.272 * r + 0.534 * g + 0.131 * b;
      r += (sr - r) * sep;
      g += (sg - g) * sep;
      b += (sb - b) * sep;
    }
    if (fade > 0) {
      r = r * (1 - fade * 0.2) + fade * 38;
      g = g * (1 - fade * 0.2) + fade * 38;
      b = b * (1 - fade * 0.2) + fade * 38;
    }

    if (vig !== 0) {
      const dx = ((pi % width) / width - 0.5) * 2;
      const dy = (((pi / width) | 0) / height - 0.5) * 2;
      let v = Math.max(0, Math.sqrt(dx * dx + dy * dy) / 1.414 - 0.35) / 0.65;
      v *= v;
      if (vig > 0) {
        const f = 1 - v * vig * 0.85;
        r *= f;
        g *= f;
        b *= f;
      } else {
        const k = v * -vig * 0.8;
        r += (255 - r) * k;
        g += (255 - g) * k;
        b += (255 - b) * k;
      }
    }

    if (grain > 0) {
      // deterministic noise so the preview doesn't flicker while dragging sliders
      const n = ((Math.imul(pi, 2654435761) >>> 24) / 255 - 0.5) * grain;
      r += n;
      g += n;
      b += n;
    }

    d[i] = r; // Uint8ClampedArray clamps automatically
    d[i + 1] = g;
    d[i + 2] = b;
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

/** Final export: crop + adjust + flatten -> JPEG under maxBytes. */
export async function exportJpeg({ source, rect, adj, background = "#ffffff", maxBytes = 480 * 1024 }) {
  for (const side of [1280, 1024, 800, 640]) {
    const s = Math.min(1, side / Math.max(rect.width, rect.height));
    const width = Math.max(1, Math.round(rect.width * s));
    const height = Math.max(1, Math.round(rect.height * s));
    const canvas = renderToCanvas({ source, rect, width, height, adj, background });
    for (const q of [0.9, 0.82, 0.74, 0.66, 0.58, 0.5]) {
      const blob = await canvasToBlob(canvas, "image/jpeg", q);
      if (blob.size <= maxBytes) return blob;
    }
  }
  throw new Error("Could not compress the image under 500 KB");
}