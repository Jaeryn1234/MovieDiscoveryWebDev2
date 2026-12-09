/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: Helper functions for movie genres.
 * splitGenres turns "Action, Drama" into a list; getAllGenres returns every genre sorted A-Z.
 */

import { Movie } from "@/types/movies";

// Some movies have more than one genre, e.g. "Action, Adventure, Sci-Fi".
// This turns that text into a list: ["Action", "Adventure", "Sci-Fi"]
export const splitGenres = (genre: string) => {
    return genre
        .split(",")
        .map((part) => part.trim())
        .filter((part) => part !== "");
};

// Every genre used by at least one movie, with no duplicates, sorted A-Z
export const getAllGenres = (movies: Movie[]) => {
    const genres: string[] = [];

    movies.forEach((movie) => {
        splitGenres(movie.genre).forEach((genre) => {
            if (!genres.includes(genre)) {
                genres.push(genre);
            }
        });
    });

    return genres.sort();
};
