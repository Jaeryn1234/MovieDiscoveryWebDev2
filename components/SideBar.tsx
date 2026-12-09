/**
 * Author: Jaeryn, Bao Nguyen
 * Date: December 8, 2026
 * Program: This component is the admin sidebar.
 * It links to Dashboard, Manage Movies, Manage Users and the Customer Portal, and has a Log Out button.
 */

"use client";

import Link from "next/link";
import Image from "next/image";
import {useContext, useState} from "react";
import {Home, Users, LogOut, Film, Store} from "lucide-react" //got from ai
import {AuthContext} from "@/components/AuthProvider";

const SideBar = () => {
    const [select, setSelect] = useState("movies");
    const {handleLogOut} = useContext(AuthContext);
    const design = "flex h-12 w-full items-center justify-center gap-2 rounded-2xl p-2 sm:justify-start md:h-13 md:gap-3 md:p-4";

    //AI was used in some styling because all my elements started to get squished and escape the parent container so I needed help
    return(
        <div className="flex w-full flex-col items-center gap-4 md:justify-center md:gap-9">
            <div className="flex flex-row justify-center items-center">
                <Image
                    src="/film-reel-purple.png"
                    width={64}
                    height={64}
                    className="h-10 w-10 shrink-0 sm:h-16 sm:w-16" //shrink 0 means the element is not allowed to shrink when there isn't enough space it its flex container
                    alt="Film reel"
                />
                <Link className="text-center text-base font-bold text-white hidden sm:inline sm:text-lg" href="/admin">
                    Movie<span className="text-violet-400">Discovery</span>
                </Link>
            </div>

            {/*items-stretch is stretching horizontally when flex is flex-col */}
            <div className="flex w-full flex-col items-stretch gap-2 text-sm text-white md:gap-4">
                {/* 
                <Link href="/admin" 
                    onClick={()=> setSelect('dashboard')}
                    className={`${design} ${select === "dashboard" ? "bg-[#2810af]" : "bg-blue-700"}`}
                >
                    <Home size={20}/>
                    <span className="hidden sm:inline">Dashboard</span> //hidden hides the text by default on small screens and sm:inline displays the text as inline starting at sm (inline shows the text) inline is also used when you want an element to sit beside other text or elments on the same line (opposite of block)
                </Link>*/}

               <Link href="/admin/movies" 
                    onClick={()=> setSelect('movies')}
                    className={`${design} ${select === "movies" ? "bg-[#2810af]" : "bg-blue-700"}`}
                >
                    <Film size={20}/>
                    <span className="hidden sm:inline">Manage Movies</span>
                </Link>

               <Link href="/admin/users" 
                    onClick={()=> setSelect('users')}
                    className={`${design} ${select === "users" ? "bg-[#2810af]" : "bg-blue-700"}`}
                >
                    <Users size={20}/>
                    <span className="hidden sm:inline">Manage Users</span>
                </Link>

                {/* Opens the customer side of the website (Home, Browse, Watchlist) so the admin can see what customers see */}
                <Link href="/users"
                    className={`${design} bg-[#673FC7] hover:bg-[#5a35b0]`}
                >
                    <Store size={20}/>
                    <span className="hidden sm:inline">Customer Portal</span>
                </Link>

                <div className="w-full border-t-2 border-slate-500 pt-2">
                    <button
                        onClick={handleLogOut}
                        className={`${design} hover:bg-blue-600 cursor-pointer mt-2`}
                    >
                        <LogOut size={20}/>
                        <span className="hidden sm:inline">Log Out</span>
                    </button>  
                </div>
            </div>
        </div>  
    );
};
export default SideBar;


