/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This component shows a movie poster.
 * It accepts a title, image URL and optional onClick; shows "No picture" if the image is missing or fails.
 */

"use client";

import { useState } from "react";
import Image from "next/image";

type MoviePosterProps = {
    title: string;
    imageUrl: string | null;
    onClick?: () => void; // when given, the poster becomes a button
    fit?: "contain" | "cover";
    className?: string;
};

// Shows a movie poster, or "No picture" when it is missing or fails to load
const MoviePoster = ({ title, imageUrl, onClick, fit = "contain", className = "" }: MoviePosterProps) => {
    // Remember which image failed, so a different image gets a fresh try
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const showImage = imageUrl && failedUrl !== imageUrl;

    const boxClass = "relative block aspect-[2/3] w-full overflow-hidden rounded-lg " + className;

    const content = showImage ? (
        // unoptimized: posters can be any web address an admin enters, so they are loaded as-is
        // instead of going through Next.js image optimization (which only allows listed websites)
        <Image
            src={imageUrl}
            alt={"Poster for " + title}
            fill
            unoptimized
            className={fit === "cover" ? "object-cover" : "object-contain"}
            onError={() => setFailedUrl(imageUrl)}
        />
    ) : (
        <span className="absolute inset-0 flex items-center justify-center p-3 text-center text-sm text-slate-400">
            No picture
        </span>
    );

    if (onClick) {
        return (
            <button
                type="button"
                onClick={onClick}
                aria-label={"Show details for " + title}
                className={boxClass + " cursor-pointer transition hover:opacity-85 focus-visible:outline-3 focus-visible:outline-[#673FC7]"}
            >
                {content}
            </button>
        );
    }

    return <div className={boxClass}>{content}</div>;
};

export default MoviePoster;
