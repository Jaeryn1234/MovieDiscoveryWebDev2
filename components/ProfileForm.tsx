/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 7, 2026
 * Program: This component is the form to edit a user's profile.
 * It accepts a profile, onSave and onHide, validates with profileSchema,
 * then sends the changes to /api/users with the session token.
 */

"use client";

import {useState} from "react";
import {useForm, SubmitHandler} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {profileSchema, ProfileZodForm} from "@/schemas/profiles"
import {Profile} from "@/types/profile";
import { useContext } from "react";
import { AuthContext } from "@/components/AuthProvider";

interface ProfileFormProps {
    profile?: Profile;
    
    //does not tell what the function does, just what is accepts
    onSave: (profile: Profile) => void; //now has the logic from add which is !refresh and showFormFalse
    /* Looks likes this (holds all previous logic)
    onSave={(profile: profile) => {
        onprofileAdded();
        setShowForm(false);
    }}
     */

    onHide: () => void;
}

const labelClass = "block text-sm font-medium text-slate-700 mb-1";
const fieldClass = "w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none";
const errorClass = "text-sm text-rose-600 mt-1";

const ProfileForm = ({profile, onSave, onHide}: ProfileFormProps) => { 
    const [serverError, setServerError] = useState("");
    const {session} = useContext(AuthContext);
    //if profile is provided true, otherwise false
    //this helps us know which operations we're performing. later we are doing patch if isEditing is true
    const isEditing = profile !== undefined;

    const{
        register,
        handleSubmit,
        reset,
        formState: {errors},
    } = useForm<ProfileZodForm>({
        resolver: zodResolver(profileSchema),
        defaultValues: {
            first_name: profile?.first_name ?? "",
            last_name: profile?.last_name ?? "",
            role_id: profile?.role_id ?? 2,
        },
    });

    const onSubmit: SubmitHandler<ProfileZodForm> = async (data) => {
        setServerError("");

        //different onsubmit code than movieform because we are using the session use context (context api, without it you would have to get the session directly from supabase using supabase.auth.getSession())
        if(!session) {
            setServerError("You must be logged in.");
            return;
        }

        const accessToken = session.access_token;

        const profileData = {
            ...data,
        };

        const response = await fetch(
        // If editing, use the profile's title in the URL.
        // If not editing (no profile was provided), use /api/profiles to add a new profile.
        //profile!.title means I know the profile exists (profile isn't null or undefined). different from !profile which would mean not profile
            isEditing ? "/api/users/" + profile!.profile_id: "/api/users", 
            {
                method: isEditing ? "PATCH" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}` //we do it this way not the old way, the old way does not send the user's identity or access token
                    //normally we wouldnt need this, but since we are using rls, rls needs to see who is logged in
                },
                body: JSON.stringify(profileData),
            }
    );

        if(response.ok) {
            const updated: Profile = await response.json();
            onSave(updated); //triggers Add. will do !refresh and showFormFalse
            reset();
        } else{
            const errorData = await response.json();
            console.log(errorData.error);
            setServerError(errorData.error);
        }
    };

    return(
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto w-full max-w-5xl p-6 mt-8 mb-4 bg-white rounded-xl border border-slate-200"
            
        >
            <div className="mb-4">
                <label className={labelClass}>First Name</label>
                <input {...register("first_name")} className={fieldClass}/>
                {errors.first_name && <p className={errorClass}>{errors.first_name.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Last Name</label>
                <input {...register("last_name")} className={fieldClass}/>
                {errors.last_name && <p className={errorClass}>{errors.last_name.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Role ID (1 - Admin, 2 - User)</label>
                <input type="number" {...register("role_id", {valueAsNumber: true})} className={fieldClass}/>
                {errors.role_id && <p className={errorClass}>{errors.role_id.message}</p>}
            </div>

            <p className="text-sm text-rose-700 mb-2">{serverError}</p>


             <div className="flex flex-row gap-4">
                <button 
                    type="submit"
                    className="w-full rounded-lg bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 transition cursor-pointer"
                >
                    Submit
                </button>
                <button 
                    type="button"
                    onClick={onHide}
                    className="w-full rounded-lg bg-green-600 px-4 py-2 font-semibold text-white hover:bg-green-700 transition cursor-pointer"
                >
                    Cancel
                </button>
            </div>
        </form>

    );
};
export default ProfileForm;
