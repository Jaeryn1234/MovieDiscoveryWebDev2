/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This file has two star components.
 * StarRating shows a read-only 1-5 star rating.
 * StarRatingInput lets the user click stars to choose a rating.
 */

"use client";

import { useState } from "react";
import { Star } from "lucide-react";

const stars = [1, 2, 3, 4, 5];
const labels = ["", "Terrible", "Bad", "Okay", "Good", "Amazing"];

type StarRatingProps = {
    rating: number;
    size?: number;
};

// Read-only stars, e.g. 4 -> ★★★★☆
export const StarRating = ({ rating, size = 16 }: StarRatingProps) => {
    return (
        <span className="inline-flex items-center gap-0.5" role="img" aria-label={"Rated " + rating + " out of 5 stars"}>
            {stars.map((star) => (
                <Star
                    key={star}
                    size={size}
                    className={star <= rating ? "fill-yellow-400 text-yellow-400" : "text-slate-600"}
                />
            ))}
        </span>
    );
};

type StarRatingInputProps = {
    value: number; // 0 means no stars chosen yet
    onChange: (rating: number) => void;
};

// Clickable stars for choosing a rating. Hovering previews the rating before clicking.
export const StarRatingInput = ({ value, onChange }: StarRatingInputProps) => {
    const [hovered, setHovered] = useState(0);
    const shown = hovered || value; // show the hovered rating, otherwise the chosen one

    return (
        <div className="flex items-center gap-3">
            {/* radiogroup lets screen readers announce this as "choose one of 5" */}
            <div role="radiogroup" aria-label="Your rating" className="flex" onMouseLeave={() => setHovered(0)}>
                {stars.map((star) => (
                    <button
                        key={star}
                        type="button"
                        role="radio"
                        aria-checked={value === star}
                        aria-label={star + (star === 1 ? " star" : " stars")}
                        onClick={() => onChange(star)}
                        onMouseEnter={() => setHovered(star)}
                        className="cursor-pointer p-0.5 transition hover:scale-110"
                    >
                        <Star
                            size={26}
                            className={star <= shown ? "fill-yellow-400 text-yellow-400" : "text-slate-500"}
                        />
                    </button>
                ))}
            </div>
            <span className="text-sm text-slate-300">{shown > 0 ? labels[shown] : "Choose a rating"}</span>
        </div>
    );
};
