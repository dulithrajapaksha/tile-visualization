import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const UploadRoom = () => {
    const navigate = useNavigate();
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [cameraHeight, setCameraHeight] = useState(5.5);
    const [manualLength, setManualLength] = useState('');
    const [manualWidth, setManualWidth] = useState('');

    // Visualization States
    const [points, setPoints] = useState([]);
    const [tiles, setTiles] = useState([]);
    const [selectedTileUrl, setSelectedTileUrl] = useState('');
    const [visualizedImg, setVisualizedImg] = useState('');
    const [isVisualizing, setIsVisualizing] = useState(false);
    const imageRef = useRef(null);

    useEffect(() => {
        // Fetch tiles for selection
        const fetchTiles = async () => {
            try {
                const res = await axios.get('http://localhost:5000/api/tiles');
                setTiles(res.data);
                if (res.data.length > 0) {
                    setSelectedTileUrl(res.data[0].imageUrl);
                }
            } catch (err) {
                console.error("Failed to fetch tiles", err);
            }
        };
        fetchTiles();
    }, []);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setPoints([]); // reset points
            setVisualizedImg('');
            setAnalysisResult(null);
        }
    };

    const handleImageClick = (e) => {
        if (points.length >= 4 || visualizedImg) return;

        const rect = imageRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;

        setPoints([...points, { x, y }]);
    };

    const handleUpload = async () => {
        if (!selectedFile) return;
        setIsProcessing(true);
        setAnalysisResult(null);

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('cameraHeight', cameraHeight);

        try {
            const response = await axios.post('http://localhost:8000/analyze-room/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setAnalysisResult(response.data);
            if (response.data.room_length_ft && response.data.room_width_ft) {
                setManualLength(response.data.room_length_ft);
                setManualWidth(response.data.room_width_ft);
            }
        } catch (error) {
            console.error('Error analyzing room:', error);
            alert('Failed to analyze room dimensions.');
        } finally {
            setIsProcessing(false);
        }
    };

    const handleVisualize = async () => {
        if (!selectedFile || points.length !== 4 || !selectedTileUrl) return;
        setIsVisualizing(true);

        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('tile_url', selectedTileUrl);
        formData.append('points', JSON.stringify(points));

        try {
            const response = await axios.post('http://localhost:8000/visualize/', formData, {
                responseType: 'blob' // We expect an image back
            });
            setVisualizedImg(URL.createObjectURL(response.data));
        } catch (error) {
            console.error('Error generating visualization:', error);
            alert('Failed to generate virtual visualization.');
        } finally {
            setIsVisualizing(false);
        }
    };

    // Auto-trigger visualization when a new tile is selected or all 4 points are placed
    useEffect(() => {
        if (points.length === 4 && selectedFile && selectedTileUrl) {
            handleVisualize();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedTileUrl, points.length]);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-extrabold text-white sm:text-4xl">Visualize Your Space</h2>
                <p className="mt-4 text-lg text-gray-400">Upload a photo, select 4 corners of your floor, and see the tiles come to life.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Upload & Canvas Section */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[400px]">
                    {!previewUrl ? (
                        <div className="w-full h-full border-2 border-dashed border-gray-700 rounded-xl flex flex-col items-center justify-center p-6 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all cursor-pointer relative">
                            <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept="image/*" onChange={handleFileChange} />
                            <svg className="w-16 h-16 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <p className="text-lg text-gray-300 font-medium">Click to upload or drag & drop</p>
                        </div>
                    ) : (
                        <div className="w-full flex-col flex h-full">
                            <div className="relative rounded-xl overflow-hidden shadow-2xl bg-black inline-block">
                                <img
                                    ref={imageRef}
                                    src={visualizedImg || previewUrl}
                                    alt="Room Preview"
                                    className="w-full h-auto object-cover max-h-[500px]"
                                    onClick={handleImageClick}
                                    style={{ cursor: (!visualizedImg && points.length < 4) ? 'crosshair' : 'default' }}
                                />

                                {/* Draw Points */}
                                {!visualizedImg && points.map((p, idx) => (
                                    <div key={idx} className="absolute w-4 h-4 bg-emerald-500 border-2 border-white rounded-full transform -translate-x-1/2 -translate-y-1/2 shadow-lg shadow-black/50"
                                        style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%` }}
                                    ></div>
                                ))}

                                <button onClick={() => { setSelectedFile(null); setPreviewUrl(''); setVisualizedImg(''); setPoints([]); }} className="absolute top-4 right-4 bg-gray-900/80 text-white p-2 rounded-full hover:bg-red-500 transition-colors">
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                                </button>
                            </div>

                            {!visualizedImg && (
                                <div className="mt-4 bg-gray-800 p-4 rounded-xl border border-gray-700">
                                    <label className="block text-sm font-medium text-gray-400 mb-2 text-center">
                                        Camera Height (ft): <span className="text-white font-bold">{cameraHeight}</span>
                                    </label>
                                    <input
                                        type="range"
                                        min="1"
                                        max="10"
                                        step="0.1"
                                        value={cameraHeight}
                                        onChange={(e) => setCameraHeight(e.target.value)}
                                        className="w-full accent-emerald-500"
                                    />
                                    <p className="text-xs text-gray-500 text-center mt-2">Adjust this to improve AI area estimation accuracy.</p>
                                </div>
                            )}

                            {!visualizedImg && (
                                <p className="text-center mt-3 text-emerald-400 font-medium">
                                    {points.length < 4 ? `Click ${4 - points.length} more corners on the floor.` : 'Area selected! Select a tile and generate.'}
                                    {points.length > 0 && points.length < 4 && <button onClick={() => setPoints([])} className="ml-4 text-gray-400 hover:text-white underline text-sm">Reset Points</button>}
                                </p>
                            )}

                            <div className="grid grid-cols-2 gap-4 mt-4">
                                <button onClick={handleUpload} disabled={isProcessing || visualizedImg} className={`py-3 rounded-xl text-white font-bold transition-all ${isProcessing || visualizedImg ? 'bg-gray-700 cursor-not-allowed opacity-50' : 'bg-gray-800 hover:bg-gray-700 border border-gray-600'}`}>
                                    {isProcessing ? 'Analyzing...' : '1. Get Dimensions'}
                                </button>
                                <button onClick={handleVisualize} disabled={isVisualizing || points.length !== 4} className={`py-3 rounded-xl text-white font-bold shadow-lg transition-all ${isVisualizing || points.length !== 4 ? 'bg-gray-700 cursor-not-allowed opacity-50' : 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20'}`}>
                                    {isVisualizing ? 'Rendering...' : '2. Visualize Tile'}
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Settings Panel */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 flex flex-col">
                    <h3 className="text-xl font-semibold text-white border-b border-gray-800 pb-4 mb-6">Tile Configuration</h3>

                    {/* Tile Selection */}
                    <div className="bg-gray-800 p-6 rounded-xl mb-6">
                        <span className="text-gray-300 block mb-3 font-medium">Select a Tile from Catalog</span>
                        <div className="grid grid-cols-3 gap-3">
                            {tiles.map(tile => (
                                <div
                                    key={tile._id}
                                    onClick={() => setSelectedTileUrl(tile.imageUrl)}
                                    className={`w-full aspect-square bg-gray-700 rounded-lg overflow-hidden cursor-pointer border-2 transition-all ${selectedTileUrl === tile.imageUrl ? 'border-emerald-500 shadow-lg shadow-emerald-500/20' : 'border-transparent hover:border-gray-500'}`}
                                >
                                    <img src={tile.imageUrl} alt={tile.name} className="w-full h-full object-cover" />
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="w-full bg-gray-800 p-6 rounded-xl flex flex-col items-center justify-center mb-6 border border-gray-700">
                        <span className="text-gray-400 mb-4 font-medium">Room Dimensions</span>

                        <div className="flex items-center space-x-4 w-full">
                            <div className="flex-1">
                                <label className="block text-xs text-gray-400 mb-1">Length (ft)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={manualLength}
                                    onChange={(e) => setManualLength(e.target.value)}
                                    className="w-full bg-gray-950 border border-gray-600 rounded-lg px-3 py-2 text-emerald-400 font-bold text-center outline-none focus:border-emerald-500"
                                    placeholder="0"
                                />
                            </div>
                            <span className="text-gray-500 font-bold text-xl mt-4">×</span>
                            <div className="flex-1">
                                <label className="block text-xs text-gray-400 mb-1">Width (ft)</label>
                                <input
                                    type="number"
                                    min="0"
                                    step="0.1"
                                    value={manualWidth}
                                    onChange={(e) => setManualWidth(e.target.value)}
                                    className="w-full bg-gray-950 border border-gray-600 rounded-lg px-3 py-2 text-emerald-400 font-bold text-center outline-none focus:border-emerald-500"
                                    placeholder="0"
                                />
                            </div>
                        </div>

                        {analysisResult?.message && (
                            <p className="text-xs text-gray-400 mt-4 text-center">{analysisResult.message}</p>
                        )}
                        {!analysisResult && (
                            <p className="text-xs text-gray-500 mt-3 italic text-center">Run AI Analysis or enter manually.</p>
                        )}
                    </div>

                    <button
                        onClick={() => navigate('/calculator', { state: { roomLength: manualLength, roomWidth: manualWidth } })}
                        disabled={!manualLength || !manualWidth}
                        className={`mt-auto w-full py-4 rounded-xl text-white font-bold text-lg transition-all ${(!manualLength || !manualWidth) ? 'bg-gray-700 cursor-not-allowed opacity-50' : 'bg-blue-600 hover:bg-blue-500 shadow-lg shadow-blue-500/30'}`}
                    >
                        Proceed to Calculator →
                    </button>
                </div>
            </div>
        </div>
    );
};

export default UploadRoom;
