/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This page shows the signed-in user's watchlist.
 * It loads saved movies from /api/watchlist using the session token.
 * Users can open a movie's details or remove it; guests are asked to sign in.
 */

"use client";

import Link from "next/link";
import { useContext, useEffect, useState } from "react";
import { Movie } from "@/types/movies";
import { AuthContext } from "@/components/AuthProvider";
import MoviePoster from "@/components/MoviePoster";
import MovieDetails from "@/components/MovieDetails";

const WatchlistPage = () => {
    const { session } = useContext(AuthContext);
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
    const [refresh, setRefresh] = useState(false); // flipped to reload the list
    const token = session?.access_token;

    // ----- Load the signed-in user's watchlist -----
    useEffect(() => {
        if (!token) return;

        const loadWatchlist = async () => {
            try {
                const response = await fetch("/api/watchlist", {
                    headers: { Authorization: `Bearer ${token}` },
                });

                if (response.ok) {
                    setMovies(await response.json());
                    setLoadError("");
                } else {
                    setLoadError("Your watchlist could not be loaded.");
                }
            } catch {
                setLoadError("Could not connect to the server.");
            }

            setLoading(false);
        };

        loadWatchlist();
    }, [token, refresh]);

    const handleRemove = async (id: number) => {
        const response = await fetch("/api/watchlist/" + id, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
        });

        if (response.ok) {
            setMovies(movies.filter((movie) => movie.id !== id));
        }
    };

    // The movie may have been removed inside the pop-up, so reload when it closes
    const handleClose = () => {
        setSelectedMovie(null);
        setRefresh((value) => !value);
    };

    return (
        <main className="mx-auto min-h-screen w-full max-w-6xl px-6 py-10">
            <h1 className="text-3xl font-bold text-white">My Watchlist</h1>

            {!session ? (
                <p className="mt-6 text-slate-300">
                    <Link href="/signIn" className="font-semibold text-blue-400 hover:underline">Sign in</Link>
                    {" or "}
                    <Link href="/signUp" className="font-semibold text-blue-400 hover:underline">create an account</Link>
                    {" to save movies to your watchlist."}
                </p>
            ) : (
                <>
                    {loading && <p className="mt-6 text-slate-400">Loading your watchlist...</p>}
                    {loadError && <p className="mt-6 text-red-400">{loadError}</p>}
                    {!loading && !loadError && movies.length === 0 && (
                        <p className="mt-6 text-slate-300">
                            Your watchlist is empty. Open a movie on the{" "}
                            <Link href="/browse" className="font-semibold text-blue-400 hover:underline">Browse</Link>
                            {" page and click \"Add to Watchlist\"."}
                        </p>
                    )}

                    <ul className="mt-6 grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
                        {movies.map((movie) => (
                            <li key={movie.id} className="flex flex-col">
                                <MoviePoster
                                    title={movie.title}
                                    imageUrl={movie.image_url}
                                    onClick={() => setSelectedMovie(movie)}
                                    fit="cover"
                                    className="bg-slate-800"
                                />
                                <p className="mt-2 font-semibold text-white">{movie.title}</p>
                                <p className="text-sm text-slate-400">{movie.release_year}</p>
                                <button
                                    type="button"
                                    onClick={() => handleRemove(movie.id)}
                                    className="mt-2 cursor-pointer self-start text-sm text-red-400 hover:underline"
                                >
                                    Remove
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}

            {selectedMovie && <MovieDetails movie={selectedMovie} onClose={handleClose} />}
        </main>
    );
};

export default WatchlistPage;
