/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: The UpcomingMovie type, matching a row in the upcoming_movies table.
 */

export type UpcomingMovie = {
    id: number;
    title: string;
    release_date: string; // "YYYY-MM-DD"
    genre: string;
    description: string;
    image_url: string | null;
};
