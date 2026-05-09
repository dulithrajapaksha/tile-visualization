import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = () => {
    return (
        <div className="min-h-screen bg-gray-950 text-white flex flex-col font-sans selection:bg-emerald-500/30">
            <Navbar />
            <main className="flex-grow w-full">
                {/* The Outlet renders the current route's component */}
                <Outlet />
            </main>
            <Footer />
        </div>
    );
};

export default Layout;
