/**
 * Author: Jaeryn
 * Date: December 4, 2026
 * Program: Add controls the movie-creation button and form modal.
 * It receives whether the form is open, a callback to change that state, and a refresh callback.
 * Opening the button displays MovieForm; saving invokes the refresh callback and closes the form.
 * It renders the add button and, when requested, the movie form inside a modal overlay.
 */
import MovieForm from '@/components/MovieForm';

// Props let the parent control modal visibility and refresh its movie list.
interface AddProps {
    showForm: boolean;
    setShowForm: (show: boolean) => void;
    onMovieAdded: () => void;
}

const Add = ({showForm, setShowForm, onMovieAdded}: AddProps) => {

    // Refresh the movie list after a successful save, then close the modal.
    const handleAdd = () => {
        onMovieAdded();
        setShowForm(false);
    };

    // Render the add action and its conditional form modal.
    return (
        <div>
            <button 
                type="button"
                onClick={() => setShowForm(true)}
                className="bg-[#450ec4] text-white p-2 rounded-md hover:bg-[#0245b9] text-sm md:text-base whitespace-nowrap "> {/*whitespace-nowrap prevents th text from wrapping onto multiple lines*/}
                + Add Movie
            </button>

            {showForm && (
                 <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">

                    <div className="translate-y-4 w-full max-w-2xl mx-4">
                        
                        <h2 className="text-xl font-bold text-white mb-4 text-center">
                            Add a New Movie
                        </h2>
                        <MovieForm 
                            onSave={handleAdd} 
                            onHide={() => setShowForm(false)}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};
export default Add;