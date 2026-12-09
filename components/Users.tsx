/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 7, 2026
 * Program: This component is the admin's Manage Users list.
 * It loads all profiles from /api/users and lets the admin search, edit or delete users.
 */

"use client";

import { useState, useEffect } from "react";
import { Profile } from "@/types/profile";
import { supabase } from "@/lib/supabase";
import ProfileForm from "@/components/ProfileForm";
import SearchBar from "@/components/SearchBar";

const buttonClass = "w-full rounded-lg px-4 py-2 font-semibold text-white transition cursor-pointer";

const User = () => {
    // ----- State -----
    const [profiles, setProfiles] = useState<Profile[]>([]);
    const [loading, setLoading] = useState(true);
    const [editingProfile, setEditingProfile] = useState<Profile | null>(null); // Profile currently being edited (null = form hidden)
    const [loadError, setLoadError] = useState("");
    const [query, setQuery] = useState("");

    const matching = profiles.filter((profile) =>
        profile.first_name.toLowerCase().includes(query.toLowerCase()) ||
        profile.last_name.toLowerCase().includes(query.toLowerCase()) ||
        String(profile.role_id).includes(query)
    );

    // ----- Load Profiles from the API -----
    useEffect(() => {
        const loadProfiles = async () => {
            setLoading(true);
            setLoadError("");

            try {
                // original: const response = await fetch("/api/users");
                // from ai remove later
                // Get the logged-in user's session
                const { data: sessionData, error: sessionError } =
                    await supabase.auth.getSession();

                if (sessionError || !sessionData.session) {
                    setLoadError("You must be logged in.");
                    setLoading(false);
                    return;
                }

                // Get the user's access token
                const accessToken = sessionData.session.access_token;

                // Send the request with the authorization token
                const response = await fetch("/api/users", {
                    headers: {
                        Authorization: `Bearer ${accessToken}`,
                    },
                }); // remove till here

                if (response.ok) {
                    const data: Profile[] = await response.json();
                    setProfiles(data);
                } else {
                    // Error responses may have an empty body, so read it as text instead of JSON
                    console.log("Failed to load Profiles:", response.status, await response.text());
                    setLoadError("Could not load Profiles (error " + response.status + ").");
                }
            } catch (error) {
                console.log("Failed to load Profiles:", error);
                setLoadError("Could not connect to the server.");
            }

            setLoading(false);
        };

        loadProfiles();
    }, []); // Load profiles when the component mounts

    const handleEdit = (Profile: Profile) => {
        setEditingProfile(Profile);
        window.scrollTo({ top: 0, behavior: "smooth" }); // bring the form into view
    };

    const handleSave = (updated: Profile) => {
        setProfiles(
            profiles.map((profile) => (profile.profile_id === updated.profile_id ? updated : profile))
        );
        setEditingProfile(null);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Permanently delete this user's account? This cannot be undone.")) {
            return;
        }

        setLoadError("");

        try {
            const { data, error } = await supabase.auth.getSession();

            if (error || !data.session) {
                setLoadError(error?.message ?? "You must be logged in.");
                return;
            }

            const response = await fetch("/api/users/" + id, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${data.session.access_token}`,
                },
            });

            if (!response.ok) {
                const errorBody: { error?: string } = await response.json();
                setLoadError(errorBody.error ?? "Could not delete the account.");
                return;
            }

            setProfiles(profiles.filter((profile) => profile.profile_id !== id));
            if (editingProfile?.profile_id === id) setEditingProfile(null);
        } catch (error) {
            setLoadError(
                error instanceof Error ? error.message : "Could not delete the account."
            );
        }
    };

    return (
        <section className="px-6 pb-10 mt-5">
            <div>
                <SearchBar
                    query={query}
                    setQuery={setQuery}
                    placeholder="Search users..."
                />
            </div>
            {/*
                Edit form (only shown after clicking Edit)
                Got the 2 divs styling here from ai to make it pop up because our form kept pushing stuff to the side
                - fixed: removes the form container from the normal page layout
                - inset-0: makes the container cover the entire screen. inset-0 touches all 4 corners
                - z-50: places the pop up above other content. For z, the higher the value (10, 20, 30, 40, 50), the higher it appears
                - bg-black/60: adds a semi transparent background behind the pop up. 60 controls the opacity
            */}
            {editingProfile && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
                    <div className="w-full max-w-2xl mx-4">
                        <h2 className="text-xl font-bold text-white mb-4 text-center">
                            Editing: {editingProfile.first_name} {editingProfile.last_name}
                        </h2>

                        <ProfileForm
                            key={editingProfile.profile_id}
                            profile={editingProfile}
                            onSave={handleSave}
                            onHide={() => setEditingProfile(null)}
                        />
                    </div>
                </div>
            )}

            {loading && <p className="text-sm text-slate-500 mb-4">Loading Profiles...</p>}

            {loadError && (
                <p className="mb-4 rounded-lg bg-red-100 p-3 text-center font-medium text-red-800">{loadError}</p>
            )}

            {!loading && !loadError && profiles.length === 0 && (
                <p className="text-center text-slate-500">No Profiles yet.</p>
            )}

            {/* Profile cards */}
            <ul className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {matching.map((profile) => (
                    <li
                        key={profile.profile_id}
                        className={
                            "flex flex-col bg-white rounded-xl border p-4 shadow-sm " +
                            (editingProfile?.profile_id === profile.profile_id
                                ? "border-blue-500"
                                : "border-slate-200")
                        }
                    >
                        <p className="text-lg font-bold text-slate-900 mb-2">
                            {profile.first_name} {profile.last_name}
                        </p>

                        <p className="text-slate-700">
                            <span className="font-semibold">Account Type:</span> {profile.roles.role_name}
                        </p>

                        {/* mt-auto keeps the buttons lined up at the bottom of every card */}
                        <div className="flex flex-row gap-4 mt-auto pt-4">
                            <button
                                type="button"
                                className={buttonClass + " bg-blue-600 hover:bg-blue-700"}
                                onClick={() => handleEdit(profile)}
                            >
                                Edit
                            </button>

                            <button
                                type="button"
                                className={buttonClass + " bg-red-600 hover:bg-red-700"}
                                onClick={() => handleDelete(profile.profile_id)}
                            >
                                Delete
                            </button>
                        </div>
                    </li>
                ))}
            </ul>
        </section>
    );
};

export default User;
