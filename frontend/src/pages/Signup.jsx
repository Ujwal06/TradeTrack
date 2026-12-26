import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../services/api'

function Signup() {
    const navigate = useNavigate()

    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const handleSignup = async (e) => {
        e.preventDefault()

        setError('')
        setSuccess('')

        if (password !== confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        if (password.length < 6) {
            setError('Password must contain at least 6 characters.')
            return
        }

        try {
            setLoading(true)

            const response = await api.post('/api/auth/register', {
                name: name.trim(),
                email: email.trim(),
                password,
            })

            setSuccess(
                `Account created successfully for ${response.data.name || name}!`
            )

        } catch (err) {
            console.error(
                'Signup error:',
                err.response?.data || err.message
            )

            setError(
                err.response?.data?.message ||
                'Unable to create account. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#0B0B0B] px-4 py-10">

            <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#151515] p-6 shadow-2xl sm:p-8">

                {/* Logo */}
                <div className="mb-7 text-center">
                    <h1 className="text-3xl font-bold">
                        <span className="text-white">Trade</span>
                        <span className="text-[#FF6A00]">Track</span>
                    </h1>

                    <p className="mt-3 text-sm text-zinc-400">
                        Create your account and start tracking your trades.
                    </p>
                </div>

                <form onSubmit={handleSignup} className="space-y-4">

                    {/* Name */}
                    <div>
                        <label className="mb-2 block text-sm text-zinc-300">
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter your full name"
                            required
                            autoComplete="name"
                            className="w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {/* Email */}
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
                            autoComplete="email"
                            className="w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {/* Password */}
                    <div>
                        <label className="mb-2 block text-sm text-zinc-300">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Create a password"
                            required
                            minLength={6}
                            autoComplete="new-password"
                            className="w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="mb-2 block text-sm text-zinc-300">
                            Confirm Password
                        </label>

                        <input
                            type="password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm your password"
                            required
                            autoComplete="new-password"
                            className="w-full rounded-xl border border-white/10 bg-[#202020] px-4 py-3 text-sm text-white placeholder-zinc-500 outline-none transition focus:border-orange-500"
                        />
                    </div>

                    {/* Error */}
                    {error && (
                        <p className="rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                            {error}
                        </p>
                    )}

                    {/* Success */}
                    {success && (
                        <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
                            <p>{success}</p>

                            <button
                                type="button"
                                onClick={() => navigate('/login')}
                                className="mt-3 font-semibold underline underline-offset-4"
                            >
                                Continue to Login
                            </button>
                        </div>
                    )}

                    {/* Submit */}
                    {!success && (
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full rounded-xl bg-gradient-to-r from-[#FF6A00] to-[#FF9D2E] py-3 font-semibold text-black transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading ? 'Creating Account...' : 'Create Account'}
                        </button>
                    )}

                </form>

                {/* Login Link */}
                <p className="mt-7 text-center text-sm text-zinc-400">
                    Already have an account?{' '}
                    <Link
                        to="/login"
                        className="font-semibold text-[#FF8A30] hover:text-[#FFAD42]"
                    >
                        Sign In
                    </Link>
                </p>

                <p className="mt-6 text-center text-xs text-zinc-600">
                    TradeTrack · Personal Trading Journal
                </p>

            </div>
        </div>
    )
}

export default Signup
