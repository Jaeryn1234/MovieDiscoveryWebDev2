/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component is the Home page banner.
 * It loads movies from /api/movies and shows the highest rated ones in a slideshow.
 * "More Info" opens the movie's details pop-up.
 */

"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Info, Star } from "lucide-react";
import { Movie } from "@/types/movies";
import { splitGenres } from "@/lib/genres";
import MoviePoster from "@/components/MoviePoster";
import MovieDetails from "@/components/MovieDetails";
import Slideshow from "@/components/Slideshow";

interface HeaderProps {
    heading: string;
    subheading: string,
    children?: React.ReactNode;
}

const FEATURED_COUNT = 8; // how many movies the slideshow shows

// Home page banner: a full-size slideshow of the highest rated movies
const Hero = ({heading, subheading, children}: HeaderProps) => {
    const [movies, setMovies] = useState<Movie[]>([]);
    const [loaded, setLoaded] = useState(false);
    const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null); // movie shown in the details pop-up

    useEffect(() => {
        const loadMovies = async () => {
            try {
                const response = await fetch("/api/movies");

                if (response.ok) {
                    setMovies(await response.json());
                } else {
                    console.log("Failed to load movies for the slideshow:", response.status);
                }
            } catch (error) {
                console.log("Failed to load movies for the slideshow:", error);
            }

            setLoaded(true);
        };

        loadMovies();
    }, []);

    // The highest rated movies are the ones shown in the slideshow
    const featured = [...movies].sort((a, b) => b.rating - a.rating).slice(0, FEATURED_COUNT);

    return (
        <>
            <Slideshow
                items={featured}
                label="Top rated movies"
                heading={heading}
                subheading={subheading}
                paused={selectedMovie !== null}
                // No movies (still loading, or none in the database): once loading is done, show the original background picture
                fallback={loaded && (
                    <>
                        <Image
                            src="/hero.jpg"
                            fill
                            sizes="100vw"
                            loading="eager"
                            className="object-cover object-center"
                            alt="Movie background"
                        />
                        <div className="absolute inset-0 bg-black/50"></div>
                    </>
                )}
                renderSlide={(movie) => (
                    <>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-bold uppercase tracking-[0.25em] text-violet-300">
                                Top Rated
                            </p>

                            <h2 className="mt-3 text-3xl font-extrabold text-white drop-shadow-lg sm:text-5xl lg:text-6xl short:mt-2 sm:short:text-4xl">
                                {movie.title}
                            </h2>

                            <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-slate-200 short:mt-3">
                                <span>{movie.release_year}</span>
                                <span className="rounded border border-slate-400 px-1.5 text-sm">{movie.age_rating}</span>
                                <span className="flex items-center gap-1">
                                    <Star size={16} className="fill-yellow-400 text-yellow-400" />
                                    {movie.rating}
                                </span>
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

                            <button
                                type="button"
                                onClick={() => setSelectedMovie(movie)}
                                className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#673FC7] px-6 py-3 font-semibold text-white transition hover:bg-[#5a35b0] short:mt-4"
                            >
                                <Info size={20} />
                                More Info
                            </button>
                        </div>

                        {/* The poster itself, sharp, on bigger screens. It is as tall as the space allows
                            (at most 22.5rem, or 30rem on large screens) and aspect-[2/3] sets its width to match. */}
                        <div className="hidden aspect-[2/3] h-full max-h-90 shrink-0 md:block lg:max-h-120">
                            <MoviePoster
                                title={movie.title}
                                imageUrl={movie.image_url}
                                fit="cover"
                                onClick={() => setSelectedMovie(movie)}
                                className="h-full bg-slate-800 shadow-2xl shadow-black/60 ring-1 ring-white/10"
                            />
                        </div>
                    </>
                )}
            >
                {children}
            </Slideshow>

            {/* Outside the slideshow, so swiping or hovering inside the pop-up doesn't move the slides behind it */}
            {selectedMovie && (
                <MovieDetails movie={selectedMovie} onClose={() => setSelectedMovie(null)} />
            )}
        </>
    );
};

export default Hero;
