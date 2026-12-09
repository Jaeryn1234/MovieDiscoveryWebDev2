/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component loads all movies from /api/movies and displays them.
 * On Home it shows rows by genre; on Browse and admin pages it shows search, genre filters and a grid.
 * Admins on admin pages also get Add, Edit and Delete tools.
 */

"use client";

import { useState, useEffect, useContext } from "react";
import { usePathname } from "next/navigation"; //got from ai
import { Movie } from "@/types/movies";
import { AuthContext } from "@/components/AuthProvider";
import SearchBar from "@/components/SearchBar";
import Add from "@/components/Add";
import MoviesList from "@/components/MoviesList";
import GenreChips from "@/components/GenreChips";
import MoviePoster from "@/components/MoviePoster";
import MovieDetails from "@/components/MovieDetails";
import { getAllGenres } from "@/lib/genres";

const Movies = () => {
    // ----- State -----
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingMovie, setEditingMovie] = useState<Movie | null>(null); // movie currently being edited (null = form hidden)
    const [loadError, setLoadError] = useState("");
    const [showAddForm, setShowAddForm] = useState(false);
    const [addedMovieRefresh, setAddedMovieRefresh] = useState(false);
    const [query, setQuery] = useState(""); // what the user typed in the search bar
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null); // movie shown in the details pop-up (null = closed)
    const [selectedGenre, setSelectedGenre] = useState("All");
    const chipGenres = getAllGenres(movies); // genres for the filter chips
    // Go back to "All" if the selected genre no longer has any movies (e.g. its last movie was deleted)
    const activeGenre = chipGenres.includes(selectedGenre) ? selectedGenre : "All";
    const { profile } = useContext(AuthContext);
    const isAdmin = profile?.role_id === 1;
    const genres: string[] = [];
    const pathname = usePathname();
    const browsePage = pathname === "/browse";
    const home = pathname === "/";
    const userHome = pathname === "/users";
    const adminPage = pathname.startsWith("/admin");
    // Admins only get the Add / Edit / Delete tools on the admin pages.
    // On the customer pages (Home, Browse) they see exactly what customers see.
    const showAdminTools = isAdmin && adminPage;

    for (let i = 0; i < movies.length; i++) { //goes through each movie one at a time
        if (!genres.includes(movies[i].genre)) { //if the genres list does not include the movies list genre yet
            genres.push(movies[i].genre); //then push it to genres list
        }
    }
    genres.sort()

    // ----- Load movies from the API -----
    useEffect(() => {
        const loadMovies = async () => {
            setLoading(true);
            setLoadError("");

            try {
                const response = await fetch("/api/movies");

                if (response.ok) {
                    const data: Movie[] = await response.json();
                    setMovies(data);
                } else {
                    // Error responses may have an empty body, so read it as text instead of JSON
                    console.log("Failed to load movies:", response.status, await response.text());
                    setLoadError("Could not load movies (error " + response.status + ").");
                }
            } catch (error) {
                console.log("Failed to load movies:", error);
                setLoadError("Could not connect to the server.");
            }

            setLoading(false);
        };

        loadMovies();
    }, [addedMovieRefresh]); // Reload after a movie is added

    const organizeByGenre = (genre: string) => {
        return movies.filter((movie) => movie.genre === genre);
    };

    return (
        <section className="px-6 pb-10">
            {loading && <p className="text-sm text-slate-500 mb-4">Loading movies...</p>}

            {loadError && (
                <p className="mb-4 rounded-lg bg-red-100 p-3 text-center font-medium text-red-800">{loadError}</p>
            )}

            {!loading && !loadError && movies.length === 0 && (
                <p className="text-center text-slate-500">No movies yet.</p>
            )}

            {adminPage || browsePage ? (
                <>
                    <div className="mt-5 flex flex-row items-center gap-3">
                        <SearchBar
                            query={query}
                            setQuery={setQuery}
                        />
                        {showAdminTools && (
                            <div className="mb-7">
                                <Add
                                    showForm={showAddForm}
                                    setShowForm={setShowAddForm}
                                    onMovieAdded={() => setAddedMovieRefresh((value) => !value)}
                                />
                            </div>
                        )}
                    </div>

                    {chipGenres.length > 0 && (
                        <GenreChips
                            genres={chipGenres}
                            selectedGenre={activeGenre}
                            setSelectedGenre={setSelectedGenre}
                        />
                    )}

                    <MoviesList
                        movies={movies}
                        query={query}
                        selectedGenre={activeGenre}
                        onSelectMovie={setSelectedMovie}
                        showAdminTools={showAdminTools}
                        editingMovie={editingMovie}
                        setEditingMovie={setEditingMovie}
                        setMovies={setMovies}
                    />
                </>
            ) : home || userHome ? (
                genres.map((genre) => (
                    <section className="p-4" key={genre}>
                        <div className="flex flex-row">
                            <div className="border-l-8 border-[#673FC7] w-1 h-12 rounded-2xl mb-4 mt-5 flex items-center"></div>
                            <h2 className="text-2xl font-bold text-white mx-4 mt-6">{genre}</h2>
                        </div>
                        <ul className="flex gap-6 overflow-x-auto scrollbar-none pb-4 "> {/*scrollbar-none (scrollbar-width: none) got from ai. This hides the scrollbar */}
                            {organizeByGenre(genre).map((movie) => (
                                <li
                                    key={movie.id}
                                    className={
                                        "flex flex-col w-77 h-128 shrink-0 bg-white rounded-xl border p-4 shadow-sm " +
                                        (editingMovie?.id === movie.id
                                            ? "border-blue-500"
                                            : "border-slate-200")
                                    }
                                >
                                    {/* Clicking the poster opens the movie's details */}
                                    <MoviePoster
                                        title={movie.title}
                                        imageUrl={movie.image_url}
                                        onClick={() => setSelectedMovie(movie)}
                                        className="mx-auto mb-4 max-w-95"
                                    />

                                    <div className="rounded-lg bg-blue-100 p-3">
                                        <p className="text-sm md:text-lg font-bold text-slate-900 mb-2">{movie.title}</p>

                                        <p className="text-xs md:text-base text-slate-700">
                                            <span className="font-semibold">Release Year:</span> {movie.release_year}
                                        </p>

                                        <p className="text-xs md:text-base text-slate-700">
                                            <span className="font-semibold">Rating:</span> {movie.rating}⭐
                                        </p>

                                        <p className="text-xs md:text-base text-slate-700">
                                            <span className="font-semibold">Age Rating:</span> {movie.age_rating}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                ))
            ) : null}

            {selectedMovie && (
                <MovieDetails movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
            )}
        </section>
    );
};

export default Movies;
