"use client";

import Link from "next/link";
import { useContext, useEffect, useState } from "react";
import { MessageCircle, Trash2 } from "lucide-react";
import { AuthContext } from "@/components/AuthProvider";
import { Comment } from "@/types/comment";

type MovieCommentsProps = {
    movieId: number;
};

const maxLength = 500;

// Everyone can read comments, but only signed-in users can write them
const MovieComments = ({ movieId }: MovieCommentsProps) => {
    const { session, profile } = useContext(AuthContext);
    const [comments, setComments] = useState<Comment[]>([]);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [text, setText] = useState("");
    const [posting, setPosting] = useState(false);
    const [postError, setPostError] = useState("");
    const isAdmin = profile?.role_id === 1;

    // ----- Load this movie's comments -----
    useEffect(() => {
        const loadComments = async () => {
            try {
                const response = await fetch("/api/movies/" + movieId + "/comments");

                if (response.ok) {
                    setComments(await response.json());
                } else {
                    setLoadError("Comments could not be loaded.");
                }
            } catch {
                setLoadError("Could not connect to the server.");
            }

            setLoading(false);
        };

        loadComments();
    }, [movieId]);

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPostError("");

        if (text.trim() === "") {
            setPostError("Comment cannot be empty.");
            return;
        }

        setPosting(true);

        const response = await fetch("/api/movies/" + movieId + "/comments", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${session?.access_token}`,
            },
            body: JSON.stringify({ content: text }),
        });

        if (response.ok) {
            const newComment: Comment = await response.json();
            setComments([newComment, ...comments]); // newest comment goes first
            setText("");
        } else {
            const body: { error?: string } = await response.json();
            setPostError(body.error ?? "Could not post your comment.");
        }

        setPosting(false);
    };

    const handleDelete = async (id: number) => {
        if (!window.confirm("Delete this comment?")) {
            return;
        }

        const response = await fetch("/api/comments/" + id, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${session?.access_token}` },
        });

        if (response.ok) {
            setComments(comments.filter((comment) => comment.id !== id));
        }
    };

    return (
        <section className="mt-8 border-t border-slate-700 pt-6">
            <h3 className="flex items-center gap-2 text-xl font-bold text-white">
                <MessageCircle size={20} />
                Comments ({comments.length})
            </h3>

            {session ? (
                <form onSubmit={handleSubmit} className="mt-4">
                    <label htmlFor={"comment-" + movieId} className="sr-only">Write a comment</label>
                    <textarea
                        id={"comment-" + movieId}
                        value={text}
                        onChange={(event) => setText(event.target.value)}
                        maxLength={maxLength}
                        rows={3}
                        placeholder="What did you think of this movie?"
                        className="w-full resize-y rounded-lg border border-[#6e7075] bg-[#252E45] px-4 py-3 text-white caret-white placeholder:text-slate-400 focus:border-[#673FC7] focus:outline-none"
                    />
                    <div className="mt-2 flex items-center justify-between gap-4">
                        <p className="text-xs text-slate-400">{text.length}/{maxLength}</p>
                        <button
                            type="submit"
                            disabled={posting}
                            className="cursor-pointer rounded-lg bg-[#673FC7] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#5832b0] disabled:opacity-60"
                        >
                            {posting ? "Posting..." : "Post comment"}
                        </button>
                    </div>
                    {postError && <p className="mt-2 text-sm text-red-400">{postError}</p>}
                </form>
            ) : (
                <p className="mt-4 rounded-lg border border-slate-700 bg-[#1B2337] p-4 text-sm text-slate-300">
                    <Link href="/signIn" className="font-semibold text-blue-400 hover:underline">Sign in</Link>
                    {" or "}
                    <Link href="/signUp" className="font-semibold text-blue-400 hover:underline">create an account</Link>
                    {" to share your thoughts about this movie."}
                </p>
            )}

            {loading && <p className="mt-4 text-sm text-slate-400">Loading comments...</p>}
            {loadError && <p className="mt-4 text-sm text-red-400">{loadError}</p>}
            {!loading && !loadError && comments.length === 0 && (
                <p className="mt-4 text-sm text-slate-400">No comments yet. Be the first to share your thoughts!</p>
            )}

            <ul className="mt-4 flex flex-col gap-3">
                {comments.map((comment) => (
                    <li key={comment.id} className="rounded-lg bg-[#1B2337] p-4">
                        <div className="flex items-start justify-between gap-4">
                            <p className="text-sm">
                                <span className="font-semibold text-white">{comment.author_name}</span>
                                <span className="ml-2 text-slate-400">
                                    {new Date(comment.created_at).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                </span>
                            </p>

                            {/* Show delete on your own comments, or on every comment for admins */}
                            {(comment.user_id === session?.user.id || isAdmin) && (
                                <button
                                    type="button"
                                    onClick={() => handleDelete(comment.id)}
                                    aria-label="Delete comment"
                                    className="cursor-pointer text-slate-400 transition hover:text-red-400"
                                >
                                    <Trash2 size={16} />
                                </button>
                            )}
                        </div>
                        <p className="mt-2 whitespace-pre-wrap break-words text-slate-200">{comment.content}</p>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default MovieComments;
