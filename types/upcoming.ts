export type UpcomingMovie = {
    id: number;
    title: string;
    release_date: string; // "YYYY-MM-DD"
    genre: string;
    description: string;
    image_url: string | null;
};
