/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component is the form to add or edit a movie.
 * It accepts an optional movie (edit mode), onSave and onHide.
 * It validates with movieSchema, can upload a poster, then sends POST or PATCH to /api/movies.
 */

"use client";

/**
 * Author: Jaeryn
 * Date: December 4, 2026
 * Program: MovieForm creates a movie or edits an existing movie record.
 * It optionally receives a movie to edit and callbacks for saving or hiding the form.
 * It validates entered details, obtains the signed-in user's token, and sends a POST or PATCH request.
 * A selected poster file is uploaded to Supabase Storage and its public URL is included in the request.
 * On success it returns the saved movie through onSave; failures are shown in the form.
 */
import {useState} from "react";
import {useForm, SubmitHandler} from "react-hook-form";
import {zodResolver} from "@hookform/resolvers/zod";
import {movieSchema, MovieZodForm} from "@/schemas/movies"
import {Movie} from "@/types/movies";
import {supabase } from "@/lib/supabase";

// Props support both new records and edits of an existing movie.
interface MovieFormProps {
    movie?: Movie;
    
    //does not tell what the function does, just what is accepts
    onSave: (movie: Movie) => void; //now has the logic from add which is !refresh and showFormFalse
    /* Looks likes this (holds all previous logic)
    onSave={(movie: Movie) => {
        onMovieAdded();
        setShowForm(false);
    }}
     */

    onHide: () => void;
}

const labelClass = "block text-sm font-medium text-slate-700 mb-1";
const fieldClass = "w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-900 focus:border-blue-500 focus:outline-none";
const errorClass = "text-sm text-rose-600 mt-1";

const MovieForm = ({movie, onSave, onHide}: MovieFormProps) => { 
    // Track submission errors and an optional poster file selected for upload.
    const [serverError, setServerError] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);

    const isEditing = movie !== undefined;

    // Initialize fields from the optional movie and apply the movie validation schema.
    const{
        register,
        handleSubmit,
        reset,
        formState: {errors},
    } = useForm<MovieZodForm>({
        resolver: zodResolver(movieSchema),
        defaultValues: {
            title: movie?.title ?? "",
            genre: movie?.genre ?? "",
            release_year: movie?.release_year,
            rating: movie?.rating,
            age_rating: movie?.age_rating ?? "",
            description: movie?.description ?? "",
            cast: movie?.cast ?? "",
            content_advisory: movie?.content_advisory ?? "",
            image_url: movie?.image_url ?? "",
        },
    });

   
    // Validate, authorize, optionally upload a poster, and save the movie through the API.
    const onSubmit: SubmitHandler<MovieZodForm> = async (data) => {

        setServerError("");

        //Original code was mine from demo, but then submitting a url was not working so AI gave me this chunk where it gets the access token
        // Get the logged-in user's session
        const { data: sessionData, error: sessionError } =
            await supabase.auth.getSession(); //checks whether someone is currently logged in

        if (sessionError || !sessionData.session) {
            setServerError("You must be logged in.");
            return;
        }

        // Get the user's access token
        const accessToken = sessionData.session.access_token;

        // Use the new URL entered in the form
        let imageUrl = data.image_url || null;

        // Upload a new poster if a file was selected
        if (imageFile) {
            imageUrl = await uploadPoster(imageFile);
        }

        // Prepare the movie information
        const movieData = {
            ...data,
            image_url: imageUrl
        };

        // Send the request to the API. called response because fetch sends a request and returns a reponse
        const response = await fetch(
            isEditing ? "/api/movies/" + movie!.id : "/api/movies",
            {
                method: isEditing ? "PATCH" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${accessToken}` //we do it this way not the old way, the old way does not send the user's identity or access token
                    //normally we wouldnt need this, but since we are using rls, rls needs to see who is logged in
                },
                body: JSON.stringify(movieData)
            }
        );

        if (response.ok) {
            const updated: Movie = await response.json();

            onSave(updated);
            reset();
            setImageFile(null);

        } else {
            setServerError(
                "The server refused it (" + response.status + ")."
            );
        }
    };


    //Got all upload/image code from AI because we haven't learned this yet and it is not part of the rubric. This is solely for design purposes
    // Upload a poster to Supabase Storage and return its public URL.
    const uploadPoster = async (file: File) => {
        const fileName = crypto.randomUUID() + "-" + file.name;

        const { data, error } = await supabase.storage
            .from("movie-posters")
            .upload(fileName, file);

        if (error) throw new Error(error.message);

        return supabase.storage
            .from("movie-posters")
            .getPublicUrl(data.path).data.publicUrl;
    };

    // Render editable movie fields, errors, and submit/cancel actions.
    return(
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="mx-auto w-full max-w-5xl p-6 mt-8 mb-4 bg-white rounded-xl border border-slate-200 max-h-[80vh] overflow-y-auto scrollbar-none"
            
        >

            <div className="mb-4">
                <label className={labelClass}>Title</label>
                <input {...register("title")} className={fieldClass}/>
                {errors.title && <p className={errorClass}>{errors.title.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Genre</label>
                <input {...register("genre")} className={fieldClass}/>
                {errors.genre && <p className={errorClass}>{errors.genre.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Release Year</label>
                <input type="number" {...register("release_year", {valueAsNumber: true})} className={fieldClass}/>
                {errors.release_year && <p className={errorClass}>{errors.release_year.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Rating</label>
                <input type="number" step="0.1" {...register("rating", {valueAsNumber: true})} className={fieldClass}/>
                {errors.rating && <p className={errorClass}>{errors.rating.message}</p>}
            </div>
                        
            <div className="mb-4">
                <label className={labelClass}>Age Rating</label>
                <input {...register("age_rating")} className={fieldClass}/>
                {errors.age_rating && <p className={errorClass}>{errors.age_rating.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Description</label>
                <input {...register("description")} className={fieldClass}/>
                {errors.description && <p className={errorClass}>{errors.description.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Cast</label>
                <input {...register("cast")} className={fieldClass}/>
                {errors.cast && <p className={errorClass}>{errors.cast.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Content Advisory</label>
                <input {...register("content_advisory")} className={fieldClass}/>
                {errors.content_advisory && <p className={errorClass}>{errors.content_advisory.message}</p>}
            </div>

            <div className="mb-4">
                <label className={labelClass}>Movie Poster</label>
                <input
                    type="file"
                    accept="image/*"
                    className={fieldClass}
                    onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                />
            </div>

            <div>
                <label className={labelClass}>Image URL (optional)</label>
                <input
                    type="url"
                    {...register("image_url")}
                    className={fieldClass}
                    placeholder="Enter image URL"
                />
                {errors.image_url && (
                    <p className={errorClass}>{errors.image_url.message}</p>
                )}
            </div>

            <p className="text-sm text-rose-700 mb-2">{serverError}</p>

            <div className="flex flex-row gap-4 mt-7">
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
export default MovieForm;




