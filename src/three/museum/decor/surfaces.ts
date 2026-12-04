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

function base(pattern: SurfacePattern): PatternTexture | null {
  if (pattern === "plain") return null;
  const cached = cache.get(pattern);
  if (cached) return cached;
  const made = pattern === "vinyl" ? vinyl() : ceilingTiles();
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
