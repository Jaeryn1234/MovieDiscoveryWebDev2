/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component shows the movie grid filtered by search words and genre.
 * Clicking a poster opens its details; admins can edit or delete movies.
 */

"use client";

import { Movie } from "@/types/movies";
import { AuthContext } from "@/components/AuthProvider";
import { useContext, Dispatch, SetStateAction } from "react";
import MovieForm from "@/components/MovieForm";
import MoviePoster from "@/components/MoviePoster";
import { splitGenres } from "@/lib/genres";

type MoviesListProps = {
    movies: Movie[];
    query: string;
    selectedGenre: string;
    onSelectMovie: (movie: Movie) => void; // opens the movie details pop-up
    showAdminTools: boolean; // show Edit / Delete (only for admins on the admin pages)
    editingMovie: Movie | null;
    setEditingMovie: Dispatch<SetStateAction<Movie | null>>;
    setMovies: Dispatch<SetStateAction<Movie[]>>;
};

// editingMovie stores the movie the admin is currently editing, if it contains a movie, that movie is being edited, if it is null, no movie is being edited
const MoviesList = ({
    movies,
    query,
    selectedGenre,
    onSelectMovie,
    showAdminTools,
    editingMovie,
    setEditingMovie,
    setMovies,
}: MoviesListProps) => {

    const { session } = useContext(AuthContext);

    const buttonClass = "w-full rounded-lg px-4 py-2 font-semibold text-white transition cursor-pointer";

    const search = query.trim().toLowerCase();

    //makes search filter look at all movie details
    const matching = movies.filter((movie) => {
        const matchesSearch =
            search === "" ||
            movie.title.toLowerCase().includes(search) ||
            movie.genre.toLowerCase().includes(search) ||
            String(movie.release_year) === search ||
            String(movie.rating) === search ||
            movie.age_rating.toLowerCase().includes(search) ||
            movie.description.toLowerCase().includes(search) ||
            movie.cast.toLowerCase().includes(search) ||
            movie.content_advisory.toLowerCase().includes(search);

        const matchesGenre =
            selectedGenre === "All" ||
            splitGenres(movie.genre).includes(selectedGenre);

        return matchesSearch && matchesGenre;
    });

    const handleEdit = (movie: Movie) => {
        setEditingMovie(movie);
    };

    const handleDelete = async (id: number) => {
        const response = await fetch("/api/movies/" + id, {
            method: "DELETE",
            headers: {
                Authorization: `Bearer ${session?.access_token}`,
            },
        });

        if (response.ok) {
            setMovies(movies.filter((movie) => movie.id !== id));
            if (editingMovie?.id === id) setEditingMovie(null);
        }
    };

    return (
        <section className="pb-10 mt-5">
            {movies.length > 0 && matching.length === 0 && (
                <p className="text-center text-slate-400">No movies found. Try a different name or genre.</p>
            )}

            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {matching.map((movie) => (
                    <li
                        key={movie.id}
                        className={
                            "flex flex-col bg-white rounded-xl border p-4 shadow-sm " +
                            (editingMovie?.id === movie.id
                                ? "border-blue-500"
                                : "border-slate-200")
                        }
                    >
                        {/* Clicking the poster opens the movie's details */}
                        <MoviePoster
                            title={movie.title}
                            imageUrl={movie.image_url}
                            onClick={() => onSelectMovie(movie)}
                            className="mx-auto mb-4 max-w-64"
                        />

                        <p className="text-lg font-bold text-slate-900 mb-2">
                            {movie.title}
                        </p>

                        <p className="text-slate-700">
                            <span className="font-semibold">Release Year:</span>{" "}
                            {movie.release_year}
                        </p>

                        <p className="text-slate-700">
                            <span className="font-semibold">Rating:</span>{" "}
                            {movie.rating}⭐
                        </p>

                        <p className="text-slate-700">
                            <span className="font-semibold">Age Rating:</span>{" "}
                            {movie.age_rating}
                        </p>

                        {showAdminTools && (
                            <div className="mt-5 flex gap-2">
                                <button
                                    type="button"
                                    className={buttonClass + " bg-blue-600 hover:bg-blue-700"}
                                    onClick={() => handleEdit(movie)}
                                >
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    className={buttonClass + " bg-red-600 hover:bg-red-700"}
                                    onClick={() => handleDelete(movie.id)}
                                >
                                    Delete
                                </button>
                            </div>
                        )}
                    </li>
                ))}
            </ul>

            {editingMovie && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
                    <div className="w-full translate-y-4 max-w-2xl mx-4">
                        <h2 className="text-xl font-bold text-white mb-4 text-center">
                            Editing: {editingMovie.title}
                        </h2>

                        {/*Check this out from ai */}
                        <MovieForm
                            movie={editingMovie}
                            onSave={(updatedMovie) => {
                                setMovies(
                                    movies.map((movie) =>
                                        movie.id === updatedMovie.id
                                            ? updatedMovie
                                            : movie
                                    )
                                );

                                setEditingMovie(null);
                            }}
                            onHide={() => setEditingMovie(null)}
                        />
                    </div>
                </div>
            )}
        </section>
    );
};

export default MoviesList;
