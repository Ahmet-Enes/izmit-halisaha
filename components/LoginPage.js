"use client"

import { useState } from 'react';
import { api } from '@/lib/api';
import { Lock, User, LogIn, AlertCircle, ShieldCheck } from 'lucide-react';

export default function LoginPage({ onLoginSuccess }) {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setIsLoading(true);

        try {
            const response = await api.login(username, password);
            onLoginSuccess(response.token);
        } catch (err) {
            setError('Geçersiz isim-şifre!');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center p-10 min-h-[60vh]">
            <form className="bg-white border border-gray-200 rounded-2xl p-10 w-full max-w-[450px] shadow-2xl text-gray-800" onSubmit={handleSubmit}>
                <div className="flex justify-center mb-6">
                    <div className="bg-green-100 p-4 rounded-full">
                        <ShieldCheck className="text-green-600" size={40} />
                    </div>
                </div>
                <h2 className="text-3xl font-black text-center mb-2 mt-0">Admin Erişim</h2>
                <p className="text-center text-gray-400 mb-8 font-medium">Maçları yönetmek için giriş yapınız</p>
                
                <div className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2" htmlFor="username">
                            <User size={14} /> Username
                        </label>
                        <input
                            className="w-full p-4 text-lg border border-gray-100 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all font-bold"
                            type="text"
                            id="username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="Your username"
                            required
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-black uppercase tracking-widest text-gray-400 flex items-center gap-2" htmlFor="password">
                            <Lock size={14} /> Password
                        </label>
                        <input
                            className="w-full p-4 text-lg border border-gray-100 rounded-xl bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white transition-all font-bold"
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Your password"
                            required
                        />
                    </div>
                </div>

                {error && (
                    <div className="flex items-center gap-2 text-red-600 bg-red-50 border border-red-100 p-4 rounded-xl mt-6 font-bold">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                <button 
                    className="w-full mt-8 p-4 text-lg bg-green-600 text-white border-none rounded-xl cursor-pointer font-black hover:bg-green-700 transition-all shadow-lg active:scale-95 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center justify-center gap-2" 
                    type="submit" 
                    disabled={isLoading}
                >
                    {isLoading ? (
                        <>Logging in...</>
                    ) : (
                        <>
                            <LogIn size={20} />
                            Login
                        </>
                    )}
                </button>
            </form>
        </div>
    );
}
