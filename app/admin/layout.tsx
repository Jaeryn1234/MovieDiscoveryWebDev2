import SideBar from "@/components/SideBar";
import Footer from "@/components/Footer";

const AdminLayout = async ({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) => {


    return (
        <div className="flex min-h-screen flex-row bg-[#0A101E]">
            <div className="w-16 shrink-0 bg-slate-900 p-2 sm:w-64 sm:p-3 md:w-80">
                <SideBar />
            </div>

            <div className="flex min-w-0 flex-1 flex-col p-4">
                <main className="flex-1">
                    {children}
                </main>

                <Footer />
            </div>
        </div>
    );
};

export default AdminLayout;