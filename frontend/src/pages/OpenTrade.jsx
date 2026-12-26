
import { useEffect, useState } from 'react'
import api from '../services/api'

const categories = [
    { value: 'INTRADAY', label: 'Intraday' },
    { value: 'SHORT_TERM', label: 'Short Term' },
    { value: 'LONG_TERM', label: 'Long Term' },
    { value: 'OPTIONS', label: 'Options Trading' },
    { value: 'LONG_TERM_TRADING', label: 'Long Term Trading' },
]

const initialForm = {
    stockSymbol: '',
    stockName: '',
    tradingCategory: 'INTRADAY',
    direction: 'LONG',
    quantity: '',
    entryPrice: '',
}

const initialJournal = {
    entryReason: '',
    exitReason: '',
    strategy: '',
    lessonsLearned: '',
    mistakesMade: '',
}

const money = (value) =>
    Number(value || 0).toLocaleString('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })

const whiteCard = 'rounded-xl border border-black/10 bg-white shadow-sm'
const blackText = { color: '#000000' }

function OpenTrade() {
    const [accounts, setAccounts] = useState([])
    const [openTrades, setOpenTrades] = useState([])
    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [closing, setClosing] = useState(false)
    const [cancellingTradeId, setCancellingTradeId] = useState(null)
    const [savingJournal, setSavingJournal] = useState(false)

    const [activeTab, setActiveTab] = useState('OPEN')
    const [formData, setFormData] = useState(initialForm)
    const [exitPrices, setExitPrices] = useState({})

    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [closingSummary, setClosingSummary] = useState(null)
    const [journal, setJournal] = useState(initialJournal)
    const [journalSaved, setJournalSaved] = useState(false)

    const activeAccount = accounts.find((account) => account.active)

    const fetchData = async () => {
        try {
            const [accountResponse, tradeResponse] = await Promise.all([
                api.get('/api/trading-accounts'),
                api.get('/api/trades/open'),
            ])

            setAccounts(accountResponse.data)
            setOpenTrades(tradeResponse.data)

            if (!accountResponse.data.some((account) => account.active)) {
                setError('No active trading account found.')
            } else {
                setError('')
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load trading information.'
            )
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        fetchData()
    }, [])

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))

        setError('')
        setSuccess('')
    }

    const handleOpenTrade = async (e) => {
        e.preventDefault()

        if (!activeAccount) {
            setError('Please activate a trading account first.')
            return
        }

        if (
            !formData.stockSymbol.trim() ||
            !formData.stockName.trim() ||
            !formData.quantity ||
            !formData.entryPrice
        ) {
            setError('Please fill in all required fields.')
            return
        }

        if (
            !Number.isInteger(Number(formData.quantity)) ||
            Number(formData.quantity) <= 0 ||
            Number(formData.entryPrice) <= 0
        ) {
            setError('Enter a valid quantity and entry price.')
            return
        }

        const payload = {
            ...formData,
            stockSymbol: formData.stockSymbol.trim().toUpperCase(),
            stockName: formData.stockName.trim(),
            quantity: Number(formData.quantity),
            entryPrice: Number(formData.entryPrice),
        }

        try {
            setSubmitting(true)
            setError('')
            setSuccess('')

            await api.post(
                `/api/trades/accounts/${activeAccount.id}/open`,
                payload
            )

            setSuccess('Trade opened successfully!')
            setFormData(initialForm)

            await fetchData()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to open trade. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    const handleCloseTrade = async (trade) => {
        const exitPrice = Number(exitPrices[trade.id])

        if (!exitPrice || exitPrice <= 0) {
            setError('Enter a valid exit price.')
            return
        }

        const confirmed = window.confirm(
            `Are you sure you want to close ${trade.stockSymbol}?`
        )

        if (!confirmed) return

        try {
            setClosing(true)
            setError('')
            setSuccess('')

            const response = await api.post(
                `/api/trades/${trade.id}/close`,
                { exitPrice }
            )

            setClosingSummary(response.data)
            setJournal(initialJournal)
            setJournalSaved(false)

            setOpenTrades((prev) =>
                prev.filter((item) => item.id !== trade.id)
            )

            await fetchData()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to close trade. Please try again.'
            )
        } finally {
            setClosing(false)
        }
    }

    const handleCancelTrade = async (trade) => {
        const confirmed = window.confirm(
            `Are you sure you want to cancel ${trade.stockSymbol}?\n\nThis action cannot be undone. Your trading capital will remain unchanged.`
        )

        if (!confirmed) return

        try {
            setCancellingTradeId(trade.id)
            setError('')
            setSuccess('')

            await api.put(`/api/trades/${trade.id}/cancel`)

            setSuccess(`${trade.stockSymbol} cancelled successfully!`)

            setOpenTrades((prev) =>
                prev.filter((item) => item.id !== trade.id)
            )

            await fetchData()
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to cancel trade. Please try again.'
            )
        } finally {
            setCancellingTradeId(null)
        }
    }

    const handleJournalChange = (e) => {
        const { name, value } = e.target

        setJournal((prev) => ({
            ...prev,
            [name]: value,
        }))
    }

    const handleSaveJournal = async (e) => {
        e.preventDefault()

        if (!closingSummary?.trade?.id) return

        try {
            setSavingJournal(true)
            setError('')

            await api.put(
                `/api/trades/${closingSummary.trade.id}/journal`,
                journal
            )

            setJournalSaved(true)
            setSuccess('Trade journal saved successfully!')
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save trade journal.'
            )
        } finally {
            setSavingJournal(false)
        }
    }

    const closeJournalAndShowReceipt = () => {
        setClosingSummary((prev) => ({
            ...prev,
            showReceipt: true,
        }))
    }

    const trade = closingSummary?.trade

    const chargeItems = [
        ['Brokerage', trade?.brokerage],
        ['Transaction Charges', trade?.transactionCharges],
        ['STT', trade?.stt],
        ['Stamp Duty', trade?.stampDuty],
        ['SEBI Charges', trade?.sebiCharges],
        ['IPFT Charges', trade?.ipftCharges],
        ['GST', trade?.gst],
    ]

    const inputClass =
        'w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-sm text-black placeholder-zinc-400 outline-none transition focus:border-[#D71920] focus:ring-2 focus:ring-[#D71920]/10'

    // Labels for white cards
    const labelClass = 'mb-2 block text-sm font-semibold text-black'

    // Labels for dark cards and forms
    const darkLabelClass = 'mb-2 block text-sm font-semibold text-zinc-300'

    const tabs = [
        { value: 'OPEN', label: 'Open Trade' },
        { value: 'CLOSE', label: `Close Trade (${openTrades.length})` },
    ]

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center text-white">
                <div className="text-center">
                    <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-2 border-[#D71920] border-t-transparent" />
                    Loading trading terminal...
                </div>
            </div>
        )
    }

    return (
        <div className="mx-auto w-full max-w-7xl space-y-7">

            {/* PAGE HEADER */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                    <p className="text-xs font-bold tracking-[0.25em] text-[#E32636]">
                        TRADE MANAGEMENT
                    </p>

                    <h1 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                        Trading Terminal
                    </h1>

                    <p className="mt-2 text-sm text-zinc-400">
                        Manage your positions, record entries and track exits.
                    </p>
                </div>

                <div
                    className="w-fit rounded-xl border border-red-500 bg-[#D71920] px-5 py-3"
                    style={{ color: '#FFFFFF' }}
                >
                    <p
                        className="text-xs font-bold tracking-wider"
                        style={{ color: '#FFFFFF' }}
                    >
                        OPEN POSITIONS
                    </p>

                    <p
                        className="mt-1 text-2xl font-bold"
                        style={{ color: '#FFFFFF' }}
                    >
                        {openTrades.length}
                    </p>
                </div>
            </div>

            {/* ACTIVE ACCOUNT */}
            {activeAccount && (
                <div className={`${whiteCard} grid grid-cols-1 gap-5 p-5 sm:grid-cols-3 sm:items-center`}>
                    <div>
                        <p className="text-xs font-bold tracking-wider text-zinc-500">
                            ACTIVE TRADING ACCOUNT
                        </p>
                        <h2 className="mt-2 text-lg font-bold" style={blackText}>
                            {activeAccount.accountName}
                        </h2>
                        <p className="mt-1 text-sm" style={{ color: '#525252' }}>
                            {activeAccount.brokerName}
                        </p>
                    </div>

                    <div className="border-t border-black/10 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                        <p className="text-xs font-semibold text-zinc-500">
                            INTRADAY CAPITAL
                        </p>
                        <p className="mt-2 text-xl font-bold" style={blackText}>
                            {money(activeAccount.intradayCapital)}
                        </p>
                    </div>

                    <div className="border-t border-black/10 pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
                        <p className="text-xs font-semibold text-zinc-500">
                            SWING CAPITAL
                        </p>
                        <p className="mt-2 text-xl font-bold" style={blackText}>
                            {money(activeAccount.swingCapital)}
                        </p>
                    </div>
                </div>
            )}

            {/* ALERTS */}
            {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-medium text-red-300">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-sm font-medium text-green-300">
                    {success}
                </div>
            )}

            {/* TABS */}
            <div className="flex flex-col gap-2 rounded-xl border border-white/10 bg-[#151515] p-2 sm:flex-row">
                {tabs.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => {
                            setActiveTab(tab.value)
                            setError('')
                            setSuccess('')
                        }}
                        className={`flex-1 rounded-lg px-5 py-3 text-sm font-bold transition ${
                            activeTab === tab.value
                                ? 'bg-[#D71920] text-white shadow-lg'
                                : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                        }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* OPEN TRADE FORM */}
            {activeTab === 'OPEN' && (
                <form
                    onSubmit={handleOpenTrade}
                    style={{ color: '#FFFFFF', backgroundColor: '#151515' }}
                    className="space-y-5 rounded-xl border border-white/10 p-5 shadow-sm sm:p-6"
                >
                    <div>
                        <p className="text-xs font-bold tracking-wider text-[#D71920]">
                            NEW POSITION
                        </p>
                        <h2
                            className="mt-2 text-2xl font-bold"
                            style={{ color: '#FFFFFF' }}
                        >
                            Open a Trade
                        </h2>
                        <p className="mt-1 text-sm text-zinc-400">
                            Enter the details of your new position.
                        </p>
                    </div>

                    <div className="border-t border-white/10" />

                    {/* STOCK DETAILS */}
                    <section className="space-y-4">
                        <h3 className="font-bold text-white">
                            Stock Details
                        </h3>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className={darkLabelClass}>Stock Symbol</label>
                                <input
                                    name="stockSymbol"
                                    value={formData.stockSymbol}
                                    onChange={handleChange}
                                    placeholder="e.g. RELIANCE"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={darkLabelClass}>Stock Name</label>
                                <input
                                    name="stockName"
                                    value={formData.stockName}
                                    onChange={handleChange}
                                    placeholder="e.g. Reliance Industries"
                                    className={inputClass}
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    <div className="border-t border-white/10" />

                    {/* CATEGORY */}
                    <section className="space-y-4">
                        <div>
                            <h3 className="font-bold text-white">
                                Trading Category
                            </h3>
                            <p className="mt-1 text-xs text-zinc-400">
                                Select the type of trade.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {categories.map((category) => (
                                <button
                                    key={category.value}
                                    type="button"
                                    onClick={() =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            tradingCategory: category.value,
                                        }))
                                    }
                                    className={`rounded-lg border px-4 py-4 text-left text-sm font-bold transition ${
                                        formData.tradingCategory === category.value
                                            ? 'border-[#D71920] bg-[#D71920]/5 text-[#D71920]'
                                            : 'border-black/10 bg-white text-black hover:border-[#D71920]/50'
                                    }`}
                                >
                                    {category.label}
                                </button>
                            ))}
                        </div>
                    </section>

                    <div className="border-t border-white/10" />

                    {/* DIRECTION */}
                    <section className="space-y-4">
                        <h3 className="font-bold text-white">
                            Trade Direction
                        </h3>

                        <div className="grid grid-cols-2 gap-3">
                            {['LONG', 'SHORT'].map((direction) => (
                                <button
                                    key={direction}
                                    type="button"
                                    onClick={() =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            direction,
                                        }))
                                    }
                                    className={`rounded-lg border py-3 text-sm font-bold transition ${
                                        formData.direction === direction
                                            ? direction === 'LONG'
                                                ? 'border-black bg-black text-white'
                                                : 'border-[#D71920] bg-[#D71920] text-white'
                                            : 'border-black/10 bg-white text-black hover:border-[#D71920]'
                                    }`}
                                >
                                    {direction === 'LONG' ? 'Long / Buy' : 'Short / Sell'}
                                </button>
                            ))}
                        </div>
                    </section>

                    <div className="border-t border-white/10" />

                    {/* ENTRY DETAILS */}
                    <section className="space-y-4">
                        <h3 className="font-bold text-white">
                            Entry Details
                        </h3>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <label className={darkLabelClass}>Quantity</label>
                                <input
                                    type="number"
                                    name="quantity"
                                    value={formData.quantity}
                                    onChange={handleChange}
                                    placeholder="Enter quantity"
                                    min="1"
                                    step="1"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className={darkLabelClass}>Entry Price (₹)</label>
                                <input
                                    type="number"
                                    name="entryPrice"
                                    value={formData.entryPrice}
                                    onChange={handleChange}
                                    placeholder="0.00"
                                    min="0.01"
                                    step="0.01"
                                    className={inputClass}
                                    required
                                />
                            </div>
                        </div>
                    </section>

                    <button
                        type="submit"
                        disabled={submitting || !activeAccount}
                        className="w-full rounded-lg bg-[#D71920] px-6 py-4 font-bold text-white shadow-lg shadow-red-900/20 transition hover:bg-[#B51219] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {submitting ? 'Opening Trade...' : 'Open Position'}
                    </button>
                </form>
            )}

            {/* CLOSE TRADE POSITIONS */}
            {activeTab === 'CLOSE' && (
                <section className="space-y-5">
                    <div>
                        <p className="text-xs font-bold tracking-wider text-[#E32636]">
                            POSITION MANAGEMENT
                        </p>
                        <h2 className="mt-2 text-2xl font-bold text-white">
                            Open Positions
                        </h2>
                        <p className="mt-1 text-sm text-zinc-400">
                            Enter the exit price to close a position.
                        </p>
                    </div>

                    {openTrades.length === 0 ? (
                        <div className={`${whiteCard} flex flex-col items-center px-5 py-14 text-center`}>
                            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-[#D71920]/10 text-2xl font-bold text-[#D71920]">
                                ↗
                            </div>
                            <h3 className="font-bold" style={blackText}>
                                No open positions
                            </h3>
                            <p className="mt-2 max-w-sm text-sm text-zinc-600">
                                You don't have any active positions. Open a new trade to see it here.
                            </p>
                            <button
                                type="button"
                                onClick={() => setActiveTab('OPEN')}
                                className="mt-5 rounded-lg bg-[#D71920] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#B51219]"
                            >
                                Open a Trade
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                            {openTrades.map((item) => (
                                <div
                                    key={item.id}
                                    className="space-y-5 rounded-xl border border-white/10 bg-[#151515] p-5 text-white shadow-sm sm:p-6"
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <h3 className="text-2xl font-bold text-white">
                                                {item.stockSymbol}
                                            </h3>
                                            <p className="mt-1 text-sm text-zinc-400">
                                                {item.stockName}
                                            </p>
                                        </div>

                                        <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-black">
                                            OPEN
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-lg bg-[#242424] p-3">
                                            <p className="text-xs font-semibold text-zinc-400">
                                                CATEGORY
                                            </p>
                                            <p className="mt-2 text-sm font-bold text-white">
                                                {categories.find(
                                                    (c) => c.value === item.tradingCategory
                                                )?.label || item.tradingCategory}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-[#242424] p-3">
                                            <p className="text-xs font-semibold text-zinc-400">
                                                DIRECTION
                                            </p>
                                            <p
                                                className="mt-2 text-sm font-bold"
                                                style={{
                                                    color: item.direction === 'LONG'
                                                        ? '#FFFFFF'
                                                        : '#FF4B55',
                                                }}
                                            >
                                                {item.direction}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-[#242424] p-3">
                                            <p className="text-xs font-semibold text-zinc-400">
                                                QUANTITY
                                            </p>
                                            <p className="mt-2 font-bold text-white">
                                                {item.quantity}
                                            </p>
                                        </div>

                                        <div className="rounded-lg bg-[#242424] p-3">
                                            <p className="text-xs font-semibold text-zinc-400">
                                                ENTRY PRICE
                                            </p>
                                            <p className="mt-2 font-bold text-white">
                                                {money(item.entryPrice)}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="border-t border-white/10 pt-4">
                                        <label className={darkLabelClass}>
                                            Exit Price (₹)
                                        </label>
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            placeholder="Enter exit price"
                                            value={exitPrices[item.id] || ''}
                                            onChange={(e) =>
                                                setExitPrices((prev) => ({
                                                    ...prev,
                                                    [item.id]: e.target.value,
                                                }))
                                            }
                                            className={inputClass}
                                        />

                                        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            <button
                                                type="button"
                                                onClick={() => handleCloseTrade(item)}
                                                disabled={closing || cancellingTradeId !== null}
                                                className="w-full rounded-lg bg-black py-3 font-bold text-white transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {closing ? 'Closing Position...' : 'Close Position'}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleCancelTrade(item)}
                                                disabled={closing || cancellingTradeId !== null}
                                                className="w-full rounded-lg border border-[#D71920] bg-white py-3 font-bold text-[#D71920] transition hover:bg-[#D71920] hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {cancellingTradeId === item.id
                                                    ? 'Cancelling...'
                                                    : 'Cancel Trade'}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}

            {/* POST-CLOSE JOURNAL */}
            {closingSummary && !closingSummary.showReceipt && (
                <section className={`${whiteCard} space-y-6 p-5 sm:p-8`}>
                    <div>
                        <p className="text-xs font-bold tracking-wider text-[#D71920]">
                            TRADE COMPLETED
                        </p>
                        <h2 className="mt-2 text-2xl font-bold" style={blackText}>
                            Reflect on this trade
                        </h2>
                        <p className="mt-2 text-sm text-zinc-600">
                            Take a moment to record what happened. Your journal helps you
                            review your decisions and improve your trading discipline.
                        </p>
                    </div>

                    <div className="rounded-lg bg-zinc-100 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="text-xs font-bold text-zinc-500">
                                    CLOSED POSITION
                                </p>
                                <h3 className="mt-1 font-bold" style={blackText}>
                                    {trade?.stockSymbol}
                                </h3>
                            </div>

                            <p
                                className="text-xl font-bold"
                                style={{
                                    color: Number(trade?.netPnl) < 0
                                        ? '#D71920'
                                        : '#000000',
                                }}
                            >
                                {money(trade?.netPnl)}
                            </p>
                        </div>
                    </div>

                    <form onSubmit={handleSaveJournal} className="space-y-4">
                        <div>
                            <label className={labelClass}>
                                Why did you enter this trade?
                            </label>
                            <textarea
                                name="entryReason"
                                value={journal.entryReason}
                                onChange={handleJournalChange}
                                rows="3"
                                placeholder="What was your entry setup or reasoning?"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>
                                Why did you exit this trade?
                            </label>
                            <textarea
                                name="exitReason"
                                value={journal.exitReason}
                                onChange={handleJournalChange}
                                rows="3"
                                placeholder="Target reached, stop loss hit, changed view..."
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Strategy used</label>
                            <textarea
                                name="strategy"
                                value={journal.strategy}
                                onChange={handleJournalChange}
                                rows="2"
                                placeholder="Describe your trading strategy."
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Lessons learned</label>
                            <textarea
                                name="lessonsLearned"
                                value={journal.lessonsLearned}
                                onChange={handleJournalChange}
                                rows="3"
                                placeholder="What did you learn from this trade?"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Mistakes made</label>
                            <textarea
                                name="mistakesMade"
                                value={journal.mistakesMade}
                                onChange={handleJournalChange}
                                rows="3"
                                placeholder="What could you have done better?"
                                className={inputClass}
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={savingJournal || journalSaved}
                            className="w-full rounded-lg bg-[#D71920] py-4 font-bold text-white transition hover:bg-[#B51219] disabled:opacity-50"
                        >
                            {journalSaved
                                ? 'Journal Saved'
                                : savingJournal
                                    ? 'Saving Journal...'
                                    : 'Save Trade Journal'}
                        </button>
                    </form>

                    <button
                        type="button"
                        onClick={closeJournalAndShowReceipt}
                        className="w-full rounded-lg border border-black/15 py-3 text-sm font-bold text-black transition hover:bg-zinc-100"
                    >
                        Skip Journal & View Closing Receipt
                    </button>
                </section>
            )}

            {/* CLOSING RECEIPT */}
            {closingSummary?.showReceipt && trade && (
                <section className={`${whiteCard} space-y-6 p-5 sm:p-8`}>
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-xs font-bold tracking-wider text-[#D71920]">
                                TRADE SETTLEMENT
                            </p>
                            <h2 className="mt-2 text-2xl font-bold" style={blackText}>
                                Closing Receipt
                            </h2>
                            <p className="mt-1 text-sm text-zinc-600">
                                {trade.stockSymbol} · {trade.direction} · {trade.quantity} units
                            </p>
                        </div>

                        <span className="w-fit rounded-full bg-black px-3 py-2 text-xs font-bold text-white">
                            TRADE CLOSED
                        </span>
                    </div>

                    {/* NET P&L */}
                    <div className="rounded-xl bg-black p-5 sm:p-6">
                        <p className="text-xs font-bold tracking-wider text-zinc-400">
                            NET PROFIT / LOSS
                        </p>

                        <p
                            className="mt-2 text-3xl font-bold sm:text-4xl"
                            style={{
                                color: Number(trade.netPnl) < 0
                                    ? '#FF4B55'
                                    : '#FFFFFF',
                            }}
                        >
                            {money(trade.netPnl)}
                        </p>

                        <p className="mt-2 text-xs text-zinc-400">
                            After estimated taxes and charges
                        </p>
                    </div>

                    {/* P&L SUMMARY */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                        <div className="rounded-lg bg-zinc-100 p-4">
                            <p className="text-xs font-bold text-zinc-500">
                                GROSS P&L
                            </p>
                            <p
                                className="mt-2 text-lg font-bold"
                                style={{
                                    color: Number(trade.grossPnl) < 0
                                        ? '#D71920'
                                        : '#000000',
                                }}
                            >
                                {money(trade.grossPnl)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-zinc-100 p-4">
                            <p className="text-xs font-bold text-zinc-500">
                                TOTAL CHARGES
                            </p>
                            <p className="mt-2 text-lg font-bold" style={blackText}>
                                {money(trade.totalCharges)}
                            </p>
                        </div>

                        <div className="rounded-lg bg-zinc-100 p-4">
                            <p className="text-xs font-bold text-zinc-500">
                                NET P&L
                            </p>
                            <p
                                className="mt-2 text-lg font-bold"
                                style={{
                                    color: Number(trade.netPnl) < 0
                                        ? '#D71920'
                                        : '#000000',
                                }}
                            >
                                {money(trade.netPnl)}
                            </p>
                        </div>
                    </div>

                    {/* CHARGES */}
                    <div className="rounded-xl border border-black/10 p-4 sm:p-5">
                        <h3 className="font-bold" style={blackText}>
                            Charges Breakdown
                        </h3>

                        <div className="mt-4 space-y-3">
                            {chargeItems.map(([label, value]) => (
                                <div
                                    key={label}
                                    className="flex items-center justify-between gap-3 text-sm"
                                >
                                    <span className="text-zinc-600">{label}</span>
                                    <span className="font-semibold" style={blackText}>
                                        {money(value)}
                                    </span>
                                </div>
                            ))}

                            <div className="border-t border-black/10 pt-3">
                                <div className="flex items-center justify-between gap-3">
                                    <span className="font-bold" style={blackText}>
                                        Total Charges
                                    </span>
                                    <span className="font-bold text-[#D71920]">
                                        {money(trade.totalCharges)}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* CAPITAL UPDATE */}
                    <div className="rounded-xl border border-[#D71920]/20 bg-[#D71920]/5 p-4 sm:p-5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-bold" style={blackText}>
                                Updated Trading Balance
                            </h3>
                            <span className="rounded-md bg-[#D71920] px-3 py-1 text-xs font-bold text-white">
                                {closingSummary.capitalType}
                            </span>
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <div>
                                <p className="text-xs font-bold text-zinc-500">
                                    PREVIOUS BALANCE
                                </p>
                                <p className="mt-2 text-lg font-bold" style={blackText}>
                                    {money(closingSummary.previousCapital)}
                                </p>
                            </div>

                            <div>
                                <p className="text-xs font-bold text-zinc-500">
                                    UPDATED BALANCE
                                </p>
                                <p className="mt-2 text-xl font-bold" style={blackText}>
                                    {money(closingSummary.updatedCapital)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-4 border-t border-black/10 pt-3">
                            <div className="flex items-center justify-between gap-3 text-sm">
                                <span className="font-medium text-zinc-600">
                                    Balance adjustment
                                </span>
                                <span
                                    className="font-bold"
                                    style={{
                                        color: Number(trade.netPnl) < 0
                                            ? '#D71920'
                                            : '#000000',
                                    }}
                                >
                                    {Number(trade.netPnl) >= 0 ? '+' : ''}
                                    {money(trade.netPnl)}
                                </span>
                            </div>
                        </div>
                    </div>

                    {journalSaved && (
                        <p className="text-sm font-semibold text-green-700">
                            ✓ Your trade journal has been saved.
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={() => {
                            setClosingSummary(null)
                            setJournal(initialJournal)
                            setJournalSaved(false)
                            setSuccess('Trade closing completed successfully.')
                            setActiveTab('CLOSE')
                            fetchData()
                        }}
                        className="w-full rounded-lg bg-[#D71920] py-4 font-bold text-white transition hover:bg-[#B51219]"
                    >
                        Done · Back to Trading Terminal
                    </button>
                </section>
            )}
        </div>
    )
}

export default OpenTrade
