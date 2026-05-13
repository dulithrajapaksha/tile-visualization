import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';

const Calculator = () => {
    const location = useLocation();
    
    // State for room dimensions
    const [roomLength, setRoomLength] = useState(location.state?.roomLength || '');
    const [roomWidth, setRoomWidth] = useState(location.state?.roomWidth || '');

    // State for tile dimensions
    const [tileLength, setTileLength] = useState('');
    const [tileWidth, setTileWidth] = useState('');

    // State for wastage percentage
    const [wastage, setWastage] = useState(10); // Default 10% wastage

    // State for Cost
    const [pricePerTile, setPricePerTile] = useState('');

    // State for results
    const [results, setResults] = useState(null);
    const [isSaving, setIsSaving] = useState(false);

    const handleSave = async () => {
        if (!results) return;

        const token = localStorage.getItem('token');
        if (!token) {
            alert('Please login to save your estimate.');
            return;
        }

        setIsSaving(true);
        try {
            await axios.post('http://localhost:5000/api/estimates', {
                roomLength: parseFloat(roomLength),
                roomWidth: parseFloat(roomWidth),
                wastagePercentage: parseInt(wastage),
                totalTilesNeeded: results.totalTiles,
                estimatedCost: parseFloat(results.totalCost?.replace(/,/g, '') || 0)
            }, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });
            alert('Estimate saved to Database successfully!');
        } catch (err) {
            console.error(err);
            alert('Failed to save estimate to database.');
        } finally {
            setIsSaving(false);
        }
    };

    const calculateEstimate = (e) => {
        e.preventDefault();

        // Convert to numerical values (everything is computed in square feet now)
        const rL = parseFloat(roomLength);
        const rW = parseFloat(roomWidth);
        const tL = parseFloat(tileLength);
        const tW = parseFloat(tileWidth);
        const wPct = parseFloat(wastage) / 100;
        const price = parseFloat(pricePerTile);

        if (!rL || !rW || !tL || !tW) {
            alert("Please fill in all dimensions!");
            return;
        }

        // Calculations
        const roomArea = rL * rW;
        const tileArea = tL * tW;

        const exactTilesNeeded = roomArea / tileArea;
        const tilesWithWastage = Math.ceil(exactTilesNeeded * (1 + wPct));

        // Cost calculations
        const totalEstimatedCost = price ? tilesWithWastage * price : 0;

        setResults({
            area: roomArea.toFixed(2),
            exactTiles: Math.ceil(exactTilesNeeded),
            wastageTiles: tilesWithWastage - Math.ceil(exactTilesNeeded),
            totalTiles: tilesWithWastage,
            totalCost: totalEstimatedCost > 0 ? totalEstimatedCost.toLocaleString('en-LK') : null
        });
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                    Cost & Quantity Calculator
                </h2>
                <p className="mt-4 text-lg text-gray-400">
                    Accurately estimate the number of tiles needed for your space to minimize wastage and calculate costs.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Form Section */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-xl">
                    <form onSubmit={calculateEstimate} className="space-y-6">

                        {/* Room Dimensions */}
                        <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                            <h3 className="text-lg font-medium text-emerald-400 mb-4 flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
                                </svg>
                                Room Dimensions (Feet)
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Length (ft)</label>
                                    <input
                                        type="number" step="0.01" min="0" required
                                        value={roomLength} onChange={(e) => setRoomLength(e.target.value)}
                                        className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                        placeholder="e.g. 15"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Width (ft)</label>
                                    <input
                                        type="number" step="0.01" min="0" required
                                        value={roomWidth} onChange={(e) => setRoomWidth(e.target.value)}
                                        className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                        placeholder="e.g. 10.5"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Tile Dimensions */}
                        <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                            <h3 className="text-lg font-medium text-blue-400 mb-4 flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
                                </svg>
                                Tile Specifications
                            </h3>
                            <div className="grid grid-cols-2 gap-4 mb-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Tile Length (ft)</label>
                                    <input
                                        type="number" step="0.01" min="0" required
                                        value={tileLength} onChange={(e) => setTileLength(e.target.value)}
                                        className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                        placeholder="e.g. 2"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Tile Width (ft)</label>
                                    <input
                                        type="number" step="0.01" min="0" required
                                        value={tileWidth} onChange={(e) => setTileWidth(e.target.value)}
                                        className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                        placeholder="e.g. 2"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Price per Tile (LKR)</label>
                                    <input
                                        type="number" min="0" step="0.01"
                                        value={pricePerTile} onChange={(e) => setPricePerTile(e.target.value)}
                                        className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                                        placeholder="Optional (e.g. 1500)"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-1">Wastage Buffer (%)</label>
                                    <select
                                        value={wastage} onChange={(e) => setWastage(e.target.value)}
                                        className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2.5 text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all appearance-none"
                                    >
                                        <option value="5">5% (Simple Layout)</option>
                                        <option value="10">10% (Standard Layout)</option>
                                        <option value="15">15% (Complex/Diagonal Pattern)</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        <button
                            type="submit"
                            className="w-full py-4 rounded-xl text-white font-bold text-lg bg-emerald-500 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/40 transition-all duration-200 flex justify-center items-center"
                        >
                            <svg className="w-6 h-6 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                            Calculate Estimate
                        </button>
                    </form>
                </div>

                {/* Results Section */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 shadow-xl flex flex-col h-full">
                    <h3 className="text-2xl font-bold border-b border-gray-800 pb-4 mb-6 text-white">Estimation Results</h3>

                    {!results ? (
                        <div className="flex-grow flex flex-col items-center justify-center text-gray-500 text-center opacity-70">
                            <svg className="w-24 h-24 mb-6 text-gray-700" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                            </svg>
                            <p className="text-lg">Please fill in the dimensions and click calculate to see your estimate.</p>
                        </div>
                    ) : (
                        <div className="flex-grow flex flex-col justify-between">
                            <div className="space-y-6">
                                <div className="bg-gray-800/50 p-6 rounded-xl border border-gray-700">
                                    <p className="text-gray-400 text-sm font-medium mb-1">Total Floor/Wall Area</p>
                                    <p className="text-3xl font-bold text-white mb-6 bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                                        {results.area} <span className="text-xl text-gray-400">sq. ft</span>
                                    </p>

                                    <div className="space-y-3">
                                        <div className="flex justify-between items-center pb-3 border-b border-gray-700/50">
                                            <span className="text-gray-400">Exact Tiles Required</span>
                                            <span className="text-white font-medium">{results.exactTiles} tiles</span>
                                        </div>
                                        <div className="flex justify-between items-center pb-3 border-b border-gray-700/50 text-orange-400">
                                            <span className="flex items-center">
                                                <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                                Wastage Buffer (+{wastage}%)
                                            </span>
                                            <span className="font-medium">+{results.wastageTiles} tiles</span>
                                        </div>
                                        <div className="flex justify-between items-center pt-2">
                                            <span className="text-gray-300 font-semibold text-lg">Total Tiles Needed</span>
                                            <span className="text-emerald-400 font-bold text-2xl">{results.totalTiles} tiles</span>
                                        </div>
                                    </div>
                                </div>

                                {results.totalCost && (
                                    <div className="bg-gradient-to-br from-emerald-500/10 to-blue-500/10 p-6 rounded-xl border border-emerald-500/20">
                                        <p className="text-gray-400 text-sm font-medium mb-1">Estimated Material Cost</p>
                                        <p className="text-4xl font-extrabold text-white">
                                            <span className="text-2xl text-emerald-400 mr-2">LKR</span>
                                            {results.totalCost}
                                        </p>
                                        <p className="text-xs text-gray-500 mt-2">*Cost does not include installation labor or supplementary materials like grout and mortar.</p>
                                    </div>
                                )}
                            </div>

                            <button
                                className={`mt-8 w-full py-3 rounded-lg text-white/80 font-medium text-sm border border-gray-700 transition-colors ${isSaving ? 'bg-gray-800 cursor-wait' : 'hover:bg-gray-800'}`}
                                onClick={handleSave}
                                disabled={isSaving}
                            >
                                {isSaving ? 'Saving...' : 'Save Estimate to Database'}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Calculator;
