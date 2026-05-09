import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post('http://localhost:5000/api/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            navigate('/dashboard');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="max-w-md mx-auto px-4 py-12">
            <h2 className="text-3xl font-extrabold text-white text-center mb-8">Sign In</h2>
            {error && <div className="bg-red-500/20 border border-red-500 text-red-400 p-3 rounded mb-4">{error}</div>}
            <form onSubmit={handleLogin} className="bg-gray-900 border border-gray-800 rounded-xl p-6 shadow-xl space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Email</label>
                    <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none focus:border-emerald-500" />
                </div>
                <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1">Password</label>
                    <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full bg-gray-950 border border-gray-700 rounded-lg px-4 py-2 text-white outline-none focus:border-emerald-500" />
                </div>
                <button type="submit" className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-bold py-3 rounded-lg transition-colors mt-2">Login</button>
                <p className="text-gray-400 text-sm text-center mt-4">Don't have an account? <Link to="/register" className="text-emerald-400 hover:underline">Register here</Link></p>
            </form>
        </div>
    );
};

export default Login;
