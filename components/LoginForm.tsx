/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component is the sign-in form.
 * It validates email and password with signInSchema and signs the user in.
 * After sign-in, admins go to /admin and users go to /users.
 */

"use client";

/**
 * Author: Jaeryn
 * Date: December 4, 2026
 * Program: LoginForm collects and submits credentials for an existing account.
 * It receives authentication handlers, session state, profile data, and server errors from AuthContext.
 * React Hook Form and the sign-in Zod schema validate the email and password before submission.
 * After authentication, users are routed according to their profile role.
 * It renders the sign-in form, validation messages, server errors, and a sign-up link.
 */
import Link from "next/link";
import Image from "next/image";
import {useContext, useEffect} from "react";
import {useRouter} from 'next/navigation';
import {useForm, SubmitHandler} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {signInSchema, SignInForm} from '@/schemas/signIn';
import {AuthContext} from "@/components/AuthProvider";

const fieldClass = "w-full rounded-lg border border-slate-300 px-4 py-2 text-white focus:border-blue-500 focus:outline-none";
const errorClass = "text-sm text-rose-600 mt-1";

const LoginForm = () => {
    // Read authentication state and prepare navigation after successful sign-in.
    const {session, profile, serverError, handleSignIn} = useContext(AuthContext);
    const router = useRouter();

    // Configure controlled form registration and schema-based validation.
    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm <SignInForm>({
        resolver: zodResolver(signInSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    // Send validated credentials to the shared authentication provider.
    const onSubmit: SubmitHandler<SignInForm> = async (data) => {
        await handleSignIn(data);
    };

    // Route authenticated users to the area for their role.
    useEffect(() => {
        if (session && profile) {
            if(profile.role_id === 1){
                router.replace("/admin"); 
            } else if (profile.role_id === 2){
                router.replace("/users");
            }
        }
    }, [session, profile, router]);

    // Render credential fields, feedback, and account navigation.
    return (
        <section className="relative flex min-h-screen w-full items-center justify-center">

            <Image
                src="/signin.png"
                fill
                sizes="100vw"
                loading="eager"
                className="object-cover object-center"
                alt="Movie background"
            />

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="z-10 flex w-[min(90vw,32rem)] flex-col rounded-xl border border-slate-300 bg-[#0A101E] px-6 py-2"
            >
                <div className="flex justify-center">
                    <Image
                        src="/film-reel-purple.png"
                        width={120}
                        height={120}
                        className="h-30 w-30"
                        alt="Film reel"
                    />
                </div>

                <div className="flex flex-col gap-4">
                    <div className="text-white flex flex-col justify-center items-center">
                        <h1 className="font-bold text-3xl mb-1">Welcome Back!</h1>
                        <p className="text-slate-300">Sign in to continue to Movie Discovery!</p>
                    </div>
                    <div>
                        <input 
                            type="email" 
                            placeholder="Email Address"
                            {...register("email")} 
                            className={fieldClass}
                        />
                        {errors.email && <p className={errorClass}>{errors.email.message}</p>}
                    </div>

                    <div>
                        <input 
                            type="password" 
                            placeholder="Password"
                            {...register("password")} 
                            className={fieldClass}
                        />
                        {errors.password && <p className={errorClass}>{errors.password.message}</p>}
                    </div>

                    <p className="text-sm text-rose-700 mb-2">{serverError}</p>
                    
                    <div className="flex flex-row">
                        <button
                            type="submit"
                            className="w-full rounded-lg bg-blue-600 px-4 py-2 mt-4 font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
                        >
                            Sign In
                        </button>
                    </div>

                    <div className="flex flex-col items-center justify-center mb-5">
                        <div className="flex flex-row items-center gap-3 w-full">
                            <span className="flex-1 border-t border-slate-600"></span>
                            <p className="text-slate-400">or</p>
                            <span className="flex-1 border-t border-slate-600"></span>
                        </div>
                        <p className="text-slate-400 mt-4">Don&apos;t have an account? <Link href="/signUp" className="text-blue-600 hover:underline transition">Sign Up</Link></p>
                    </div>
                </div>

            </form>


        </section>
    );
};

export default LoginForm;