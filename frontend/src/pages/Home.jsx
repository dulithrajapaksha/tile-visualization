import { Link } from 'react-router-dom';

const Home = () => {
    return (
        <div className="relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-gradient-to-b from-blue-500/10 to-transparent blur-3xl -z-10" />
            <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl -z-10 animate-pulse" />

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16 text-center lg:pt-32">
                <h1 className="mx-auto max-w-4xl font-display text-5xl font-extrabold tracking-tight text-white sm:text-7xl">
                    Visualize Tiles in Your Space
                </h1>

                <p className="mx-auto mt-6 max-w-2xl text-lg tracking-tight text-gray-300">
                    Upload a photo of your room, intelligently map textures to floors and walls, and instantly estimate the exact tile quantities you need before buying.
                </p>

                <div className="mt-10 flex justify-center gap-x-6">
                    <Link
                        to="/upload"
                        className="group inline-flex items-center justify-center rounded-full py-3 px-8 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-400 transition-all duration-200 shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40"
                    >
                        Start Visualizing Now
                        <svg aria-hidden="true" className="ml-2 -mr-1 w-4 h-4 group-hover:translate-x-1 transition-transform" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                        </svg>
                    </Link>
                    <Link
                        to="/catalog"
                        className="inline-flex items-center justify-center rounded-full py-3 px-8 text-sm font-semibold text-gray-300 bg-white/5 border border-white/10 hover:bg-white/10 transition-colors duration-200"
                    >
                        Browse Catalog
                    </Link>
                </div>

                {/* Feature Highlights */}
                <div className="mt-24 grid grid-cols-1 gap-8 sm:grid-cols-3">
                    <div className="bg-white/5 rounded-2xl p-8 border border-white/10 backdrop-blur-sm hover:-translate-y-1 transition-transform duration-300">
                        <div className="w-12 h-12 rounded-xl bg-blue-500/20 flex items-center justify-center mb-6">
                            <svg className="w-6 h-6 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-3 text-white">Smart Upload</h3>
                        <p className="text-gray-400">Easily upload any room picture. Our AI detects floors and walls automatically.</p>
                    </div>

                    <div className="bg-white/5 rounded-2xl p-8 border border-white/10 backdrop-blur-sm hover:-translate-y-1 transition-transform duration-300">
                        <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center mb-6">
                            <svg className="w-6 h-6 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10l-2 1m0 0l-2-1m2 1v2.5M20 7l-2 1m2-1l-2-1m2 1v2.5M14 4l-2-1-2 1M4 7l2-1M4 7l2 1M4 7v2.5M12 21l-2-1m2 1l2-1m-2 1v-2.5M6 18l-2-1v-2.5M18 18l2-1v-2.5" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-3 text-white">Realistic Render</h3>
                        <p className="text-gray-400">Experience true-to-life visualization with advanced 3D texture mapping techniques.</p>
                    </div>

                    <div className="bg-white/5 rounded-2xl p-8 border border-white/10 backdrop-blur-sm hover:-translate-y-1 transition-transform duration-300">
                        <div className="w-12 h-12 rounded-xl bg-purple-500/20 flex items-center justify-center mb-6">
                            <svg className="w-6 h-6 text-purple-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-xl font-semibold mb-3 text-white">Cost & Quantity Calc</h3>
                        <p className="text-gray-400">Instantly generate accurate estimates for needed tiles to minimize wastage.</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Home;
