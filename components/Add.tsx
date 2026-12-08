import MovieForm from '@/components/MovieForm';
import {Movie} from '@/types/movies';

interface AddProps {
    showForm: boolean;
    setShowForm: (show: boolean) => void;
    onMovieAdded: () => void;
}

const Add = ({showForm, setShowForm, onMovieAdded}: AddProps) => {

    const handleAdd = (movie: Movie) => {
        onMovieAdded();
        setShowForm(false);
    };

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