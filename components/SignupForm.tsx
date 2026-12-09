/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component is the sign-up form.
 * It validates name, email and password with signUpSchema and creates the account.
 * After sign-up, admins go to /admin and users go to /users.
 */

"use client";

/**
 * Author: Jaeryn
 * Date: December 4, 2026
 * Program: SignupForm collects the details required to create an account.
 * It uses AuthContext for registration, current session and profile data, and server errors.
 * React Hook Form and the sign-up Zod schema validate names, email, password, and confirmation.
 * The authentication provider submits valid registration data and reports any server error.
 * It renders the registration fields, feedback, and a link for existing account holders.
 */
import Link from "next/link";
import Image from "next/image";
import {useRouter} from 'next/navigation';
import {useContext, useEffect} from "react";
import {useForm, SubmitHandler} from 'react-hook-form';
import {zodResolver} from '@hookform/resolvers/zod';
import {signUpSchema, SignUpForm} from '@/schemas/signUp';
import {AuthContext} from "@/components/AuthProvider";

const fieldClass = "w-full rounded-lg border border-slate-300 px-4 py-2 text-white focus:border-blue-500 focus:outline-none";
const errorClass = "text-sm text-rose-600 mt-1";

const SignupForm = () => {
    // Read authentication state and prepare role-based navigation.
    const {session, profile, serverError, handleSignUp} = useContext(AuthContext);

    const router = useRouter();

    // Register the form fields and validate them with the sign-up schema.
    const {
        register,
        handleSubmit,
        formState: {errors},
    } = useForm <SignUpForm>({
        resolver: zodResolver(signUpSchema),
        defaultValues: {
            email: "",
            password: "",
            confirm_password: "",
        },
    });

    // Send validated registration data to the shared authentication provider.
    const onSubmit: SubmitHandler<SignUpForm> = async (data) => {
        await handleSignUp(data);
    }

    // Route an authenticated user to the area for their profile role.
    //Purpose: automatically redirect a user to /admin page when they have an active session
    //Dependencies: the effect runs again when either session, router, or profile changes
    useEffect(() => {
        if (session && profile) {
            if(profile.role_id === 1){
                router.replace("/admin"); 
            } else if (profile.role_id === 2){
                router.replace("/users");
            }
        }
    }, [session, profile, router]);

    // Render registration fields, validation feedback, and sign-in navigation.
    return (
        //by default flex uses flex-direction row, so without absolute, the form is pushed to the side as a row
        //section is mainly the reason why form is centered, because its children are centered
        //relative positions an element relative to itself (can also be dependent without absolute). Relative depends on its own original position, not on a parent with relative
        <section className="relative flex min-h-screen w-full items-center justify-center">

            {/*absolute takes the image out of the normal flexbox layout. with absolute, it no longer pushes the form down or around, the form can be layered above the image because of z-10 */}
            {/*absolute doesnt totally depend on relative, but it needs a positioning reference to know where to position itself like inset-0 sets it top, right, bottom, and left offsets to zero so that the image fills the section (inset uses the reference - relative) (absolute can also work by itself)*/}
           {/*inset-0 stretches the image to all four edges of the section */}
           {/*Now form is the only normal flex-item, so items-center and justify-center center it in the section  */}
           <Image
                src="/signup.png"
                fill
                sizes="100vw"
                loading="eager"
                className="object-cover object-center"
                alt="Movie background"
            />

            <form
                onSubmit={handleSubmit(onSubmit)}
                //styling of relative z-10 w-[min(90vw,32rem)] was taken from ai
                //z-10 controls which element appear in front of or behind other elements. z-10 means it appears in front of the background image
                //w-[min(90vw,32rem)] is a custom tailwind width value
                    //90vw = 90% of the browsers viewport width
                    //32rem means 32 times the root font size (1 rem = 16px) so 32rem x 15 = 512px
                    //min function chooses whichever value is smaller, this makes the form responsive (min compares 2 or more values and returns the smallest value)
                    //on smaller screens it takes up to 90% of the screen width
                    //on larger screens it stops growing at 512px

                    //ex: on a small screen 400px
                        //90vw is 400 x 0.90 = 360
                        //32 rem is 512, so 90vw is chosen for a small screen
                    //ex: large screen 1200px
                        //1200 x 0.90 = 1080px
                        //32 rem = 512px, so 32rem is chosen because it is smallest
                className="z-10 w-[min(90vw,32rem)] flex flex-col rounded-xl border border-slate-300 bg-[#0A101E] px-6 py-2"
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
                        <h1 className="font-bold text-3xl mb-1">Create Your Account</h1>
                        <p className="text-slate-300">Discover, save and track your favorite movies!</p>
                    </div>

                    <div>
                        <input 
                            type="text" 
                            placeholder="First Name"
                            {...register("first_name")} 
                            className={fieldClass}
                        />
                        {errors.first_name && <p className={errorClass}>{errors.first_name.message}</p>}
                    </div>

                    <div>
                        <input 
                            type="text" 
                            placeholder="Last name"
                            {...register("last_name")} 
                            className={fieldClass}
                        />
                        {errors.last_name && <p className={errorClass}>{errors.last_name.message}</p>}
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

                    <div>
                        <input 
                            type="password" 
                            placeholder="Confirm Password"
                            {...register("confirm_password")} 
                            className={fieldClass}
                        />
                        {errors.confirm_password && <p className={errorClass}>{errors.confirm_password.message}</p>}
                    </div>

                    <p className="text-sm text-rose-700 mb-2">{serverError}</p>

                    <div className="flex flex-row">
                        <button
                            type="submit"
                            className="w-full rounded-lg bg-blue-600 px-4 py-2 mt-4 font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
                        >
                            Sign Up
                        </button>
                    </div>

                    <div className="flex flex-col items-center justify-center mb-5">
                        <div className="flex flex-row items-center gap-3 w-full">
                            <span className="flex-1 border-t border-slate-600"></span>
                            <p className="text-slate-400">or</p>
                            <span className="flex-1 border-t border-slate-600"></span>
                        </div>
                        <p className="text-slate-400 mt-4">Already have an account? <Link href="/signIn" className="text-blue-600 hover:underline transition">Sign In</Link></p>
                    </div>
                </div>

            </form>


        </section>
    );
};

export default SignupForm;

//relative positions an element relative to itself (can also be dependent without absolute). Relative depends on its own original position, not on a parent with relative
//absolute positions an element relative to a reference (it looks for the nearest positioned ancestor (relative, absolute, fixed, or sticky. If there isnt a positioned ancestor, it generally uses the viewport as its reference))
    //absolute also removes the element from normal document flow. 
//inset controls the distance from the edges (controls the distance from the four edges). inset-0 is equal to top:0, right:0, bottom:0, left:0 which tells the absolutely positioned element to touch all four edges of its positioning reference. inset-1 = 1x4 = 4px, inset-10 = 10 x 4 = 40 px, so it looks like its shrinking. 
    //inset-10 moves inward 40px from all four edges (a positive inset moves inward)
    //-inset-10 extends outware 40px beyond all four edges (a negative inset extends outward)