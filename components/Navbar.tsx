/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component is the top navigation bar.
 * Guests see Home, Browse, Sign in and Sign up; signed-in users see Home, Browse, Watchlist and Log Out.
 * Admins also see an Admin link.
 */

"use client";

/**
 * Author: Jaeryn
 * Date: December 1, 2026
 * Program: Navbar provides the main site navigation and account actions.
 * It reads the active session, profile, and logout action from AuthContext.
 * Signed-in users see customer links, while admins also receive an admin link.
 * Visitors without a session see the public home, browse, sign-in, and sign-up links.
 * It renders the appropriate navigation set for the current authentication state.
 */
import Link from "next/link";
import Image from "next/image";
import {useContext} from "react";
import { AuthContext } from "@/components/AuthProvider";

// Public links shown when there is no active session.
const navData = [
    {url: "/", text: "Home"},
    {url: "/browse", text: "Browse"},
    {url: "/signIn", text: "Sign in"},
    {url: "/signUp", text: "Sign up"},
];

const Navbar = () => {
    // Read authentication state and the action used by the logout button.
    const {session, profile, handleLogOut} = useContext(AuthContext);
    const links = "flex h-12 w-12 sm:h-15 sm:w-20 sm:p-3 sm:text-sm items-center justify-center rounded-xl px-1 py-3 text-center text-xs text-white transition hover:bg-[#673FC7]";

    // Render session-aware navigation and account actions.
    return (
        <header className="relative bg-[#0A101E] border-b border-slate-500">
            <div className="w-full mx-auto flex flex-row items-center justify-between px-6 h-20">
                <div className="flex flex-row justify-center items-center gap-2">
                    <Image
                        src="/film-reel-purple.png"
                        width={64}
                        height={64}
                        className="h-16 w-16"
                        alt="Film reel"
                    />
                    <Link 
                        className="text-center text-base font-bold text-white sm:text-lg" 
                        href={session ? "/users" : "/"}
                    >
                        Movie<span className="text-violet-400">Discovery</span>
                    </Link>
                </div>


                {session ? (
                    <div className="flex items-center gap-3">

                        <Link className={links} href="/users">Home</Link>

                        <Link className={links} href="/browse">Browse</Link>

                        <Link className={links} href="/watchlist">Watchlist</Link>

                        {/* Only admins see this: takes them back to the admin dashboard */}
                        {profile?.role_id === 1 && (
                            <Link className={links + " border border-[#673FC7]"} href="/admin">Admin</Link>
                        )}

                        <button
                            onClick={handleLogOut}
                            className="text-sm font-semibold text-white border border-slate-300 px-3 py-1 rounded-full cursor-pointer"
                        >
                            Log Out 
                        </button>
                    </div>
                ) : (
                    <nav className="flex gap-4">
                        {
                            navData.map((nav) => (
                                <div
                                    key={nav.url}
                                    className={links}
                                >
                                    <Link className="whitespace-nowrap" href={nav.url}>
                                        {nav.text}
                                    </Link>
                                </div>
                            ))
                            
                        }
                </nav>
                )}
            </div>
        </header>
    );
};
export default Navbar;