import * as THREE from "three";
import type { SurfacePattern } from "../roomTheme";

/*
 * Textures dessinées en code (canvas 512 px), créées une seule fois et
 * partagées : aucun fichier à télécharger, rien de lourd pour un PC modeste.
 * Chaque surface reçoit un clone (même image, répétition propre à sa taille).
 */

type PatternTexture = { texture: THREE.CanvasTexture; meters: number };

const cache = new Map<SurfacePattern, PatternTexture>();

function canvas(size: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const element = document.createElement("canvas");
  element.width = size;
  element.height = size;
  const context = element.getContext("2d");
  if (!context) throw new Error("Canvas 2D indisponible");
  return [element, context];
}

/** Bruit fin en niveaux de gris, centré sur le blanc (texture multipliée par la couleur). */
function speckle(ctx: CanvasRenderingContext2D, size: number, amount: number, seed: number) {
  let s = seed;
  const random = () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
  const image = ctx.getImageData(0, 0, size, size);
  for (let i = 0; i < image.data.length; i += 4) {
    const delta = (random() - 0.5) * amount;
    image.data[i] += delta;
    image.data[i + 1] += delta;
    image.data[i + 2] += delta;
  }
  ctx.putImageData(image, 0, 0);
}

/** Sol vinyle : moucheté très fin, joints de lés discrets tous les 2 m. */
function vinyl(): PatternTexture {
  const size = 512;
  const [element, ctx] = canvas(size);
  ctx.fillStyle = "#f4f4f4";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 22, 7);
  ctx.fillStyle = "rgba(0,0,0,0.10)";
  ctx.fillRect(0, 0, size, 2);
  return { texture: new THREE.CanvasTexture(element), meters: 2 };
}

/** Faux plafond : dalles de 60 cm, joints gris clair. */
function ceilingTiles(): PatternTexture {
  const size = 512;
  const [element, ctx] = canvas(size);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 10, 11);
  ctx.fillStyle = "rgba(60,70,75,0.35)";
  const step = size / 2;
  for (let i = 0; i < 2; i += 1) {
    ctx.fillRect(i * step, 0, 3, size);
    ctx.fillRect(0, i * step, size, 3);
  }
  return { texture: new THREE.CanvasTexture(element), meters: 1.2 };
}

/** Faux plancher technique : dalles de 60 cm, joints sombres, perforations sur une dalle sur deux. */
function techTiles(): PatternTexture {
  const size = 512;
  const [element, ctx] = canvas(size);
  ctx.fillStyle = "#f0f0f0";
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 14, 19);
  const step = size / 2;
  ctx.fillStyle = "rgba(0,0,0,0.18)";
  for (let ty = 0; ty < 2; ty += 1) {
    for (let tx = 0; tx < 2; tx += 1) {
      if ((tx + ty) % 2 === 0) {
        for (let y = 24; y < step - 16; y += 14) {
          for (let x = 24; x < step - 16; x += 14) {
            ctx.beginPath();
            ctx.arc(tx * step + x, ty * step + y, 2.2, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
    }
  }
  ctx.fillStyle = "rgba(20,22,26,0.7)";
  for (let i = 0; i < 2; i += 1) {
    ctx.fillRect(i * step, 0, 4, size);
    ctx.fillRect(0, i * step, size, 4);
  }
  return { texture: new THREE.CanvasTexture(element), meters: 1.2 };
}

/** Bardage de bois clair : lames verticales de 20 cm, teintes et veines variées. */
function woodPlanks(): PatternTexture {
  const size = 512;
  const [element, ctx] = canvas(size);
  const random = seeded(31);
  const plank = size / 8;
  for (let i = 0; i < 8; i += 1) {
    const shade = 225 + Math.floor(random() * 30);
    ctx.fillStyle = `rgb(${shade},${shade - 8},${shade - 22})`;
    ctx.fillRect(i * plank, 0, plank, size);
    ctx.strokeStyle = "rgba(120,85,50,0.18)";
    ctx.lineWidth = 1;
    for (let g = 0; g < 6; g += 1) {
      const x = i * plank + 6 + random() * (plank - 12);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + 4, size * 0.3, x - 4, size * 0.7, x + 2, size);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(70,50,30,0.35)";
    ctx.fillRect(i * plank, 0, 2, size);
  }
  return { texture: new THREE.CanvasTexture(element), meters: 1.6 };
}

/** Dallage de pierre naturelle : dalles rectangulaires décalées, joints clairs. */
function stone(): PatternTexture {
  const size = 512;
  const [element, ctx] = canvas(size);
  const random = seeded(53);
  ctx.fillStyle = "#cfcac0";
  ctx.fillRect(0, 0, size, size);
  const rowH = size / 4;
  for (let row = 0; row < 4; row += 1) {
    let x = row % 2 ? -size / 6 : 0;
    while (x < size) {
      const w = size / 4 + random() * (size / 4);
      const shade = 200 + Math.floor(random() * 50);
      ctx.fillStyle = `rgb(${shade},${shade - 4},${shade - 12})`;
      ctx.fillRect(x + 3, row * rowH + 3, w - 6, rowH - 6);
      x += w;
    }
  }
  speckle(ctx, size, 26, 59);
  return { texture: new THREE.CanvasTexture(element), meters: 2.4 };
}

/** Rideau de velours : plis verticaux (ombre et lumière alternées). */
function curtain(): PatternTexture {
  const size = 512;
  const [element, ctx] = canvas(size);
  const gradient = ctx.createLinearGradient(0, 0, size, 0);
  const folds = 6;
  for (let i = 0; i <= folds * 2; i += 1) {
    gradient.addColorStop(i / (folds * 2), i % 2 ? "#ffffff" : "#9a9a9a");
  }
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  speckle(ctx, size, 8, 71);
  return { texture: new THREE.CanvasTexture(element), meters: 1.5 };
}

const MAKERS: Record<Exclude<SurfacePattern, "plain">, () => PatternTexture> = {
  vinyl,
  ceilingTiles,
  techTiles,
  woodPlanks,
  stone,
  curtain,
};

function base(pattern: SurfacePattern): PatternTexture | null {
  if (pattern === "plain") return null;
  const cached = cache.get(pattern);
  if (cached) return cached;
  const made = MAKERS[pattern]();
  made.texture.colorSpace = THREE.SRGBColorSpace;
  made.texture.wrapS = THREE.RepeatWrapping;
  made.texture.wrapT = THREE.RepeatWrapping;
  made.texture.anisotropy = 4;
  cache.set(pattern, made);
  return made;
}

/** Texture du motif, répétée pour une surface de `width` × `length` mètres. */
export function patternTexture(pattern: SurfacePattern, width: number, length: number): THREE.Texture | null {
  const made = base(pattern);
  if (!made) return null;
  const texture = made.texture.clone();
  texture.repeat.set(width / made.meters, length / made.meters);
  texture.needsUpdate = true;
  return texture;
}

/** Petit générateur pseudo-aléatoire déterministe (le ciel est le même à chaque visite). */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return s / 2147483647;
  };
}

let stars: THREE.CanvasTexture | null = null;

/**
 * Ciel de planétarium : fond bleu nuit, voile de Voie lactée très léger et
 * quelques centaines d'étoiles. 1024 px, répété sur la voûte (motif de 8 m).
 */
export function starTexture(): THREE.CanvasTexture {
  if (stars) return stars;
  const size = 1024;
  const [element, ctx] = canvas(size);
  const random = seeded(2046);
  ctx.fillStyle = "#04060D";
  ctx.fillRect(0, 0, size, size);
  // Voile diffus, comme la Voie lactée vue d'un ciel sans lumière.
  for (let i = 0; i < 5; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const r = 180 + random() * 260;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
    glow.addColorStop(0, i % 2 ? "rgba(90,110,170,0.10)" : "rgba(120,100,160,0.08)");
    glow.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
  }
  for (let i = 0; i < 700; i += 1) {
    const x = random() * size;
    const y = random() * size;
    const big = random() > 0.96;
    const r = big ? 1.6 + random() * 1.2 : 0.5 + random() * 0.9;
    const tint = random();
    const color = tint > 0.9 ? "255,214,170" : tint > 0.8 ? "190,210,255" : "255,255,255";
    ctx.fillStyle = `rgba(${color},${0.35 + random() * 0.65})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  stars = new THREE.CanvasTexture(element);
  stars.colorSpace = THREE.SRGBColorSpace;
  stars.wrapS = THREE.RepeatWrapping;
  stars.wrapT = THREE.RepeatWrapping;
  stars.anisotropy = 4;
  return stars;
}

/** Clone du ciel, répété pour une surface de `width` × `height` mètres (motif de 8 m). */
export function starTextureFor(width: number, height: number): THREE.Texture {
  const texture = starTexture().clone();
  texture.repeat.set(width / 8, height / 8);
  texture.needsUpdate = true;
  return texture;
}

let gasGiant: THREE.CanvasTexture | null = null;

/** Planète géante gazeuse : bandes ocre et crème, sans référence à une planète précise. */
export function gasGiantTexture(): THREE.CanvasTexture {
  if (gasGiant) return gasGiant;
  const width = 512;
  const height = 256;
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  const ctx = element.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");
  const random = seeded(7);
  const palette = ["#E8D3A8", "#D9B47E", "#C9965E", "#EFE1C2", "#B98552", "#DCC08F"];
  let y = 0;
  while (y < height) {
    const band = 6 + random() * 22;
    ctx.fillStyle = palette[Math.floor(random() * palette.length)];
    ctx.fillRect(0, y, width, band);
    y += band;
  }
  ctx.globalAlpha = 0.25;
  for (let i = 0; i < 40; i += 1) {
    ctx.fillStyle = random() > 0.5 ? "#FFF4DC" : "#8E6238";
    ctx.fillRect(0, random() * height, width, 1 + random() * 3);
  }
  ctx.globalAlpha = 1;
  gasGiant = new THREE.CanvasTexture(element);
  gasGiant.colorSpace = THREE.SRGBColorSpace;
  return gasGiant;
}

/** Cliché d'imagerie médicale (radiographie du thorax ou coupe de scanner), dessiné en code. */
const imaging = new Map<string, THREE.CanvasTexture>();

export function imagingTexture(variant: "chest" | "scan"): THREE.CanvasTexture {
  const cached = imaging.get(variant);
  if (cached) return cached;
  const width = 384;
  const height = 480;
  const element = document.createElement("canvas");
  element.width = width;
  element.height = height;
  const ctx = element.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D indisponible");

  ctx.fillStyle = "#05080b";
  ctx.fillRect(0, 0, width, height);
  ctx.strokeStyle = "rgba(205,225,235,0.75)";
  ctx.fillStyle = "rgba(190,210,222,0.18)";
  ctx.lineCap = "round";

  if (variant === "chest") {
    // Silhouette du thorax, colonne et côtes.
    ctx.beginPath();
    ctx.ellipse(width / 2, height * 0.55, width * 0.36, height * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(width / 2, height * 0.12);
    ctx.lineTo(width / 2, height * 0.92);
    ctx.stroke();
    ctx.lineWidth = 6;
    for (let i = 0; i < 9; i += 1) {
      const y = height * (0.24 + i * 0.065);
      const spread = width * (0.2 + Math.sin((i / 8) * Math.PI) * 0.12);
      for (const side of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(width / 2, y);
        ctx.quadraticCurveTo(width / 2 + side * spread, y - 18, width / 2 + side * (spread + 14), y + 26);
        ctx.stroke();
      }
    }
    // Clavicules.
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(width * 0.2, height * 0.17);
    ctx.quadraticCurveTo(width / 2, height * 0.22, width * 0.8, height * 0.17);
    ctx.stroke();
  } else {
    // Coupe axiale du crâne : contour, os, deux hémisphères.
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.ellipse(width / 2, height / 2, width * 0.34, height * 0.36, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = "rgba(170,190,200,0.35)";
    ctx.beginPath();
    ctx.ellipse(width / 2, height / 2, width * 0.3, height * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(20,30,35,0.8)";
    ctx.beginPath();
    ctx.moveTo(width / 2, height * 0.2);
    ctx.lineTo(width / 2, height * 0.8);
    ctx.stroke();
    ctx.strokeStyle = "rgba(220,235,240,0.5)";
    for (let i = 0; i < 7; i += 1) {
      ctx.beginPath();
      ctx.arc(width / 2 + (i % 2 ? 1 : -1) * width * 0.14, height * (0.3 + i * 0.06), 16, 0, Math.PI);
      ctx.stroke();
    }
  }
  // Repères du cliché.
  ctx.fillStyle = "rgba(220,235,240,0.7)";
  ctx.font = "bold 18px sans-serif";
  ctx.fillText(variant === "chest" ? "R" : "AX", 18, 32);

  const texture = new THREE.CanvasTexture(element);
  texture.colorSpace = THREE.SRGBColorSpace;
  imaging.set(variant, texture);
  return texture;
}
