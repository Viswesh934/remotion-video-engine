export type {
  GenreConfig,
  GenreMotion,
  GenrePalette,
  GenreTypography,
  SafeZone,
  BackgroundPattern,
} from "./types";

export { stickInkGenre } from "./stick-ink";
export { editorialPaperGenre } from "./editorial-paper";
export { blueprintLightGenre } from "./blueprint-light";

import { stickInkGenre } from "./stick-ink";
import { editorialPaperGenre } from "./editorial-paper";
import { blueprintLightGenre } from "./blueprint-light";
import type { GenreConfig } from "./types";

export const genres: Record<string, GenreConfig> = {
  [stickInkGenre.id]: stickInkGenre,
  [editorialPaperGenre.id]: editorialPaperGenre,
  [blueprintLightGenre.id]: blueprintLightGenre,
};

export const defaultGenre: GenreConfig = stickInkGenre;

export const getGenre = (id?: string): GenreConfig => {
  if (!id) return defaultGenre;
  return genres[id] ?? defaultGenre;
};
