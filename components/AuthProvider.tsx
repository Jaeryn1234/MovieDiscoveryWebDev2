"use client";

import {useRouter} from "next/navigation";
import {SignInForm} from "@/schemas/signIn";
import {SignUpForm} from "@/schemas/signUp";
import {Profile} from "@/types/profile";
import {createContext, useEffect, useState} from "react";
import {Session} from "@supabase/supabase-js";
import {supabase} from "@/lib/supabase";

interface AuthContextValue {
    session: Session | null;
    profile: Profile | null;
    serverError: string;
    handleLogOut: () => Promise<void>;
    handleSignIn: (data: SignInForm) => Promise<void>;
    handleSignUp: (data: SignUpForm) => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue>({
    session: null,
    profile: null,
    serverError: "",
    handleLogOut: async () => {},
    handleSignIn: async () => {},
    handleSignUp: async () => {},
});

const AuthProvider = ({children}: {children: React.ReactNode}) => {
    const [session, setSession] = useState<Session | null>(null);
    const [profile, setProfile] = useState<Profile | null>(null);
    const [serverError, setServerError] = useState("");
    const router = useRouter();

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

    const handleLogOut = async () => {
        const {error} = await supabase.auth.signOut();

        if(error) {
            console.error("Sign out failed: ", error.message);
            return;
        }

        router.replace("/");
    };

    useEffect(() => {
        const {data} = supabase.auth.onAuthStateChange((event, newSession) => {
            setSession(newSession);
        });

        return () => data.subscription.unsubscribe();
    }, []);

    //returns profile name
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
    return <AuthContext value={{session, profile, serverError, handleLogOut, handleSignIn, handleSignUp}}>{children}</AuthContext>;
};

export default AuthProvider;