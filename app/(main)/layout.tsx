import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";


const MainLayout = ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) => {
    return (
        <div className="bg-[#0A101E] min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-1">
                {children}
            </main>

            <Footer />
        </div>
    );
};

export default MainLayout;
