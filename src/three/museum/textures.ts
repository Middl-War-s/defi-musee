import * as THREE from "three";

export type Rgb = [number, number, number];

/** Fenêtre de l'image source (fractions 0-1) qui remplit le cadre sans déformer. */
export type Crop = { sx: number; sy: number; sw: number; sh: number };

/** Recadrage « object-fit: cover » d'une image de largeur et hauteur données. */
export function coverCrop(width: number, height: number, aspect: number): Crop {
  const imageAspect = width / height;
  if (imageAspect > aspect) {
    const sw = aspect / imageAspect;
    return { sx: (1 - sw) / 2, sy: 0, sw, sh: 1 };
  }
  const sh = imageAspect / aspect;
  return { sx: 0, sy: (1 - sh) / 2, sw: 1, sh };
}

/** Mélange linéaire de deux couleurs (t = 0 : a, t = 1 : b). */
export function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

/** Couleur « #rrggbb » vers des composantes 0-255. Repli gris si le format est inconnu. */
export function hexToRgb(hex: string): Rgb {
  const match = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!match) return [128, 128, 128];
  const value = parseInt(match[1], 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

/** Texture à partir d'un canvas, en couleurs sRGB. */
export function toTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Copie recadrée et réduite d'une image (« object-fit: cover »), à `width` px de large.
 * Les tableaux sont affichés sur un panneau de quelques dizaines de centimètres : inutile
 * d'envoyer 1 600 px au GPU pour cela.
 */
export function coverCanvas(
  image: CanvasImageSource,
  crop: Crop,
  sourceWidth: number,
  sourceHeight: number,
  width: number,
  aspect: number,
): HTMLCanvasElement {
  const height = Math.round(width / aspect);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.drawImage(
      image,
      crop.sx * sourceWidth,
      crop.sy * sourceHeight,
      crop.sw * sourceWidth,
      crop.sh * sourceHeight,
      0,
      0,
      width,
      height,
    );
  }
  return canvas;
}

/** Applique un recadrage à une texture image (UV de three, origine en bas à gauche). */
export function applyCrop(texture: THREE.Texture, crop: Crop): void {
  texture.repeat.set(crop.sw, crop.sh);
  texture.offset.set(crop.sx, 1 - crop.sy - crop.sh);
}

type DuotoneSource = {
  image: CanvasImageSource;
  width: number;
  height: number;
  crop: Crop;
  aspect: number;
  /** Couleur des ombres (le bleu nuit du musée). */
  shadow: Rgb;
  /** Couleur des lumières (le domaine de la salle). */
  highlight: Rgb;
  /** Voile ajouté par-dessus, comme le « souvenir pâle » de la version sans 3D. */
  veil: Rgb;
  veilAmount: number;
};

/**
 * Version effacée d'une image : niveaux de gris légèrement contrastés, teintés
 * par le domaine (lumières) et par le bleu nuit (ombres), puis voilés. C'est le
 * même traitement que `MemoryImage` en version sans 3D.
 */
export function makeDuotone(source: DuotoneSource): HTMLCanvasElement {
  const outWidth = 640;
  const outHeight = Math.round(outWidth / source.aspect);
  const canvas = document.createElement("canvas");
  canvas.width = outWidth;
  canvas.height = outHeight;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return canvas;

  const { crop } = source;
  ctx.drawImage(
    source.image,
    crop.sx * source.width,
    crop.sy * source.height,
    crop.sw * source.width,
    crop.sh * source.height,
    0,
    0,
    outWidth,
    outHeight,
  );

  const pixels = ctx.getImageData(0, 0, outWidth, outHeight);
  const data = pixels.data;
  for (let i = 0; i < data.length; i += 4) {
    const luminance = (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
    const contrasted = Math.min(1, Math.max(0, (luminance - 0.5) * 1.15 + 0.5));
    for (let c = 0; c < 3; c++) {
      const toned = source.shadow[c] + (source.highlight[c] - source.shadow[c]) * contrasted;
      data[i + c] = toned + (source.veil[c] - toned) * source.veilAmount;
    }
  }
  ctx.putImageData(pixels, 0, 0);
  return canvas;
}

export type PlaqueOptions = {
  /** Largeur de la texture en pixels (1 024 par défaut). */
  width?: number;
  kicker?: string;
  title: string;
  /** Ligne discrète en bas (la source d'un cartel). */
  meta?: string;
  /** Filet coloré sur le bord gauche (plaques de salle). */
  bar?: boolean;
  accent: string;
  ink: string;
  muted: string;
  panel: string;
  displayFont: string;
  sansFont: string;
  aspect: number;
};

function wrapWords(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/**
 * Plaque de texte (petite ligne au-dessus, titre dessous) : le titre se réduit
 * jusqu'à tenir sur au plus trois lignes. Le texte est dessiné une fois, puis
 * reste net quel que soit l'éclairage.
 */
export function drawPlaque(options: PlaqueOptions): HTMLCanvasElement {
  const width = options.width ?? 1024;
  const height = Math.round(width / options.aspect);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  const showBar = options.bar ?? true;
  const bar = showBar ? Math.round(height * 0.04) : 0;
  const pad = Math.round(height * 0.14);

  ctx.globalAlpha = 0.94;
  ctx.fillStyle = options.panel;
  ctx.fillRect(0, 0, width, height);
  ctx.globalAlpha = 1;
  if (showBar) {
    ctx.fillStyle = options.accent;
    ctx.fillRect(0, 0, bar, height);
  }

  const left = bar + pad;
  const maxWidth = width - left - pad;
  ctx.textBaseline = "top";
  let top = pad;

  if (options.kicker) {
    const size = Math.round(height * 0.12);
    ctx.font = `600 ${size}px ${options.sansFont}`;
    ctx.fillStyle = options.muted;
    ctx.fillText(options.kicker, left, top);
    top += size * 1.7;
  }

  // La source, en bas, réserve sa place : le titre ne doit pas la recouvrir.
  let bottomReserved = 0;
  if (options.meta) {
    const metaSize = Math.round(height * 0.1);
    ctx.font = `500 ${metaSize}px ${options.sansFont}`;
    ctx.fillStyle = options.muted;
    ctx.fillText(options.meta, left, height - pad * 0.6 - metaSize);
    bottomReserved = metaSize * 1.8;
  }

  const titleSpace = height - top - pad * 0.7 - bottomReserved;
  const measure = (size: number) => {
    ctx.font = `600 ${size}px ${options.displayFont}`;
    return wrapWords(ctx, options.title, maxWidth);
  };
  let size = Math.round(height * 0.26);
  let lines = measure(size);
  while (lines.length * size * 1.15 > titleSpace && size > 24) {
    size -= 3;
    lines = measure(size);
  }

  ctx.fillStyle = options.ink;
  lines.slice(0, 3).forEach((line, index) => {
    ctx.fillText(line, left, top + index * size * 1.15);
  });
  return canvas;
}
