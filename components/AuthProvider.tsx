"use client";

/**
 * Author: Jaeyrn
 * Date: December 4, 2026
 * Program: AuthProvider shares Supabase authentication and profile data with the application.
 * It receives child components and exposes sign-in, sign-up, and sign-out operations through context.
 * It listens for session changes and fetches the matching profile when a user is signed in.
 * Authentication or profile errors are logged or stored for the forms to display.
 * It renders its children inside AuthContext with the current session, profile, and handlers.
 */
import {useRouter} from "next/navigation";
import {SignInForm} from "@/schemas/signIn";
import {SignUpForm} from "@/schemas/signUp";
import {Profile} from "@/types/profile";
import {createContext, useEffect, useState} from "react";
import {Session} from "@supabase/supabase-js";
import {supabase} from "@/lib/supabase";

// Define the session data and authentication operations available to consumers.
interface AuthContextValue {
    session: Session | null;
    profile: Profile | null;
    serverError: string;
    handleLogOut: () => Promise<void>;
    handleSignIn: (data: SignInForm) => Promise<void>;
    handleSignUp: (data: SignUpForm) => Promise<void>;
};

// Provide safe initial context values before the provider loads.
export const AuthContext = createContext<AuthContextValue>({
    session: null,
    profile: null,
    serverError: "",
    handleLogOut: async () => {},
    handleSignIn: async () => {},
    handleSignUp: async () => {},
});

const AuthProvider = ({children}: {children: React.ReactNode}) => {
    // Keep authentication, profile, and form error state for the whole application.
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [serverError, setServerError] = useState("");
    const router = useRouter();

    // Submit credentials and registration details to Supabase Auth.
    const handleSignIn = async (data: SignInForm) => {
        setServerError("");

        const {error} = await supabase.auth.signInWithPassword(data);

        if(error){
            setServerError(error.message);
        }
    };

    const handleSignUp = async (data: SignUpForm) => {
        setServerError("");

        //Sends the first and last names as metadata so the database trigger will save them into profiles
        const { error } = await supabase.auth.signUp({
            //got inside code from AI because meta data needs to be sent
            email: data.email,
            password: data.password,
            options: { //options and data is where you send additional information about the user to Supabase when creating their account
                data: {
                    first_name: data.first_name,
                    last_name: data.last_name,
                },
            },
        });

        if (error) {
            setServerError(error.message);
        }
    };

    // End the Supabase session and return the user to the public home page.
    const handleLogOut = async () => {
        const {error} = await supabase.auth.signOut();

        if(error) {
            console.error("Sign out failed: ", error.message);
            return;
        }

        router.replace("/");
    };

    // Keep local session state synchronized with Supabase authentication events.
    useEffect(() => {
        const {data} = supabase.auth.onAuthStateChange((event, newSession) => {
            setSession(newSession);
        });

        return () => data.subscription.unsubscribe();
    }, []);

    // Load the signed-in user's profile whenever the session changes.
    useEffect(() => {
        const getProfile = async () => {
            if(!session){
                setProfile(null);
                return;
            }

            const {data, error} = await supabase
                .from("profiles")
                .select("*")
                .eq("profile_id", session.user.id)
                .single();

            if (error) {
                console.error("Failed to fetch profile:", error.message);
                return;
            }
            setProfile(data);
        };
        getProfile();
    }, [session]);
    // Provide the current authentication state and operations to child components.
    return <AuthContext value={{session, profile, serverError, handleLogOut, handleSignIn, handleSignUp}}>{children}</AuthContext>;
};

export default AuthProvider;