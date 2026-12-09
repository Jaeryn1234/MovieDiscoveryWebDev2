

import SearchBar from '@/components/SearchBar';

type BrowseProps = {
    query: string;
    setQuery: (query: string) => void;
};

const Browse = ({ query, setQuery }: BrowseProps) => {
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