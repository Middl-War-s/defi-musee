export type Palette = {
  bg: string;
  surface: string;
  accent: string;
  accent2: string;
  text: string;
  muted: string;
  fontDisplay: string;
  fontSans: string;
};

let cached: Palette | null = null;

/**
 * Tokens du design system, lus une fois dans la page : la 3D utilise les mêmes
 * couleurs que le reste du site (app/globals.css). Les valeurs de repli ne
 * servent que si la variable CSS n'est pas exposée.
 */
export function palette(): Palette {
  if (cached) return cached;
  const style = getComputedStyle(document.documentElement);
  const read = (name: string, fallback: string) => style.getPropertyValue(name).trim() || fallback;
  cached = {
    bg: read("--color-bg", "#081421"),
    surface: read("--color-surface", "#102a43"),
    accent: read("--color-accent", "#00d9ff"),
    accent2: read("--color-accent2", "#8b5cf6"),
    text: read("--color-text", "#f2f6fa"),
    muted: read("--color-muted", "#9fb3c8"),
    fontDisplay: read("--font-space-grotesk", "sans-serif"),
    fontSans: read("--font-inter", "sans-serif"),
  };
  return cached;
}
