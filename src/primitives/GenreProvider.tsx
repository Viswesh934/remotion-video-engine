import React, { createContext, useContext } from "react";
import { defaultGenre, getGenre, type GenreConfig } from "../genres";

const GenreContext = createContext<GenreConfig>(defaultGenre);

export interface GenreProviderProps {
  genre: GenreConfig | string;
  children: React.ReactNode;
}

export const GenreProvider: React.FC<GenreProviderProps> = ({
  genre,
  children,
}) => {
  const resolved = typeof genre === "string" ? getGenre(genre) : genre;
  return (
    <GenreContext.Provider value={resolved}>{children}</GenreContext.Provider>
  );
};

export const useGenre = (): GenreConfig => useContext(GenreContext);
