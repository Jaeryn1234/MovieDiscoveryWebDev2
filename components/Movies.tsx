"use client";

import { useState, useEffect, useContext } from "react";
import { usePathname } from "next/navigation"; //got from ai
import { Movie } from "@/types/movies";
import { AuthContext } from "@/components/AuthProvider";
import SearchBar from "@/components/SearchBar";
import Add from "@/components/Add";
import MoviesList from "@/components/MoviesList";

interface MoviesProp {
    browseQuery?: string;
}

const Movies = ({ browseQuery }: MoviesProp) => {
    // ----- State -----
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingMovie, setEditingMovie] = useState<Movie | null>(null); // movie currently being edited (null = form hidden)
    const [loadError, setLoadError] = useState("");
    const [showAddForm, setShowAddForm] = useState(false);
    const [addedMovieRefresh, setAddedMovieRefresh] = useState(false);
    const [adminQuery, setAdminQuery] = useState("");
    const searchQuery = browseQuery ?? adminQuery; //got from ai to make it reusable
    const { profile } = useContext(AuthContext);
    const isAdmin = profile?.role_id === 1;
    const genres: string[] = [];
    const pathname = usePathname();
    const browsePage = pathname === "/browse";
    const home = pathname === "/";
    const userHome = pathname === "/users";

    for (let i = 0; i < movies.length; i++) { //goes through each movie one at a time
        if (!genres.includes(movies[i].genre)) { //if the genres list does not include the movies list genre yet
            genres.push(movies[i].genre); //then push it to genres list
        }
    }

    const handleEdit = (movie: Movie) => {
        setEditingMovie(movie);
    };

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

            {isAdmin ? (
                <>
                    <div className="mt-5 flex flex-row items-center gap-3">
                        <SearchBar
                            query={adminQuery}
                            setQuery={setAdminQuery}
                        />
                        <div className="mb-7">
                            <Add
                                showForm={showAddForm}
                                setShowForm={setShowAddForm}
                                onMovieAdded={() => setAddedMovieRefresh((value) => !value)}
                            />
                        </div>
                    </div>

                    <MoviesList
                        movies={movies}
                        query={searchQuery}
                        editingMovie={editingMovie}
                        setEditingMovie={setEditingMovie}
                        setMovies={setMovies}
                    />
                </>
            ) : browsePage ? (
                <>
                    <MoviesList
                        movies={movies}
                        query={searchQuery}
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
                        <ul className="flex gap-6 overflow-x-auto [scrollbar-width:none] pb-4 "> {/*scrollbar-width:none got from ai. This hides the scrollbar */}
                            {organizeByGenre(genre).map((movie) => (
                                <li
                                    key={movie.id}
                                    className={
                                        "flex flex-col w-77 h-[32rem] flex-shrink-0 bg-white rounded-xl border p-4 shadow-sm " +
                                        (editingMovie?.id === movie.id
                                            ? "border-blue-500"
                                            : "border-slate-200")
                                    }
                                >
                                    {/* Show fallback text when the poster is missing or fails to load. */}
                                    <div className="relative mx-auto mb-4 aspect-[2/3] w-full max-w-95 overflow-hidden rounded-lg">
                                        {movie.image_url && (
                                            <img
                                                src={movie.image_url}
                                                alt={"Poster for " + movie.title}
                                                className="absolute inset-0 h-full w-full object-contain"
                                                onError={(e) => { //got from ai because we haven't dealt with storing images from supabase. this handles errors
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
        </section>
    );
};

export default Movies;
