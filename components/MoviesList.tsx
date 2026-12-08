"use client";

import { Movie } from "@/types/movies";
import { AuthContext } from "@/components/AuthProvider";
import { useContext, Dispatch, SetStateAction } from "react";
import MovieForm from "@/components/MovieForm";

type MoviesListProps = {
    movies: Movie[];
    query: string;
    editingMovie: Movie | null;
    setEditingMovie: Dispatch<SetStateAction<Movie | null>>;
    setMovies: Dispatch<SetStateAction<Movie[]>>;
};

// editingMovie stores the movie the admin is currently editing, if it contains a movie, that movie is being edited, if it is null, no movie is being edited
const MoviesList = ({
    movies,
    query,
    editingMovie,
    setEditingMovie,
    setMovies,
}: MoviesListProps) => {

    const { profile, session } = useContext(AuthContext);

    const buttonClass = "w-full rounded-lg px-4 py-2 font-semibold text-white transition cursor-pointer";

    const matching = movies.filter((movie) =>
        movie.title.toLowerCase().includes(query.toLowerCase()) ||
        movie.genre.toLowerCase().includes(query.toLowerCase()) ||
        String(movie.release_year).includes(query) ||
        String(movie.rating).includes(query) ||
        movie.age_rating.toLowerCase().includes(query.toLowerCase()) ||
        movie.description.toLowerCase().includes(query.toLowerCase()) ||
        movie.cast.toLowerCase().includes(query.toLowerCase()) ||
        movie.content_advisory.toLowerCase().includes(query.toLowerCase())
    );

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
                        {/* Show fallback text when the poster is missing or fails to load. */}
                        <div className="relative mx-auto mb-4 aspect-[2/3] w-full max-w-64 overflow-hidden rounded-lg">
                            {movie.image_url && (
                                <img
                                    src={movie.image_url}
                                    alt={"Poster for " + movie.title}
                                    className="absolute inset-0 h-full w-full object-contain"
                                    onError={(e) => {
                                        e.currentTarget.classList.add("hidden");
                                        e.currentTarget.nextElementSibling?.classList.remove("hidden");
                                    }}
                                />
                            )}

                            <span
                                className={
                                    "absolute inset-0 flex items-center justify-center text-sm text-slate-400" +
                                    (movie.image_url ? " hidden" : "")
                                }
                            >
                                No picture
                            </span>
                        </div>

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

                        {profile?.role_id === 1 && (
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
