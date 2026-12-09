/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This component is a pop-up with a movie's full details.
 * It accepts a movie and onClose, and shows the poster, info, watchlist button and comments.
 * It closes on Escape or a click on the background.
 */

"use client";

import { useEffect } from "react";
import { Star, X } from "lucide-react";
import { Movie } from "@/types/movies";
import { splitGenres } from "@/lib/genres";
import MoviePoster from "@/components/MoviePoster";
import WatchlistButton from "@/components/WatchlistButton";
import MovieComments from "@/components/MovieComments";

type MovieDetailsProps = {
    movie: Movie;
    onClose: () => void;
};

// Pop-up with all of a movie's details, the watchlist button and comments
const MovieDetails = ({ movie, onClose }: MovieDetailsProps) => {
    // Close with the Escape key, and stop the page behind from scrolling while open
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") onClose();
        };

        document.addEventListener("keydown", handleKeyDown);
        document.body.style.overflow = "hidden";

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [onClose]);

    return (
        // Clicking the dark background closes the pop-up
        <div
            className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="movie-details-title"
                className="relative my-8 w-full max-w-4xl rounded-2xl bg-[#151C2E] p-6 text-slate-200 shadow-2xl sm:p-8"
                onClick={(event) => event.stopPropagation()} // clicks inside the pop-up should not close it
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Close"
                    className="absolute right-4 top-4 cursor-pointer rounded-full bg-slate-700/60 p-2 text-white transition hover:bg-slate-600"
                >
                    <X size={20} />
                </button>

                <div className="flex flex-col gap-6 sm:flex-row sm:gap-8">
                    <div className="mx-auto w-44 shrink-0 sm:mx-0 sm:w-56">
                        <MoviePoster title={movie.title} imageUrl={movie.image_url} fit="cover" className="bg-slate-800" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2 id="movie-details-title" className="pr-10 text-3xl font-bold text-white sm:text-4xl">
                            {movie.title}
                        </h2>

                        <p className="mt-2 flex flex-wrap items-center gap-3 text-sm text-slate-300">
                            <span>{movie.release_year}</span>
                            <span className="rounded border border-slate-500 px-1.5 py-0.5 text-xs font-semibold">
                                {movie.age_rating}
                            </span>
                            <span className="flex items-center gap-1 font-semibold text-white">
                                <Star size={16} className="fill-yellow-400 text-yellow-400" />
                                {movie.rating}
                                <span className="font-normal text-slate-400">/ 5</span>
                            </span>
                        </p>

                        <div className="mt-4">
                            <WatchlistButton movieId={movie.id} />
                        </div>

                        <p className="mt-5 leading-relaxed text-slate-200">{movie.description}</p>

                        {/* Label on the left, value on the right, like the example design */}
                        <dl className="mt-6 grid grid-cols-[7rem_1fr] gap-x-4 gap-y-4 text-sm sm:grid-cols-[9rem_1fr]">
                            <dt className="text-slate-400">Genres</dt>
                            <dd className="flex flex-wrap gap-2">
                                {splitGenres(movie.genre).map((genre) => (
                                    <span
                                        key={genre}
                                        className="rounded-full border border-[#6e7075] bg-[#252E45] px-3 py-0.5 text-slate-200"
                                    >
                                        {genre}
                                    </span>
                                ))}
                            </dd>

                            <dt className="text-slate-400">Cast</dt>
                            <dd className="text-slate-200">{movie.cast}</dd>

                            <dt className="text-slate-400">Content Advisory</dt>
                            <dd className="text-slate-200">{movie.content_advisory}</dd>
                        </dl>
                    </div>
                </div>

                <MovieComments movieId={movie.id} />
            </div>
        </div>
    );
};

export default MovieDetails;
