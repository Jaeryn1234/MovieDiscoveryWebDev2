import {FaSearch} from "react-icons/fa";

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
    const handleQueryChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(event.target.value);
    };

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