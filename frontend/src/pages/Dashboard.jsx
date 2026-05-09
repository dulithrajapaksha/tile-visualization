const Dashboard = () => {
    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <div className="mb-8">
                <h2 className="text-3xl font-extrabold text-white">
                    My Dashboard
                </h2>
                <p className="mt-2 text-gray-400">
                    Manage your saved visualizations and estimates.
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
                    <h3 className="text-gray-400 text-sm font-medium">Favorite Tiles</h3>
                    <p className="text-3xl font-bold text-white mt-2">8</p>
                </div>
            </div>

            <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-800">
                    <h3 className="text-lg font-medium text-white">Recent Visualizations</h3>
                </div>
                <div className="divide-y divide-gray-800">
                    <div className="p-6 text-center text-gray-500">
                        No recent activity found. Head to the <a href="/upload" className="text-emerald-400 hover:underline">Visualize</a> page to get started.
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
