/**
 * Author: Jaeyrn
 * Date: December 1, 2026
 * Program: SearchButton provides a presentational button for a search action.
 * It accepts no props and does not currently run a search handler.
 * Its processing is limited to rendering the button label and visual styles.
 * It returns a button element for use alongside search controls.
 */
const SearchButton = () => {
    // Render the search action button.
    return(
        <button
            type="button"
            className="flex flex-row w-25 sm:w-40 h-10 justify-center items-center
                        rounded-md px-4 py-2 bg-[#450ec4] text-xs
                        font-medium text-white hover:bg-[#370a9f]"
        >
            Search
        </button>
 
    );
};

export default SearchButton;
