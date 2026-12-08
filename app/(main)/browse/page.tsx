"use client";

import { useState } from "react";
import Browse from "@/components/Browse";
import Movies from "@/components/Movies";
import Hero from "@/components/Hero";

const Home = () => {
    const [browseQuery, setBrowseQuery] = useState("");
    return (
        <main className="min-h-screen mx-auto w-full">
            <Hero heading="Browse Movies" subheading="Find your next favorite movie!">
                <Browse query={browseQuery} setQuery={setBrowseQuery} />
            </Hero>

            <Movies browseQuery={browseQuery} />
        </main>
    );
};

export default Home;

//MovieForm triggers Add
//Add triggers Home