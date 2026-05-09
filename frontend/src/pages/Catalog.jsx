import { useState, useEffect } from 'react';
import axios from 'axios';

const Catalog = () => {
    const [tiles, setTiles] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchTiles = async () => {
            try {
                const response = await axios.get('http://localhost:5000/api/tiles');
                setTiles(response.data);
                setIsLoading(false);
            } catch (err) {
                console.error("Error fetching catalog:", err);
                setError("Failed to load catalog. Is the backend running?");
                setIsLoading(false);
            }
        };

        fetchTiles();
    }, []);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                    Tile Catalog
                </h2>
                <p className="mt-4 text-lg text-gray-400">
                    Browse our extensive collection of premium tiles.
                </p>
            </div>

            {isLoading ? (
                <div className="flex justify-center items-center py-20">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
                </div>
            ) : error ? (
                <div className="text-center text-red-500 bg-red-500/10 py-4 rounded-xl border border-red-500/20">
                    {error}
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {tiles.map((tile) => (
                        <div key={tile._id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden hover:border-emerald-500/50 transition-colors group cursor-pointer flex flex-col">
                            <div className="h-48 bg-gray-800 relative">
                                <img src={tile.imageUrl || "https://placehold.co/400x400/333/666?text=Image+Unavailable"} alt={tile.name} className="w-full h-full object-cover" />
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60"></div>
                                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                                    <span className="text-white font-medium bg-emerald-500 px-4 py-2 rounded-full text-sm">Preview in Room</span>
                                </div>
                            </div>
                            <div className="p-4 flex flex-col flex-grow">
                                <h3 className="text-lg font-semibold text-white truncate">{tile.name}</h3>
                                <p className="text-sm text-gray-400 mt-1">{tile.length}x{tile.width} ft • {tile.material}</p>
                                <div className="mt-auto pt-4 flex justify-between items-center">
                                    <span className="text-emerald-400 font-bold">LKR {tile.price.toLocaleString('en-LK')}</span>
                                    <button className="text-gray-400 hover:text-white" title="Add to list">
                                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Catalog;
