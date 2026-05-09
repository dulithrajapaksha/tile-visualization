import { Link } from 'react-router-dom';

const NotFound = () => {
    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 sm:px-6 lg:px-8">
            <div className="text-center">
                <h1 className="text-9xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-emerald-500 to-blue-500 tracking-widest">
                    404
                </h1>
                <h2 className="mt-4 text-3xl font-bold text-white tracking-tight sm:text-4xl">
                    Page not found
                </h2>
                <p className="mt-4 text-lg text-gray-400">
                    Sorry, we couldn't find the page you're looking for.
                </p>
                <div className="mt-8">
                    <Link
                        to="/"
                        className="inline-flex items-center justify-center rounded-full py-3 px-8 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-400 transition-all duration-200"
                    >
                        Go back home
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default NotFound;
