import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import toast from 'react-hot-toast';

const Auth = () => {
    const { axios, setToken, setUser, navigate } = useAppContext();
    const [state, setState] = useState('Login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const onSubmitHandler = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const endpoint = state === 'Sign Up' ? '/api/user/register' : '/api/user/login';
            const payload = state === 'Sign Up' ? { name, email, password } : { email, password };
            const { data } = await axios.post(endpoint, payload);

            if (data.success) {
                setToken(data.token);
                setUser(data.user);
                localStorage.setItem('token', data.token);
                axios.defaults.headers.common['Authorization'] = data.token;
                toast.success(state === 'Sign Up' ? 'Account created!' : 'Welcome back!');
                navigate('/');
            } else {
                toast.error(data.message);
            }
        } catch (error) {
            toast.error(error.message);
        }
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
            <div className="w-full max-w-md">
                {/* Logo / Brand */}
                <div className="text-center mb-8">
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">InkWave</h1>
                    <p className="text-gray-500 mt-1 text-sm">
                        {state === 'Sign Up' ? 'Join thousands of writers on InkWave' : 'Sign in to continue writing'}
                    </p>
                </div>

                {/* Card */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8">
                    {/* Tab switcher */}
                    <div className="flex bg-gray-100 rounded-xl p-1 mb-8">
                        {['Login', 'Sign Up'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setState(tab)}
                                className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all ${
                                    state === tab
                                        ? 'bg-white text-gray-900 shadow-sm'
                                        : 'text-gray-500 hover:text-gray-700'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    <form onSubmit={onSubmitHandler} className="space-y-5">
                        {state === 'Sign Up' && (
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                    Full Name
                                </label>
                                <input
                                    type="text"
                                    onChange={(e) => setName(e.target.value)}
                                    value={name}
                                    className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none text-sm"
                                    placeholder="Kartik Manuja"
                                    required
                                />
                            </div>
                        )}

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Email Address
                            </label>
                            <input
                                type="email"
                                onChange={(e) => setEmail(e.target.value)}
                                value={email}
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none text-sm"
                                placeholder="you@example.com"
                                required
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                Password
                            </label>
                            <input
                                type="password"
                                onChange={(e) => setPassword(e.target.value)}
                                value={password}
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 text-gray-900 placeholder-gray-400 focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all outline-none text-sm"
                                placeholder="Min. 6 characters"
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 rounded-xl shadow-sm transition-colors disabled:opacity-50 text-sm mt-2"
                        >
                            {loading ? 'Please wait...' : state === 'Sign Up' ? 'Create Account' : 'Sign In'}
                        </button>
                    </form>

                    <p className="text-center text-sm text-gray-500 mt-6">
                        {state === 'Sign Up' ? (
                            <>Already have an account?{' '}
                                <button onClick={() => setState('Login')} className="text-violet-600 font-semibold hover:underline">
                                    Sign in
                                </button>
                            </>
                        ) : (
                            <>Don't have an account?{' '}
                                <button onClick={() => setState('Sign Up')} className="text-violet-600 font-semibold hover:underline">
                                    Create one
                                </button>
                            </>
                        )}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Auth;
