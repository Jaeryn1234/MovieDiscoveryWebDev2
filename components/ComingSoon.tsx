"use client";

import { useEffect, useState } from "react";
import { Calendar } from "lucide-react";
import { UpcomingMovie } from "@/types/upcoming";
import { splitGenres } from "@/lib/genres";
import MoviePoster from "@/components/MoviePoster";

// "2026-12-18" -> a Date in the user's own time zone.
// (new Date("2026-12-18") would use UTC and can show the day before in North America)
const toLocalDate = (releaseDate: string) => {
    const [year, month, day] = releaseDate.split("-").map(Number);
    return new Date(year, month - 1, day);
};

const formatDate = (releaseDate: string, long = false) =>
    toLocalDate(releaseDate).toLocaleDateString("en-US", {
        weekday: long ? "long" : undefined,
        month: long ? "long" : "short",
        day: "numeric",
        year: "numeric",
    });

// "Out today", "Out tomorrow" or "In 11 days"
const countdown = (releaseDate: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const days = Math.round((toLocalDate(releaseDate).getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (days <= 0) return "Out today";
    if (days === 1) return "Out tomorrow";
    return "In " + days + " days";
};

// Big featured movie at the top, with a row of the other upcoming movies to pick from
const ComingSoon = () => {
    const [movies, setMovies] = useState<UpcomingMovie[]>([]);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");

    useEffect(() => {
        const loadUpcoming = async () => {
            try {
                const response = await fetch("/api/upcoming");

                if (response.ok) {
                    setMovies(await response.json());
                } else {
                    console.log("Failed to load upcoming movies:", response.status, await response.text());
                    setLoadError("Coming soon movies could not be loaded.");
                }
            } catch {
                setLoadError("Could not connect to the server.");
            }

            setLoading(false);
        };

        loadUpcoming();
    }, []);

    // The movie the user clicked, or the next one to come out
    const featured = movies.find((movie) => movie.id === selectedId) ?? movies[0];

    return (
        <section className="relative mb-6 min-h-[26rem] w-full overflow-hidden border-b-4 border-[#673FC7]">
            {/* Blurred copy of the featured poster as the background */}
            {featured?.image_url && (
                <img
                    src={featured.image_url}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-2xl"
                />
            )}
            <div className="absolute inset-0 bg-linear-to-r from-[#0A101E] via-[#0A101E]/85 to-[#0A101E]/50" />

            <div className="relative mx-auto max-w-6xl px-6 py-10">
                <h1 className="text-sm font-bold uppercase tracking-[0.2em] text-violet-300">Coming Soon</h1>

                {loading && <p className="mt-6 text-slate-400">Loading upcoming movies...</p>}
                {loadError && <p className="mt-6 text-slate-400">{loadError}</p>}
                {!loading && !loadError && movies.length === 0 && (
                    <p className="mt-6 text-slate-400">No upcoming movies right now. Check back soon!</p>
                )}

                {featured && (
                    <>
                        <div className="mt-5 flex flex-col gap-6 sm:flex-row sm:items-center sm:gap-8">
                            <div className="w-40 shrink-0 sm:w-52">
                                <MoviePoster
                                    title={featured.title}
                                    imageUrl={featured.image_url}
                                    fit="cover"
                                    className="bg-slate-800 shadow-2xl"
                                />
                            </div>

                            <div className="max-w-2xl">
                                <h2 className="text-3xl font-bold text-white sm:text-4xl">{featured.title}</h2>

                                <p className="mt-3 flex flex-wrap items-center gap-3 text-slate-200">
                                    <span className="flex items-center gap-2">
                                        <Calendar size={18} className="text-violet-300" />
                                        {formatDate(featured.release_date, true)}
                                    </span>
                                    <span className="rounded-full bg-[#673FC7] px-3 py-0.5 text-sm font-semibold text-white">
                                        {countdown(featured.release_date)}
                                    </span>
                                </p>

                                <div className="mt-3 flex flex-wrap gap-2">
                                    {splitGenres(featured.genre).map((genre) => (
                                        <span
                                            key={genre}
                                            className="rounded-full border border-[#6e7075] bg-[#252E45]/80 px-3 py-0.5 text-sm text-slate-200"
                                        >
                                            {genre}
                                        </span>
                                    ))}
                                </div>

                                <p className="mt-4 leading-relaxed text-slate-300">{featured.description}</p>
                            </div>
                        </div>

                        {/* Pick another upcoming movie to feature. scrollbar-width:none hides the scrollbar */}
                        <ul className="mt-8 flex gap-4 overflow-x-auto pb-2 [scrollbar-width:none]">
                            {movies.map((movie) => (
                                <li key={movie.id} className="w-28 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setSelectedId(movie.id)}
                                        aria-pressed={movie.id === featured.id}
                                        className={
                                            "w-full cursor-pointer rounded-lg p-1.5 text-left transition " +
                                            (movie.id === featured.id
                                                ? "bg-[#673FC7]/30 ring-2 ring-[#673FC7]"
                                                : "hover:bg-white/10")
                                        }
                                    >
                                        <MoviePoster title={movie.title} imageUrl={movie.image_url} fit="cover" className="bg-slate-800" />
                                        <span className="mt-2 line-clamp-2 block text-xs font-semibold text-white">{movie.title}</span>
                                        <span className="block text-xs text-slate-400">{formatDate(movie.release_date)}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </div>
        </section>
    );
};

export default ComingSoon;
