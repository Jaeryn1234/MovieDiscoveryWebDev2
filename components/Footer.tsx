/**
 * Author: Jaeyrn
 * Date: December 1, 2026
 * Program: Footer displays the site's company, contact, and copyright information.
 * It accepts no props and uses static text values for its content.
 * The component groups company details separately from contact details.
 * It renders the information and copyright notice at the bottom of the page.
 */
const Footer = () => {
const medText = "text-md text-slate-300 mb-2 font-semibold";
const smallText = "text-sm text-slate-400";
  return (
    <footer className="shrink-0 bg-[#0A101E] border-t border-slate-400">
        <div className="flex flex-row justify-around max-w-5xl mx-auto px-6 py-8">
            {/* Company information */}
            <div>
                <p className={medText}>IMR Movies</p>
                <p className={smallText}>Internet Movies Rental Company</p>
                <p className= {smallText}>Your destination for discovering and managing movies.</p>
         </div>
         {/* Contact information */}
            <div>
                <p className={medText}>Contact Us</p>
                <p className={smallText}>Email: imr@gmail.com</p>
                <p className={smallText}>Phone: (403) 000-0000</p>
                <p className ={smallText}>Calgary, Alberta, Canada</p>
            </div>
        </div>
        {/* Copyright notice */}
        <div className="flex justify-center border-t border-slate-500 p-4">
            <p className={smallText}>© 2026 IMR Movies. All right reserved.</p>
        </div>
    </footer>
  );
};

// dummy data from ai
export default Footer;