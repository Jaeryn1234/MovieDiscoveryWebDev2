/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This component is the Browse page banner.
 * It loads upcoming movies from /api/upcoming and shows them in a slideshow
 * with their release date and a countdown.
 */

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Calendar } from "lucide-react";
import { UpcomingMovie } from "@/types/upcoming";
import { splitGenres } from "@/lib/genres";
import MoviePoster from "@/components/MoviePoster";
import Slideshow from "@/components/Slideshow";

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

// Browse page banner: a full-size slideshow of the movies coming out soon, with their release dates
const ComingSoon = () => {
    const [movies, setMovies] = useState<UpcomingMovie[]>([]);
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

    // Shown when there is nothing to slide through
    const message = loading
        ? "Loading upcoming movies..."
        : loadError || "No upcoming movies right now. Check back soon!";

    return (
        <Slideshow
            items={movies}
            label="Coming soon movies"
            heading="Coming Soon"
            subheading="New movies on the way and the day they come out"
            fallback={
                <>
                    {!loading && (
                        <>
                            <Image
                                src="/hero.jpg"
                                fill
                                sizes="100vw"
                                loading="eager"
                                className="object-cover object-center"
                                alt="Movie background"
                            />
                            <div className="absolute inset-0 bg-black/60"></div>
                        </>
                    )}
                    <div className="absolute inset-0 flex items-center justify-center px-6">
                        <p className="rounded-xl bg-black/70 px-6 py-4 text-center text-lg text-slate-200">
                            {message}
                        </p>
                    </div>
                </>
            }
            renderSlide={(movie) => (
                <>
                    <div className="min-w-0 flex-1">
                        <span className="inline-block rounded-full bg-[#673FC7] px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
                            {countdown(movie.release_date)}
                        </span>

                        <h2 className="mt-3 text-3xl font-extrabold text-white drop-shadow-lg sm:text-5xl lg:text-6xl short:mt-2 sm:short:text-4xl">
                            {movie.title}
                        </h2>

                        <p className="mt-4 flex items-center gap-2 text-slate-200 sm:text-lg short:mt-3">
                            <Calendar size={20} className="shrink-0 text-violet-300" />
                            {formatDate(movie.release_date, true)}
                        </p>

                        <div className="mt-4 flex flex-wrap gap-2 short:mt-3">
                            {splitGenres(movie.genre).map((genre) => (
                                <span
                                    key={genre}
                                    className="rounded-full border border-[#6e7075] bg-[#252E45]/80 px-3 py-0.5 text-sm text-slate-200"
                                >
                                    {genre}
                                </span>
                            ))}
                        </div>

                        <p className="mt-4 line-clamp-3 max-w-2xl leading-relaxed text-slate-300 sm:text-lg short:mt-3 short:line-clamp-2">
                            {movie.description}
                        </p>
                    </div>

                    {/* The poster, sharp, on bigger screens. "contain" so title logos are not cut off.
                        It is as tall as the space allows (at most 22.5rem, or 30rem on large screens) and aspect-[2/3] sets its width. */}
                    <div className="hidden aspect-[2/3] h-full max-h-90 shrink-0 md:block lg:max-h-120">
                        <MoviePoster
                            title={movie.title}
                            imageUrl={movie.image_url}
                            fit="contain"
                            className="h-full bg-slate-900/80 shadow-2xl shadow-black/60 ring-1 ring-white/10"
                        />
                    </div>
                </>
            )}
        />
    );
};

export default ComingSoon;
