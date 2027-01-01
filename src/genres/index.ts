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
export { investigationBoardGenre } from "./investigation-board";
export { doodleGenre } from "./doodle";

import { stickInkGenre } from "./stick-ink";
import { editorialPaperGenre } from "./editorial-paper";
import { blueprintLightGenre } from "./blueprint-light";
import { investigationBoardGenre } from "./investigation-board";
import { doodleGenre } from "./doodle";
import type { GenreConfig } from "./types";

export const genres: Record<string, GenreConfig> = {
  [stickInkGenre.id]: stickInkGenre,
  [editorialPaperGenre.id]: editorialPaperGenre,
  [blueprintLightGenre.id]: blueprintLightGenre,
  [investigationBoardGenre.id]: investigationBoardGenre,
  [doodleGenre.id]: doodleGenre,
};

export const defaultGenre: GenreConfig = stickInkGenre;

export const getGenre = (id?: string): GenreConfig => {
  if (!id) return defaultGenre;
  return genres[id] ?? defaultGenre;
};
