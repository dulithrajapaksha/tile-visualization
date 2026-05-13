import { useState, useEffect } from 'react';
import axios from 'axios';

const Dashboard = () => {
    const [tileName, setTileName] = useState('');
    const [material, setMaterial] = useState('');
    const [tiles, setTiles] = useState([]);

    useEffect(() => {
        fetchTiles();
    }, []);

    const fetchTiles = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/tiles');
            setTiles(res.data);
        } catch (err) {
            console.error("Failed to fetch tiles", err);
        }
    };

    const handleDeleteTile = async (id) => {
        const token = localStorage.getItem('token');
        if (!token) return alert('You must be logged in as an admin to delete tiles.');
        
        if (!window.confirm('Are you sure you want to delete this tile?')) return;

        try {
            await axios.delete(`http://localhost:5000/api/tiles/${id}`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setTiles(tiles.filter(t => t._id !== id));
            alert('Tile deleted successfully.');
        } catch (error) {
            console.error('Error deleting tile:', error);
            alert('Failed to delete tile.');
        }
    };
    const [length, setLength] = useState('');
    const [width, setWidth] = useState('');
    const [price, setPrice] = useState('');
    const [image, setImage] = useState(null);
    const [isUploading, setIsUploading] = useState(false);

    const handleTileUpload = async (e) => {
        e.preventDefault();
        
        const token = localStorage.getItem('token');
        if (!token) {
            alert('You must be logged in as an admin to upload tiles.');
            return;
        }

        if (!image) {
            alert('Please select an image for the tile.');
            return;
        }

        setIsUploading(true);
        const formData = new FormData();
        formData.append('name', tileName);
        formData.append('material', material);
        formData.append('length', length);
        formData.append('width', width);
        formData.append('price', price);
        formData.append('image', image);

        try {
            const response = await axios.post('http://localhost:5000/api/tiles', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`
                }
            });
            alert('Custom tile uploaded successfully! It is now in the Catalog.');
            // Update UI
            setTiles([...tiles, response.data]);
            // Reset form
            setTileName(''); setMaterial(''); setLength(''); setWidth(''); setPrice(''); setImage(null);
        } catch (error) {
            console.error('Error uploading tile:', error);
            alert('Failed to upload custom tile.');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-white">
                    My Dashboard
                </h2>
                <p className="mt-2 text-gray-400">
                    Manage your saved visualizations and custom tile catalog.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                    <h3 className="text-gray-400 text-sm font-medium">Saved Designs</h3>
                    <p className="text-3xl font-bold text-white mt-2">12</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                    <h3 className="text-gray-400 text-sm font-medium">Total Estimates</h3>
                    <p className="text-3xl font-bold text-white mt-2">5</p>
                </div>
                <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
                    <h3 className="text-gray-400 text-sm font-medium">Custom Tiles</h3>
                    <p className="text-3xl font-bold text-emerald-400 mt-2">{tiles.length}</p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Admin Tile Upload Form */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden shadow-xl">
                    <div className="px-6 py-5 border-b border-gray-800 bg-gray-800/30">
                        <h3 className="text-lg font-bold text-emerald-400">Add Custom Tile to Catalog</h3>
                        <p className="text-sm text-gray-400 mt-1">Upload your own tile textures to be used in the visualizer.</p>
                    </div>
                    <form onSubmit={handleTileUpload} className="p-6 space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Tile Name</label>
                            <input type="text" required value={tileName} onChange={(e) => setTileName(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none" placeholder="e.g. Matte Black Porcelain" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Material</label>
                                <input type="text" value={material} onChange={(e) => setMaterial(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none" placeholder="e.g. Ceramic" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Price (LKR)</label>
                                <input type="number" required min="0" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none" placeholder="1500" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Length (ft)</label>
                                <input type="number" required step="0.01" min="0" value={length} onChange={(e) => setLength(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none" placeholder="2" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-400 mb-1">Width (ft)</label>
                                <input type="number" required step="0.01" min="0" value={width} onChange={(e) => setWidth(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none" placeholder="2" />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-400 mb-1">Tile Texture Image</label>
                            <input type="file" required accept="image/*" onChange={(e) => setImage(e.target.files[0])} className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white focus:border-emerald-500 outline-none file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-emerald-500/20 file:text-emerald-400 hover:file:bg-emerald-500/30" />
                        </div>
                        <button type="submit" disabled={isUploading} className={`w-full py-3 mt-4 rounded-lg text-white font-bold transition-all ${isUploading ? 'bg-emerald-700 cursor-not-allowed opacity-50' : 'bg-emerald-500 hover:bg-emerald-400'}`}>
                            {isUploading ? 'Uploading Tile...' : 'Upload to Catalog'}
                        </button>
                    </form>
                </div>

                {/* Manage Catalog */}
                <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden h-fit flex flex-col max-h-[800px]">
                    <div className="px-6 py-5 border-b border-gray-800 bg-gray-800/30">
                        <h3 className="text-lg font-bold text-white">Manage Catalog</h3>
                        <p className="text-sm text-gray-400 mt-1">View and delete your custom tiles.</p>
                    </div>
                    <div className="p-6 overflow-y-auto">
                        {tiles.length === 0 ? (
                            <div className="text-center text-gray-500 py-8">No custom tiles found. Upload one to get started!</div>
                        ) : (
                            <div className="grid grid-cols-2 gap-4">
                                {tiles.map(tile => (
                                    <div key={tile._id} className="bg-gray-800 rounded-lg overflow-hidden border border-gray-700 relative group">
                                        <img src={tile.imageUrl} alt={tile.name} className="w-full h-32 object-cover" />
                                        <div className="p-3">
                                            <p className="text-white font-medium truncate" title={tile.name}>{tile.name}</p>
                                            <p className="text-xs text-gray-400">{tile.length}ft × {tile.width}ft</p>
                                            <p className="text-sm text-emerald-400 font-bold mt-1">Rs. {tile.price}</p>
                                        </div>
                                        <button 
                                            onClick={() => handleDeleteTile(tile._id)}
                                            className="absolute top-2 right-2 bg-red-600/90 hover:bg-red-500 text-white p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                                            title="Delete Tile"
                                        >
                                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
