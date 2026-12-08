"use client";

import { useContext} from "react";
import Movies from '@/components/Movies';
import Hero from '@/components/Hero';
import { AuthContext } from "@/components/AuthProvider";

const AdminPage = () => {
    const { profile } = useContext(AuthContext);

    return (
        <main className="min-h-screen mx-auto ">
            <Hero heading={"Welcome " + profile?.first_name + "!"} subheading="Search, rate, and explore movies" />
            <Movies />
        </main>
    );
};

export default AdminPage;