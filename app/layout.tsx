import type { Metadata } from "next";
import "./globals.css";
import AuthProvider from "@/components/AuthProvider";

export const metadata: Metadata = {
    title: "Movie Discovery",
    description: "Final Assignment",
};

const RootLayout = ({children}: {children: React.ReactNode}) => {
    return (
        <html lang="en">
            <body className="min-h-screen bg-[#0A101E]">
                <AuthProvider>
                    {children}
                </AuthProvider>
            </body>
        </html>
    );
};

export default RootLayout;