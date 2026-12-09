/**
 * Author: Bao Nguyen
 * Date: December 1, 2026
 * Program: This component shows a row of genre filter buttons plus "All".
 * It accepts the genre list, the selected genre and a setter to change it.
 */

type GenreChipsProps = {
    genres: string[];
    selectedGenre: string;
    setSelectedGenre: (genre: string) => void;
};

// A row of buttons, one per genre, plus "All" to show every movie
const GenreChips = ({ genres, selectedGenre, setSelectedGenre }: GenreChipsProps) => {
    const chipClass = "rounded-full border px-4 py-1.5 text-sm font-medium transition cursor-pointer";

    return (
        <div className="flex flex-wrap gap-2">
            {["All", ...genres].map((genre) => (
                <button
                    key={genre}
                    type="button"
                    // aria-pressed tells screen readers which chip is selected
                    aria-pressed={selectedGenre === genre}
                    onClick={() => setSelectedGenre(genre)}
                    className={
                        chipClass +
                        (selectedGenre === genre
                            ? " border-[#673FC7] bg-[#673FC7] text-white"
                            : " border-[#6e7075] bg-[#252E45] text-slate-200 hover:border-[#673FC7]")
                    }
                >
                    {genre}
                </button>
            ))}
        </div>
    );
};

export default GenreChips;
