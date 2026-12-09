/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component is a dropdown menu for Genre, Release Year or Rating.
 * It accepts a topic and shows the matching options; the chosen option replaces the button text.
 */

"use client"

import {useState} from 'react';
import {FaCaretDown} from 'react-icons/fa';

interface DropdownProps {
    topic: string;
}

//Dropdown code reference: https://www.geeksforgeeks.org/nextjs/create-dropdowns-ui-with-next-js-and-tailwind-css/
//also used some ai for helping implement dropdown when there are multiple buttons like genre, release year, and rating
const Dropdown = ({topic}: DropdownProps) => {
    //Stores whether the dropdown is open or closed
    const [isOpen, setIsOpen] = useState(false);

    // Stores the selected option
    const [selected, setSelected] = useState(topic);

    //the year options are only shown after the user opens the dropdown in the browser, so reading the date here is safe
    const currentYear = new Date().getFullYear();

    // Genre options
    const genres = [
        'Action', 'Adventure', 'Animation', 'Biography', 'Comedy', 'Crime', 'Documentary', 'Drama', 'Family', 'Fantasy', 'History', 'Horror',
        'Musical', 'Mystery', 'Romance', 'Science Fiction (Sci-Fi)', 'Sport', 'Thriller', 'War', 'Western'
    ];

    // Release year options
    const releaseYear = () => {
        const years = [];

        for(let i = currentYear; i >= 1878; i--) {
            years.push(i);
        }

        return years;
    };

    // Star rating options
    const rating = ['5.0+ ⭐', '4.5+ ⭐', '4.0+ ⭐',
                    '3.5+ ⭐', '3.0+ ⭐', '2.5+ ⭐',
                    '2.0+ ⭐', '1.5+ ⭐', '1.0+ ⭐'];

    // Decides which options to display
    const options =
        topic === 'Genre' ? genres :
        topic === 'Release Year' ? releaseYear() :
        rating;

    //Controls whether the dropdown opens or closes
    const toggleDropdown = () => {
        setIsOpen(!isOpen);
    };

    //Handles what happens when the user selects an option
    const handleSelect = (option: string | number) => {
        setSelected(String(option)); //like 'Action' or 2026 (handleSelect(2026))
        setIsOpen(false); //closes the dropdown after the user selects an option
    };

    return (
        //Uses relative ebcause dropdown menu later uses absolute
        <div className="relative">

            {/* Dropdown button */}
            {/*For Genre, Release Year, and Ratings button */}
            <button
                type="button"
                //inline-flex means the button can sit beside other elements like the selected and facaretdown can sit beside each other. You can also use flex and flex-row because inline-flex just does both. it makes the element an inline-level-flex container
                className="flex flex-row w-25 sm:w-40 h-10 justify-center items-center
                           rounded-md border border-gray-500
                           px-4 py-2 bg-[#031b21] text-xs sm:text-sm
                           font-medium text-white hover:bg-[#021318]"
                onClick={toggleDropdown}
            >
                {selected}
                {/*absolute right-3 positions the caretdown 12px from the right edge. (tailwind multiplies by 4px, sp 3 x 4 is 12px)*/}
                <FaCaretDown className="absolute right-3" />
            </button>

            {/* Dropdown menu */}
            {isOpen && (
                //overflow-y-auto allows vertical scrolling if the content exceeds the maximum height
                //without a max height limit, the dropdown would become very tall
                //dropdown menu
                <div className="absolute right-0 mt-2 w-35
                                max-h-50 overflow-y-auto rounded-md
                                bg-white border border-gray-900">

                    {/*creating the drop down options*/}
                    <div className="py-1">
                        {options.map((option) => (
                            <button
                                key={option}
                                type="button"
                                //block means each button can start on a new line
                                className="block w-full text-left px-4 py-2
                                           text-sm hover:bg-gray-100"
                                onClick={() => handleSelect(option)}
                            >
                                {option}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Dropdown;
