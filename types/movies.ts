/**
 * Author: Jaeyrn
 * Date: December 1, 2026
 * Program: Movie describes the shape of a movie record used by the application.
 * It includes the identifier, title, genre, release year, rating, and movie details.
 * The image URL is nullable to represent movies without a poster image.
 * TypeScript uses this contract to check movie data passed between APIs and UI components.
 * This declaration is erased at runtime and does not validate incoming data.
 */
export type Movie = {
    id: number;
    title: string;
    genre: string;
    release_year: number;
    rating: number;
    age_rating: string;
    description: string;
    cast: string;
    content_advisory: string;
    image_url: string | null;
};
