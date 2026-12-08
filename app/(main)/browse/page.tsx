"use client";

import Movies from "@/components/Movies";
import ComingSoon from "@/components/ComingSoon";

const BrowsePage = () => {
    return (
        <main className="min-h-screen mx-auto w-full">
            {/* Coming soon movies replace the old hero banner */}
            <ComingSoon />

            <Movies />
        </main>
    );
};

export default BrowsePage;

//MovieForm triggers Add
//Add triggers Home
