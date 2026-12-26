
import { useState } from 'react'
import {Link, useNavigate} from 'react-router-dom'
import api from '../services/api'

function Login() {
    const navigate = useNavigate()

    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')

    const handleLogin = async (e) => {
        e.preventDefault()

        try {
            setLoading(true)
            setError('')

            const response = await api.post('/api/auth/login', {
                email,
                password,
            })

            const { token, name, email: userEmail } = response.data

            localStorage.setItem('token', token)
            localStorage.setItem('userName', name)
            localStorage.setItem('userEmail', userEmail)

            navigate('/')
        } catch (err) {
            console.error('Login error:', err.response?.data || err.message)

            setError(
                err.response?.data?.message ||
                'Invalid email or password. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] px-4 py-10">
            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151515] p-6 shadow-2xl sm:p-8">

                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold">
                        <span className="text-white">Trade</span>
                        <span className="text-[#FF6A00]">Track</span>
                    </h1>

                    <p className="mt-3 text-sm text-zinc-400">
                        Welcome back! Sign in to continue.
                    </p>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">

                    <div>
                        <label className="mb-2 block text-sm text-zinc-300">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter your email"
                            required
                            className="w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-orange-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm text-zinc-300">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter your password"
                            required
                            className="w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {error && (
                        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF9D2E] py-3 font-semibold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading ? 'Signing in...' : 'Sign In'}
                    </button>

                </form>

                <p className="mt-6 text-center text-sm text-zinc-400">
                    Don't have an account?{' '}
                    <Link
                        to="/signup"
                        className="font-semibold text-[#FF8A30] hover:text-[#FFAD42]"
                    >
                        Create Account
                    </Link>
                </p>

                <p className="mt-8 text-center text-xs text-zinc-500">
                    TradeTrack · Personal Trading Journal
                </p>

            </div>
        </div>
    )
}

export default Login
