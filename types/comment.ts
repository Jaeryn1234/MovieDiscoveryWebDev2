export type Comment = {
    id: number;
    movie_id: number;
    user_id: string;
    author_name: string;
    content: string;
    rating: number | null; // 1 to 5 stars (null for comments posted before ratings existed)
    created_at: string;
};
