
import { useEffect, useMemo, useState } from 'react'
import api from '../services/api'

function Trades() {
    const [trades, setTrades] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    // Filter states
    const [search, setSearch] = useState('')
    const [direction, setDirection] = useState('')
    const [status, setStatus] = useState('')
    const [startDate, setStartDate] = useState('')
    const [endDate, setEndDate] = useState('')

    // Fetch trades from backend
    useEffect(() => {
        let isActive = true

        const fetchTrades = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await api.get('/api/trades')

                if (isActive) {
                    setTrades(
                        Array.isArray(response.data) ? response.data : []
                    )
                }
            } catch (err) {
                console.error('Failed to fetch trades:', err)

                if (isActive) {
                    setError(
                        err.response?.status === 401
                            ? 'Session expired. Please log in again.'
                            : 'Unable to load trades. Please try again.'
                    )
                }
            } finally {
                if (isActive) {
                    setLoading(false)
                }
            }
        }

        fetchTrades()

        return () => {
            isActive = false
        }
    }, [])

    // Filter trades
    const filteredTrades = useMemo(() => {
        return trades.filter((trade) => {
            const symbol = (trade.stockSymbol || '').toLowerCase()
            const name = (trade.stockName || '').toLowerCase()
            const searchValue = search.toLowerCase()

            const matchesSearch =
                symbol.includes(searchValue) ||
                name.includes(searchValue)

            const matchesDirection =
                !direction || trade.direction === direction

            const matchesStatus =
                !status || trade.status === status

            const tradeDate = trade.entryAt
                ? trade.entryAt.slice(0, 10)
                : ''

            const matchesStartDate =
                !startDate || (tradeDate && tradeDate >= startDate)

            const matchesEndDate =
                !endDate || (tradeDate && tradeDate <= endDate)

            return (
                matchesSearch &&
                matchesDirection &&
                matchesStatus &&
                matchesStartDate &&
                matchesEndDate
            )
        })
    }, [trades, search, direction, status, startDate, endDate])

    // Reset filters
    const resetFilters = () => {
        setSearch('')
        setDirection('')
        setStatus('')
        setStartDate('')
        setEndDate('')
    }

    // Format currency
    const formatINR = (value) => {
        if (value === null || value === undefined) return '—'

        return `₹${Number(value).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`
    }

    // Calculate summary values from loaded trades
    const closedTrades = trades.filter(
        (trade) => trade.status === 'CLOSED'
    )

    const totalNetPnl = closedTrades.reduce(
        (total, trade) => total + Number(trade.netPnl || 0),
        0
    )

    const openPositions = trades.filter(
        (trade) => trade.status === 'OPEN'
    ).length

    const profitableTrades = closedTrades.filter(
        (trade) => Number(trade.netPnl || 0) > 0
    ).length

    const summaryCards = [
        {
            title: 'Total Trades',
            value: loading ? '...' : trades.length,
            description: 'All recorded trades',
        },
        {
            title: 'Open Positions',
            value: loading ? '...' : openPositions,
            description: 'Currently active trades',
        },
        {
            title: 'Net P&L',
            value: loading ? '...' : formatINR(totalNetPnl),
            description: 'Closed trades after charges',
            isPnl: true,
        },
        {
            title: 'Winning Trades',
            value: loading ? '...' : profitableTrades,
            description: 'Profitable closed trades',
        },
    ]

    return (
        <div className="min-w-0 space-y-8">

            {/* Page Heading */}
            <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="mb-3 text-xs font-bold uppercase tracking-[0.3em] text-[#D71920]">
                        TRADETRACK / ACTIVITY
                    </p>

                    <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
                        All <span className="text-[#D71920]">Trades.</span>
                    </h1>

                    <p className="mt-3 text-sm leading-6 text-zinc-400">
                        Review your trading history, performance and decisions.
                    </p>
                </div>

                <div className="rounded-lg border border-white/15 bg-[#151515] px-5 py-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-zinc-400">
                        Recorded Trades
                    </p>
                    <p className="mt-1 text-2xl font-black text-white">
                        {loading ? '...' : trades.length}
                    </p>
                </div>
            </section>

            {/* Error Message */}
            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm font-medium text-red-300">
                    {error}
                </div>
            )}

            {/* Summary Cards */}
            <section>
                <div className="mb-4">
                    <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-400">
                        Trading Summary
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {summaryCards.map((card, index) => (
                        <div
                            key={card.title}
                            className={`rounded-xl border p-5 transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:p-6 ${
                                index === 2
                                    ? 'border-[#D71920] bg-[#D71920]'
                                    : 'border-zinc-200 bg-white'
                            }`}
                        >
                            <p
                                className="text-xs font-bold uppercase tracking-[0.15em]"
                                style={{
                                    color: index === 2 ? '#FFFFFF' : '#000000',
                                }}
                            >
                                {card.title}
                            </p>

                            <p
                                className="mt-5 break-words text-2xl font-black tracking-tight sm:text-3xl"
                                style={{
                                    color: index === 2
                                        ? '#FFFFFF'
                                        : card.isPnl && totalNetPnl < 0
                                            ? '#D71920'
                                            : '#000000',
                                }}
                            >
                                {card.value}
                            </p>

                            <div
                                className="mt-4 border-t pt-3 text-xs font-semibold"
                                style={{
                                    borderColor: index === 2
                                        ? 'rgba(255,255,255,0.3)'
                                        : '#D4D4D8',
                                    color: index === 2 ? '#FFFFFF' : '#000000',
                                }}
                            >
                                {card.description}
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            {/* Search and Filters */}
            <section
                className="rounded-xl border border-zinc-200 bg-white p-5 shadow-sm sm:p-7"
                style={{ color: '#000000' }}
            >
                <div className="mb-6">
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D71920]">
                        FILTER TRADES
                    </p>

                    <h2 className="mt-2 text-xl font-black text-black">
                        Find a Trade
                    </h2>

                    <p className="mt-1 text-xs font-semibold text-black">
                        Search and filter your recorded trading activity.
                    </p>
                </div>

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">

                    {/* Search */}
                    <div>
                        <label className="mb-2 block text-xs font-bold text-black">
                            Search Stock
                        </label>

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search symbol or company..."
                            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm font-semibold text-black placeholder:text-zinc-500 outline-none transition focus:border-[#D71920] focus:ring-2 focus:ring-red-100"
                        />
                    </div>

                    {/* Direction */}
                    <div>
                        <label className="mb-2 block text-xs font-bold text-black">
                            Direction
                        </label>

                        <select
                            value={direction}
                            onChange={(e) => setDirection(e.target.value)}
                            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm font-semibold text-black outline-none transition focus:border-[#D71920]"
                        >
                            <option value="">All Directions</option>
                            <option value="LONG">LONG</option>
                            <option value="SHORT">SHORT</option>
                        </select>
                    </div>

                    {/* Status */}
                    <div>
                        <label className="mb-2 block text-xs font-bold text-black">
                            Trade Status
                        </label>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm font-semibold text-black outline-none transition focus:border-[#D71920]"
                        >
                            <option value="">All Status</option>
                            <option value="OPEN">OPEN</option>
                            <option value="CLOSED">CLOSED</option>
                        </select>
                    </div>

                    {/* Start Date */}
                    <div>
                        <label className="mb-2 block text-xs font-bold text-black">
                            Start Date
                        </label>

                        <input
                            type="date"
                            value={startDate}
                            max={endDate || undefined}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm font-semibold text-black outline-none focus:border-[#D71920]"
                        />
                    </div>

                    {/* End Date */}
                    <div>
                        <label className="mb-2 block text-xs font-bold text-black">
                            End Date
                        </label>

                        <input
                            type="date"
                            value={endDate}
                            min={startDate || undefined}
                            onChange={(e) => setEndDate(e.target.value)}
                            className="w-full rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm font-semibold text-black outline-none focus:border-[#D71920]"
                        />
                    </div>

                    {/* Reset Filters */}
                    <div className="flex items-end">
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="w-full rounded-lg border border-black px-4 py-3 text-sm font-bold text-black transition hover:bg-black hover:text-white"
                        >
                            Reset Filters
                        </button>
                    </div>
                </div>
            </section>

            {/* Trade History */}
            <section className="min-w-0 overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm">

                {/* Table Header */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-200 p-5 sm:p-7">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D71920]">
                            TRADE RECORDS
                        </p>

                        <h2 className="mt-2 text-xl font-black text-black sm:text-2xl">
                            Trade History
                        </h2>

                        <p className="mt-1 text-xs font-semibold text-black">
                            Your recorded trading activity
                        </p>
                    </div>

                    <div className="rounded-lg bg-zinc-100 px-4 py-2">
                        <p className="text-xs font-bold text-black">
                            {filteredTrades.length} Results
                        </p>
                    </div>
                </div>

                {/* Loading */}
                {loading && (
                    <div className="px-5 py-16 text-center">
                        <p className="text-sm font-bold text-black">
                            Loading trades...
                        </p>
                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && filteredTrades.length === 0 && (
                    <div className="px-5 py-16 text-center">
                        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-100">
                            <span className="text-2xl text-black">↗</span>
                        </div>

                        <h3 className="text-lg font-black text-black">
                            No Trades Found
                        </h3>

                        <p className="mt-2 text-sm font-medium text-zinc-700">
                            No trades match your current search or filters.
                        </p>

                        <button
                            onClick={resetFilters}
                            className="mt-5 rounded-lg bg-[#D71920] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#B9141A]"
                        >
                            Clear Filters
                        </button>
                    </div>
                )}

                {/* Trade Table */}
                {!loading && !error && filteredTrades.length > 0 && (
                    <div className="w-full overflow-x-auto">
                        <table className="w-full min-w-[1050px] text-left text-sm text-black">

                            <thead className="bg-zinc-100 text-[10px] font-bold uppercase tracking-[0.15em] text-black">
                            <tr>
                                <th className="px-5 py-4">Stock</th>
                                <th className="px-5 py-4">Direction</th>
                                <th className="px-5 py-4">Quantity</th>
                                <th className="px-5 py-4">Entry Price</th>
                                <th className="px-5 py-4">Exit Price</th>
                                <th className="px-5 py-4">Gross P&L</th>
                                <th className="px-5 py-4">Charges</th>
                                <th className="px-5 py-4">Net P&L</th>
                                <th className="px-5 py-4">Status</th>
                            </tr>
                            </thead>

                            <tbody className="divide-y divide-zinc-200">
                            {filteredTrades.map((trade) => (
                                <tr
                                    key={trade.id}
                                    className="text-black transition-colors hover:bg-zinc-50"
                                >
                                    {/* Stock */}
                                    <td className="px-5 py-5">
                                        <p className="font-black text-black">
                                            {trade.stockSymbol}
                                        </p>

                                        <p className="mt-1 text-xs font-semibold text-black">
                                            {trade.stockName || '—'}
                                        </p>
                                    </td>

                                    {/* Direction */}
                                    <td className="px-5 py-5">
                                            <span
                                                className={`inline-block rounded-md px-3 py-1.5 text-[10px] font-bold ${
                                                    trade.direction === 'LONG'
                                                        ? 'bg-black text-white'
                                                        : 'bg-[#D71920] text-white'
                                                }`}
                                            >
                                                {trade.direction}
                                            </span>
                                    </td>

                                    {/* Quantity */}
                                    <td className="px-5 py-5 font-bold text-black">
                                        {trade.quantity}
                                    </td>

                                    {/* Entry Price */}
                                    <td className="px-5 py-5 font-semibold text-black">
                                        {formatINR(trade.entryPrice)}
                                    </td>

                                    {/* Exit Price */}
                                    <td className="px-5 py-5 font-semibold text-black">
                                        {formatINR(trade.exitPrice)}
                                    </td>

                                    {/* Gross P&L */}
                                    <td
                                        className="px-5 py-5 font-bold"
                                        style={{
                                            color: trade.grossPnl == null
                                                ? '#000000'
                                                : Number(trade.grossPnl) >= 0
                                                    ? '#000000'
                                                    : '#D71920',
                                        }}
                                    >
                                        {formatINR(trade.grossPnl)}
                                    </td>

                                    {/* Charges */}
                                    <td className="px-5 py-5 font-semibold text-black">
                                        {formatINR(trade.totalCharges)}
                                    </td>

                                    {/* Net P&L */}
                                    <td
                                        className="px-5 py-5 font-black"
                                        style={{
                                            color: trade.netPnl == null
                                                ? '#000000'
                                                : Number(trade.netPnl) >= 0
                                                    ? '#000000'
                                                    : '#D71920',
                                        }}
                                    >
                                        {formatINR(trade.netPnl)}
                                    </td>

                                    {/* Status */}
                                    <td className="px-5 py-5">
                                            <span
                                                className={`inline-block rounded-md px-3 py-1.5 text-[10px] font-bold ${
                                                    trade.status === 'OPEN'
                                                        ? 'bg-red-50 text-[#D71920]'
                                                        : 'bg-zinc-100 text-black'
                                                }`}
                                            >
                                                {trade.status}
                                            </span>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Table Footer */}
                <div className="border-t border-zinc-200 bg-zinc-50 px-5 py-4">
                    <p className="text-xs font-semibold text-black">
                        Showing {filteredTrades.length} of {trades.length} recorded trades.
                    </p>
                </div>
            </section>

        </div>
    )
}

export default Trades
