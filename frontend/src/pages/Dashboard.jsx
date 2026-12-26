
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'

const chartData = [
    { date: 'Nov 1', pnl: 500 },
    { date: 'Nov 2', pnl: 850 },
    { date: 'Nov 3', pnl: 700 },
    { date: 'Nov 4', pnl: 1200 },
    { date: 'Nov 5', pnl: 1050 },
    { date: 'Nov 6', pnl: 1600 },
    { date: 'Nov 7', pnl: 2100 },
]

const recentTrades = [
    { symbol: 'ONGC', name: 'ONGC Limited', type: 'LONG', quantity: 10, pnl: 23.17, status: 'PROFIT' },
    { symbol: 'RELIANCE', name: 'Reliance Industries', type: 'LONG', quantity: 5, pnl: -45.50, status: 'LOSS' },
    { symbol: 'TCS', name: 'Tata Consultancy Services', type: 'SHORT', quantity: 2, pnl: 120.25, status: 'PROFIT' },
]

function Dashboard() {
    const [performance, setPerformance] = useState(null)
    const [openTradesCount, setOpenTradesCount] = useState(0)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        let isActive = true

        const fetchDashboardData = async () => {
            try {
                setLoading(true)
                setError('')

                const results = await Promise.allSettled([
                    api.get('/api/trades/performance'),
                    api.get('/api/trades/open'),
                ])

                if (!isActive) return

                if (results[0].status === 'fulfilled') {
                    setPerformance(results[0].value.data)
                } else {
                    console.error('Performance API Failed:', results[0].reason)
                    setError('Unable to load performance data.')
                }

                if (results[1].status === 'fulfilled') {
                    const openTrades = results[1].value.data
                    setOpenTradesCount(Array.isArray(openTrades) ? openTrades.length : 0)
                }
            } catch (err) {
                if (isActive) {
                    setError('Something went wrong while loading dashboard data.')
                }
            } finally {
                if (isActive) setLoading(false)
            }
        }

        fetchDashboardData()

        return () => {
            isActive = false
        }
    }, [])

    const formatINR = (value) =>
        `₹${Number(value || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`

    const netPnl = Number(performance?.netPnl || 0)
    const totalTrades = performance?.totalTrades ?? 0
    const winRate = Number(performance?.winRate ?? 0)

    const stats = [
        { title: 'Net P&L', value: loading ? '...' : formatINR(netPnl), subtitle: 'After estimated charges' },
        { title: 'Total Trades', value: loading ? '...' : totalTrades, subtitle: 'Completed trades' },
        { title: 'Win Rate', value: loading ? '...' : `${winRate.toFixed(2)}%`, subtitle: 'Winning trades percentage' },
        { title: 'Open Positions', value: loading ? '...' : openTradesCount, subtitle: 'Currently active trades' },
    ]

    const maxPnl = Math.max(...chartData.map((item) => item.pnl))

    const chartPoints = chartData.map((item, index) => {
        const x = 45 + index * 105
        const y = 175 - (item.pnl / maxPnl) * 135
        return `${x},${y}`
    }).join(' ')

    return (
        <div className="space-y-8">

            {/* Dashboard Heading */}
            <section className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
                <div>
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-[#D71920]">
                        TRADETRACK / OVERVIEW
                    </p>

                    <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
                        Trading <span className="text-[#D71920]">Overview.</span>
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-400">
                        Your trading performance, capital activity and market decisions — all in one place.
                    </p>
                </div>

                <Link
                    to="/open-trade"
                    className="inline-flex w-fit items-center justify-center gap-3 rounded-lg bg-[#D71920] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#B9141A]"
                >
                    Open New Trade <span className="text-lg">↗</span>
                </Link>
            </section>

            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">
                    {error}
                </div>
            )}

            {/* Statistics Cards */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">
                        Performance Summary
                    </h2>
                    <span className="text-xs text-zinc-500">Account overview</span>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat, index) => (
                        <div
                            key={stat.title}
                            className={`relative overflow-hidden rounded-xl border p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6 ${
                                index === 0
                                    ? 'border-[#D71920] bg-[#D71920]'
                                    : 'border-zinc-200 bg-white'
                            }`}
                            style={{ color: index === 0 ? '#FFFFFF' : '#000000' }}
                        >
                            {index === 0 && (
                                <div className="absolute -right-5 -top-8 text-8xl font-black text-white/[0.08]">
                                    ₹
                                </div>
                            )}

                            <p
                                className="text-xs font-bold uppercase tracking-[0.18em]"
                                style={{ color: index === 0 ? '#FFFFFF' : '#000000' }}
                            >
                                {stat.title}
                            </p>

                            <p
                                className="mt-6 text-2xl font-black tracking-tight sm:text-3xl"
                                style={{ color: index === 0 ? '#FFFFFF' : '#000000' }}
                            >
                                {stat.value}
                            </p>

                            <div
                                className="mt-4 border-t pt-3 text-xs font-semibold"
                                style={{
                                    borderColor: index === 0 ? 'rgba(255,255,255,0.3)' : '#D4D4D8',
                                    color: index === 0 ? '#FFFFFF' : '#000000',
                                }}
                            >
                                {stat.subtitle}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* P&L Chart */}
            <section
                className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm"
                style={{ color: '#000000' }}
            >
                <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 p-5 sm:flex-row sm:items-center sm:p-7">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D71920]">
                            PERFORMANCE
                        </p>
                        <h2 className="mt-2 text-xl font-black text-black sm:text-2xl">
                            P&L Movement
                        </h2>
                        <p className="mt-1 text-xs font-semibold text-black">
                            Illustrative chart data — not connected to daily performance yet.
                        </p>
                    </div>

                    <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-[#D71920]" />
                        <span className="text-xs font-bold text-black">Sample P&L</span>
                    </div>
                </div>

                <div className="p-4 sm:p-7">
                    <div className="w-full overflow-hidden">
                        <svg
                            viewBox="0 0 720 220"
                            className="h-auto w-full"
                            role="img"
                            aria-label="Illustrative profit and loss chart"
                        >
                            {[40, 85, 130, 175].map((y) => (
                                <line
                                    key={y}
                                    x1="35"
                                    y1={y}
                                    x2="690"
                                    y2={y}
                                    stroke="#E5E5E5"
                                    strokeWidth="1"
                                    strokeDasharray="4 5"
                                />
                            ))}

                            <polyline
                                points={chartPoints}
                                fill="none"
                                stroke="#D71920"
                                strokeWidth="3.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />

                            {chartData.map((item, index) => {
                                const x = 45 + index * 105
                                const y = 175 - (item.pnl / maxPnl) * 135

                                return (
                                    <g key={item.date}>
                                        <circle cx={x} cy={y} r="5" fill="#D71920" stroke="white" strokeWidth="2" />
                                        <text
                                            x={x}
                                            y="205"
                                            textAnchor="middle"
                                            fontSize="11"
                                            fill="#000000"
                                        >
                                            {item.date}
                                        </text>
                                    </g>
                                )
                            })}
                        </svg>
                    </div>
                </div>
            </section>

            {/* Recent Trades */}
            <section
                className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm"
                style={{ color: '#000000' }}
            >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 p-5 sm:p-7">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D71920]">
                            TRADE HISTORY
                        </p>
                        <h2 className="mt-2 text-xl font-black text-black sm:text-2xl">
                            Recent Trades
                        </h2>
                        <p className="mt-1 text-xs font-semibold text-black">
                            Preview of trading activity
                        </p>
                    </div>

                    <Link
                        to="/trades"
                        className="rounded-lg border border-black px-4 py-2.5 text-xs font-bold text-black transition hover:bg-black hover:text-white"
                    >
                        View All Trades →
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[650px] text-left text-black">
                        <thead className="bg-zinc-100 text-[10px] font-bold uppercase tracking-[0.15em] text-black">
                        <tr>
                            <th className="px-6 py-4">Stock</th>
                            <th className="px-6 py-4">Direction</th>
                            <th className="px-6 py-4">Quantity</th>
                            <th className="px-6 py-4">Net P&L</th>
                            <th className="px-6 py-4">Result</th>
                        </tr>
                        </thead>

                        <tbody className="divide-y divide-zinc-200 text-black">
                        {recentTrades.map((trade) => (
                            <tr key={trade.symbol} className="text-black transition hover:bg-zinc-50">
                                <td className="px-6 py-5">
                                    <p className="font-bold text-black">{trade.symbol}</p>
                                    <p className="mt-1 text-xs font-semibold text-black">{trade.name}</p>
                                </td>

                                <td className="px-6 py-5">
                                        <span className={`inline-block rounded-md px-3 py-1.5 text-[10px] font-bold ${
                                            trade.type === 'LONG'
                                                ? 'bg-black text-white'
                                                : 'bg-[#D71920] text-white'
                                        }`}>
                                            {trade.type}
                                        </span>
                                </td>

                                <td className="px-6 py-5 text-sm font-bold text-black">
                                    {trade.quantity}
                                </td>

                                <td className={`px-6 py-5 text-sm font-bold ${
                                    trade.pnl >= 0 ? 'text-black' : 'text-[#D71920]'
                                }`}>
                                    {trade.pnl >= 0 ? '+' : '-'}₹{Math.abs(trade.pnl).toFixed(2)}
                                </td>

                                <td className="px-6 py-5">
                                        <span className={`rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
                                            trade.status === 'PROFIT'
                                                ? 'bg-zinc-100 text-black'
                                                : 'bg-red-50 text-[#D71920]'
                                        }`}>
                                            {trade.status}
                                        </span>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <div className="rounded-b-xl border-t border-zinc-200 bg-zinc-50 px-5 py-4">
                    <p className="text-xs font-semibold text-black">
                        Showing {recentTrades.length} sample trades. Live trade history integration is pending.
                    </p>
                </div>
            </section>

            {/* Quick Actions */}
            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Link
                    to="/capital"
                    className="group flex items-center justify-between rounded-xl border border-white/15 bg-[#151515] p-5 transition hover:border-[#D71920] hover:shadow-lg sm:p-6"
                >
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#D71920]">
                            CAPITAL
                        </p>
                        <h3 className="mt-2 text-lg font-bold text-white">Manage Capital</h3>
                        <p className="mt-1 text-xs text-zinc-400">
                            Deposits, withdrawals and allocation
                        </p>
                    </div>
                    <span className="text-2xl text-white transition group-hover:translate-x-1 group-hover:text-[#D71920]">
                        →
                    </span>
                </Link>

                <Link
                    to="/trades"
                    className="group flex items-center justify-between rounded-xl border border-white/15 bg-[#151515] p-5 transition hover:border-[#D71920] hover:shadow-lg sm:p-6"
                >
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.15em] text-[#D71920]">
                            ACTIVITY
                        </p>
                        <h3 className="mt-2 text-lg font-bold text-white">Review Trades</h3>
                        <p className="mt-1 text-xs text-zinc-400">
                            Review your trading decisions and results
                        </p>
                    </div>
                    <span className="text-2xl text-white transition group-hover:translate-x-1 group-hover:text-[#D71920]">
                        →
                    </span>
                </Link>
            </section>

        </div>
    )
}

export default Dashboard
