import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import api from '../services/api'
import heroImage from '../assets/tradetrack-hero.png'

function Auth() {
    const navigate = useNavigate()

    const [mode, setMode] = useState('login')
    const [name, setName] = useState('')
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const isLogin = mode === 'login'

    const switchMode = (nextMode) => {
        setMode(nextMode)
        setError('')
        setSuccess('')
        setPassword('')
        setConfirmPassword('')
        setShowPassword(false)
        setShowConfirmPassword(false)
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setSuccess('')

        if (!isLogin && password !== confirmPassword) {
            setError('Passwords do not match.')
            return
        }

        if (!isLogin && password.length < 6) {
            setError('Password must contain at least 6 characters.')
            return
        }

        try {
            setLoading(true)

            if (isLogin) {
                const response = await api.post('/api/auth/login', {
                    email: email.trim(),
                    password,
                })

                const {
                    token,
                    name: userName,
                    email: userEmail,
                } = response.data

                localStorage.setItem('token', token)
                localStorage.setItem('userName', userName)
                localStorage.setItem('userEmail', userEmail)

                navigate('/')
            } else {
                const response = await api.post('/api/auth/register', {
                    name: name.trim(),
                    email: email.trim(),
                    password,
                })

                setSuccess(
                    `Account created successfully for ${response.data.name || name}! Please log in.`
                )

                setMode('login')
                setPassword('')
                setConfirmPassword('')
                setShowPassword(false)
                setShowConfirmPassword(false)
            }
        } catch (err) {
            console.error(
                'Authentication error:',
                err.response?.data || err.message
            )

            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Something went wrong. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    const inputClass =
        'w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3.5 text-sm text-black outline-none transition placeholder:text-gray-400 focus:border-[#D71920] focus:bg-white focus:ring-2 focus:ring-red-600/10'

    const PasswordToggle = ({ visible, onToggle, label }) => (
        <button
            type="button"
            onClick={onToggle}
            aria-label={visible ? `Hide ${label}` : `Show ${label}`}
            title={visible ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-3 flex items-center justify-center px-2 text-gray-500 transition hover:text-[#D71920]"
        >
            {visible ? (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M3 3l18 18" />
                    <path d="M10.6 10.6a2 2 0 002.8 2.8" />
                    <path d="M9.9 5.2A10.5 10.5 0 0112 5c5 0 9 7 9 7a15.7 15.7 0 01-3.1 3.8" />
                    <path d="M6.2 6.2C3.5 8 2 12 2 12s4 7 10 7a9.8 9.8 0 004-.8" />
                </svg>
            ) : (
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7z" />
                    <circle cx="12" cy="12" r="3" />
                </svg>
            )}
        </button>
    )

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-white px-4 py-8 text-black sm:px-6 lg:px-10">

            <div className="pointer-events-none absolute -left-40 top-0 h-96 w-96 rounded-full bg-red-100/70 blur-[140px]" />
            <div className="pointer-events-none absolute -bottom-40 right-0 h-96 w-96 rounded-full bg-gray-100 blur-[140px]" />

            <div
                className="pointer-events-none absolute inset-0 opacity-[0.035]"
                style={{
                    backgroundImage:
                        'linear-gradient(#000000 1px, transparent 1px), linear-gradient(90deg, #000000 1px, transparent 1px)',
                    backgroundSize: '55px 55px',
                }}
            />

            <div className="relative z-10 grid w-full max-w-6xl items-center gap-12 lg:grid-cols-2 lg:gap-16">

                <section className="flex flex-col justify-center">

                    <div className="mb-10">
                        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                            TRADE<span className="text-[#D71920]">TRACK</span>
                        </h1>

                        <p className="mt-2 text-xs font-semibold uppercase tracking-[0.35em] text-gray-400">
                            Your Personal Trading Journal
                        </p>
                    </div>

                    <div>
                        <p className="mb-4 text-sm font-bold uppercase tracking-[0.25em] text-[#D71920]">
                            Trade smarter. Track better.
                        </p>

                        <h2 className="max-w-xl text-4xl leading-tight tracking-tight text-gray-500 sm:text-5xl lg:text-6xl">
                            Master your
                            <span className="block bg-gradient-to-r from-[#D71920] to-[#F05252] bg-clip-text text-transparent">
                                Trading Journey.
                            </span>
                        </h2>

                        <p className="mt-6 max-w-lg text-sm leading-7 text-gray-500 sm:text-base">
                            Every trade tells a story. Track your performance,
                            understand your decisions, and build consistency
                            with TradeTrack.
                        </p>
                    </div>

                    <div className="group relative mx-auto mt-10 aspect-square w-full max-w-[340px] overflow-hidden rounded-tr-2xl rounded-bl-2xl border border-gray-200 bg-gray-50 lg:mx-0">
                        <img
                            src={heroImage}
                            alt="TradeTrack trading visual"
                            className="h-full w-full object-contain object-center transition-transform duration-500 group-hover:scale-105"
                        />

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-white/10 to-transparent" />

                        <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-transparent via-[#D71920] to-transparent opacity-80" />
                    </div>

                    <div className="mt-8 grid grid-cols-3 gap-3">
                        {[
                            ['01', 'Track Trades'],
                            ['02', 'Analyse P&L'],
                            ['03', 'Improve'],
                        ].map(([number, label]) => (
                            <div
                                key={number}
                                className="border-l border-red-600/40 pl-3"
                            >
                                <p className="text-xs font-bold text-[#D71920]">
                                    {number}
                                </p>
                                <p className="mt-1 text-xs text-gray-500 sm:text-sm">
                                    {label}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="w-full max-w-md justify-self-center lg:justify-self-end">

                    <div className="rounded-3xl border border-gray-200 bg-white p-6 shadow-[0_15px_60px_rgba(0,0,0,0.07)] sm:p-8">

                        <div className="mb-7">
                            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D71920]">
                                {isLogin ? 'Welcome Back' : 'Get Started'}
                            </p>

                            <h2 className="mt-3 text-3xl font-bold tracking-tight text-black">
                                {isLogin ? 'Sign In' : 'Create Account'}
                            </h2>

                            <p className="mt-2 text-sm text-gray-500">
                                {isLogin
                                    ? 'Enter your details to access your workspace.'
                                    : 'Create your account and start tracking your trades.'}
                            </p>
                        </div>

                        <div className="mb-7 grid grid-cols-2 rounded-xl border border-gray-200 bg-gray-100 p-1">
                            <button
                                type="button"
                                onClick={() => switchMode('login')}
                                className={`rounded-lg py-3 text-sm font-semibold transition-all duration-300 ${
    isLogin
        ? 'bg-[#D71920] text-white shadow-md shadow-red-900/15'
        : 'text-gray-500 hover:text-black'
}`}
                            >
                                Login
                            </button>

                            <button
                                type="button"
                                onClick={() => switchMode('signup')}
                                className={`rounded-lg py-3 text-sm font-semibold transition-all duration-300 ${
    !isLogin
        ? 'bg-[#D71920] text-white shadow-md shadow-red-900/15'
        : 'text-gray-500 hover:text-black'
}`}
                            >
                                Sign Up
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">

                            {!isLogin && (
                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Full Name
                                    </label>

                                    <input
                                        type="text"
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        placeholder="Enter your full name"
                                        required
                                        autoComplete="name"
                                        className={inputClass}
                                    />
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-xs font-semibold text-gray-600">
                                    Email Address
                                </label>

                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Enter your email"
                                    required
                                    autoComplete="email"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-semibold text-gray-600">
                                    Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Enter your password"
                                        required
                                        autoComplete={
                                            isLogin ? 'current-password' : 'new-password'
                                        }
                                        className={`${inputClass} pr-12`}
                                    />

                                    <PasswordToggle
                                        visible={showPassword}
                                        onToggle={() => setShowPassword(!showPassword)}
                                        label="password"
                                    />
                                </div>
                            </div>

                            {!isLogin && (
                                <div>
                                    <label className="mb-2 block text-xs font-semibold text-gray-600">
                                        Confirm Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            value={confirmPassword}
                                            onChange={(e) =>
                                                setConfirmPassword(e.target.value)
                                            }
                                            placeholder="Confirm your password"
                                            required
                                            autoComplete="new-password"
                                            className={`${inputClass} pr-12`}
                                        />

                                        <PasswordToggle
                                            visible={showConfirmPassword}
                                            onToggle={() =>
                                                setShowConfirmPassword(!showConfirmPassword)
                                            }
                                            label="confirm password"
                                        />
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-600">
                                    {error}
                                </div>
                            )}

                            {success && (
                                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
                                    {success}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={loading}
                                className="mt-3 w-full rounded-xl bg-[#D71920] py-4 text-sm font-bold text-white shadow-md shadow-red-900/15 transition-all duration-300 hover:bg-[#B9151B] hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading
                                    ? 'Please wait...'
                                    : isLogin
                                        ? 'SIGN IN TO TRADETRACK →'
                                        : 'CREATE YOUR ACCOUNT →'}
                            </button>
                        </form>

                        <p className="mt-7 text-center text-sm text-gray-500">
                            {isLogin
                                ? "Don't have an account?"
                                : 'Already have an account?'}{' '}

                            <button
                                type="button"
                                onClick={() =>
                                    switchMode(isLogin ? 'signup' : 'login')
                                }
                                className="font-bold text-[#D71920] transition hover:text-red-800"
                            >
                                {isLogin ? 'Create Account' : 'Sign In'}
                            </button>
                        </p>
                    </div>

                    <p className="mt-6 text-center text-xs text-gray-400">
                        © {new Date().getFullYear()} TradeTrack. All rights reserved.
                    </p>
                </section>
            </div>
        </main>
    )
}

export default Auth
