const Footer = () => {
    return (
        <footer className="bg-gray-900 border-t border-gray-800 py-8">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row justify-between items-center">
                    <div className="mb-4 md:mb-0">
                        <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-500 to-emerald-400">
                            Rajapaksha Trade Centre
                        </span>
                        <p className="text-sm text-gray-400 mt-2">
                            Intelligent Tile Visualization and Quantity Estimation Hub
                        </p>
                    </div>

                    <div className="flex space-x-6">
                        <a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">
                            Privacy Policy
                        </a>
                        <a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">
                            Terms of Service
                        </a>
                        <a href="#" className="text-gray-400 hover:text-emerald-400 transition-colors">
                            Contact Support
                        </a>
                    </div>
                </div>

                <div className="mt-8 border-t border-gray-800 pt-8 text-center md:text-left flex flex-col md:flex-row justify-between items-center">
                    <p className="text-sm text-gray-500">
                        &copy; {new Date().getFullYear()} TileVision AI. All rights reserved.
                    </p>
                </div>
            </div>
        </footer>
    );
};

export default Footer;
