/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This component adds or removes a movie from the user's watchlist.
 * It accepts a movieId; guests see a link to sign in instead.
 */

"use client";

import Link from "next/link";
import { useContext, useEffect, useState } from "react";
import { BookmarkCheck, Plus } from "lucide-react";
import { AuthContext } from "@/components/AuthProvider";

type WatchlistButtonProps = {
    movieId: number;
};

const buttonClass = "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition";

// Add or remove a movie from the watchlist. Guests are asked to sign in instead.
const WatchlistButton = ({ movieId }: WatchlistButtonProps) => {
    const { session } = useContext(AuthContext);
    const [inWatchlist, setInWatchlist] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const token = session?.access_token;

    // Check whether this movie is already in the user's watchlist
    useEffect(() => {
        if (!token) return;

        const checkWatchlist = async () => {
            const response = await fetch("/api/watchlist/" + movieId, {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data: { inWatchlist: boolean } = await response.json();
                setInWatchlist(data.inWatchlist);
            }
        };

        checkWatchlist();
    }, [token, movieId]);

    if (!session) {
        return (
            <Link href="/signIn" className={buttonClass + " border border-slate-500 text-slate-200 hover:border-[#673FC7]"}>
                <Plus size={16} />
                Sign in to add to Watchlist
            </Link>
        );
    }

    const handleToggle = async () => {
        setSaving(true);
        setError("");

        const response = inWatchlist
            ? await fetch("/api/watchlist/" + movieId, {
                method: "DELETE",
                headers: { Authorization: `Bearer ${token}` },
            })
            : await fetch("/api/watchlist", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ movie_id: movieId }),
            });

        if (response.ok) {
            setInWatchlist(!inWatchlist);
        } else {
            setError("Could not update your watchlist.");
        }

        setSaving(false);
    };

    return (
        <div className="flex flex-col items-start gap-1">
            <button
                type="button"
                onClick={handleToggle}
                disabled={saving}
                aria-pressed={inWatchlist}
                className={
                    buttonClass + " cursor-pointer disabled:opacity-60 " +
                    (inWatchlist
                        ? "bg-emerald-600 text-white hover:bg-emerald-700"
                        : "bg-[#673FC7] text-white hover:bg-[#5832b0]")
                }
            >
                {inWatchlist ? <BookmarkCheck size={16} /> : <Plus size={16} />}
                {inWatchlist ? "In your Watchlist" : "Add to Watchlist"}
            </button>
            {error && <p className="text-xs text-red-400">{error}</p>}
        </div>
    );
};

export default WatchlistButton;
