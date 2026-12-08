"use client";

import Movies from '@/components/Movies';
import Hero from '@/components/Hero';

const Home = () => {
    return (
        <main className="min-h-screen mx-auto ">
            <Hero heading="Discover Your Next Favorite Movie" subheading="Search, rate, and explore movies"/>
            <Movies />
        </main>
    );
};

export default Home;