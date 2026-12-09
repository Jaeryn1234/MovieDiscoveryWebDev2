/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: The Comment type, matching a row in the comments table.
 */

export type Comment = {
    id: number;
    movie_id: number;
    user_id: string;
    author_name: string;
    content: string;
    rating: number | null; // 1 to 5 stars (null for comments posted before ratings existed)
    created_at: string;
};
