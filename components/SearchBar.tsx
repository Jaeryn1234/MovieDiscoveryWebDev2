/**
 * Author: Jaeryn
 * Date: December 1, 2026
 * Program: SearchBar renders a controlled text input for movie searches.
 * It receives the current query, a callback for query changes, and an optional placeholder.
 * When the user types, it sends the new input value to the callback.
 * It renders a search icon and input field whose value follows the parent query.
 */
import {FaSearch} from "react-icons/fa";

// The parent owns the query state and supplies its update callback.
type SearchBarProps = {
    query: string;
    setQuery: (value: string) => void;
    placeholder?: string;
};

const SearchBar = ({
    query,
    setQuery,
    placeholder = "Search for a movie...",
}: SearchBarProps) => {
    // Send each edited input value back to the parent component.
    const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(event.target.value);
    };

    // Render the controlled search field and its icon.
    return(
        <div className="w-[50vw] sm:w-[30vw] relative mb-7">
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-white"/>
            <input 
                type="text"
                value={query}
                onChange={handleQueryChange}
                placeholder={placeholder}
                className="w-full px-9 rounded-lg caret-white text-white border border-[#6e7075] px-4 py-2 placeholder:text-slate-300 bg-[#252E45] focus:border-[#673FC7] focus:outline-none"
            />

        </div>
    );
};

export default SearchBar;