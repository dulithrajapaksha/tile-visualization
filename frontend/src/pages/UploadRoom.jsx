import { useState } from 'react';
import axios from 'axios';

const UploadRoom = () => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleUpload = async () => {
        if (!selectedFile) return;
        setIsProcessing(true);
        setAnalysisResult(null);

        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            const response = await axios.post('http://localhost:8000/analyze-room/', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            setAnalysisResult(response.data);
        } catch (error) {
            console.error('Error analyzing room:', error);
            alert('Failed to analyze room.');
        } finally {
            setIsProcessing(false);
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
                    Visualize Your Space
                </h2>
                <p className="mt-4 text-lg text-gray-400">
                    Upload a clear photo of your room. Our AI will automatically detect floor and wall boundaries.
                </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                {/* Upload Section */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 flex flex-col items-center justify-center min-h-[400px]">
                    {!previewUrl ? (
                        <div className="w-full h-full border-2 border-dashed border-gray-700 rounded-xl flex flex-col items-center justify-center p-6 hover:border-emerald-500/50 hover:bg-emerald-500/5 transition-all cursor-pointer relative">
                            <input
                                type="file"
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                accept="image/*"
                                onChange={handleFileChange}
                            />
                            <svg className="w-16 h-16 text-gray-500 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                            <p className="text-lg text-gray-300 font-medium">Click to upload or drag & drop</p>
                            <p className="text-sm text-gray-500 mt-2">SVG, PNG, JPG or GIF (max. 10MB)</p>
                        </div>
                    ) : (
                        <div className="w-full flex-col flex h-full">
                            <div className="relative rounded-xl overflow-hidden shadow-2xl">
                                <img src={previewUrl} alt="Room Preview" className="w-full h-auto object-cover max-h-[500px]" />
                                <button
                                    onClick={() => { setSelectedFile(null); setPreviewUrl(''); }}
                                    className="absolute top-4 right-4 bg-gray-900/80 text-white p-2 rounded-full hover:bg-red-500 transition-colors"
                                >
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>
                            <button
                                onClick={handleUpload}
                                disabled={isProcessing}
                                className={`mt-6 w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg shadow-emerald-500/20 transition-all ${isProcessing ? 'bg-emerald-600/50 cursor-not-allowed' : 'bg-emerald-500 hover:bg-emerald-400 hover:shadow-emerald-500/40'}`}
                            >
                                {isProcessing ? (
                                    <span className="flex items-center justify-center">
                                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Executing AI Analysis...
                                    </span>
                                ) : 'Analyze Room Dimensions'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Estimation / Settings panel placeholder */}
                <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8">
                    <div className="border-b border-gray-800 pb-4 mb-6">
                        <h3 className="text-xl font-semibold text-white">Tile Configuration</h3>
                        <p className="text-sm text-gray-400">Select tiles to visualize after uploading</p>
                    </div>

                    <div className="opacity-50 select-none">
                        <div className="space-y-4">
                            <div className="bg-gray-800 p-4 rounded-xl flex items-center justify-between">
                                <span className="text-gray-300">Target Area</span>
                                <span className={`px-3 py-1 rounded text-sm ${analysisResult ? 'bg-emerald-500/20 text-emerald-400 font-medium' : 'bg-gray-700 text-gray-400'}`}>
                                    {analysisResult ? `${analysisResult.room_length_ft}ft × ${analysisResult.room_width_ft}ft` : 'Awaiting Upload'}
                                </span>
                            </div>
                            <div className="bg-gray-800 p-4 rounded-xl">
                                <span className="text-gray-300 block mb-2">Tile Selection</span>
                                <div className="grid grid-cols-4 gap-2">
                                    {[1, 2, 3, 4].map(idx => (
                                        <div key={idx} className="w-full aspect-square bg-gray-700/50 rounded-lg border border-gray-600"></div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UploadRoom;
