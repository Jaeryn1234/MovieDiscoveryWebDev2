/**
 * Author: Jaeyrn
 * Date: December 1, 2026
 * Program: Browse provides the movie-search area for the browse page.
 * It receives the current query and a callback from its parent component.
 * It passes both values to SearchBar so text changes update the parent's query.
 * It renders the search control in a centered, responsive container.
 */
import SearchBar from '@/components/SearchBar';

// Props connect the search bar to state owned by the parent.
type BrowseProps = {
    query: string;
    setQuery: (query: string) => void;
};

const Browse = ({ query, setQuery }: BrowseProps) => {
    // Render the search control and its current query.
    return(
        <div className="flex w-full max-w-4xl flex-col items-center gap-4">
                    <SearchBar
                        query={query}
                        setQuery={setQuery}
                    />
                    {/* <div className="flex flex-wrap justify-center gap-4">
                        <Dropdown topic="Genre"/>
                        <Dropdown topic="Release Year"/>
                        <Dropdown topic="Rating"/>
                        <SearchButton text="Search"/>
                    </div> */}
        </div>
    );
};
export default Browse;