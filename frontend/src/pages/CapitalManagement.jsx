
import { useCallback, useEffect, useState } from 'react'
import api from '../services/api'
import bullBearHero from '../assets/tradetrack-bull-bear-hero.png'

function CapitalManagement() {
    const [accounts, setAccounts] = useState([])
    const [selectedAccountId, setSelectedAccountId] = useState('')
    const [transactions, setTransactions] = useState([])

    const [loading, setLoading] = useState(true)
    const [submitting, setSubmitting] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    const [form, setForm] = useState({
        transactionType: 'DEPOSIT',
        tradingMode: 'INTRADAY',
        amount: '',
        transactionDate: new Date().toLocaleDateString('en-CA'),
        notes: '',
    })

    const formatINR = (value) =>
        `₹${Number(value || 0).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`

    const selectedAccount = accounts.find(
        (account) => String(account.id) === String(selectedAccountId)
    )

    const fetchAccounts = useCallback(async () => {
        const response = await api.get('/api/trading-accounts')
        const data = Array.isArray(response.data) ? response.data : []

        setAccounts(data)

        setSelectedAccountId((previous) => {
            if (
                data.some(
                    (account) => String(account.id) === String(previous)
                )
            ) {
                return previous
            }

            return data.length ? String(data[0].id) : ''
        })

        return data
    }, [])

    const fetchTransactions = useCallback(async (accountId) => {
        if (!accountId) {
            setTransactions([])
            return
        }

        const response = await api.get(
            `/api/trading-accounts/${accountId}/capital-transactions`
        )

        setTransactions(
            Array.isArray(response.data) ? response.data : []
        )
    }, [])

    const refreshData = useCallback(async () => {
        setError('')
        setLoading(true)

        try {
            const data = await fetchAccounts()

            const accountId =
                selectedAccountId &&
                data.some(
                    (account) =>
                        String(account.id) === String(selectedAccountId)
                )
                    ? selectedAccountId
                    : data.length
                        ? String(data[0].id)
                        : ''

            if (accountId) {
                await fetchTransactions(accountId)
            } else {
                setTransactions([])
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load capital information.'
            )
        } finally {
            setLoading(false)
        }
    }, [fetchAccounts, fetchTransactions, selectedAccountId])

    useEffect(() => {
        refreshData()
    }, [refreshData])

    useEffect(() => {
        if (!selectedAccountId) {
            setTransactions([])
            return
        }

        let active = true

        const loadHistory = async () => {
            try {
                const response = await api.get(
                    `/api/trading-accounts/${selectedAccountId}/capital-transactions`
                )

                if (active) {
                    setTransactions(
                        Array.isArray(response.data)
                            ? response.data
                            : []
                    )
                }
            } catch (err) {
                if (active) {
                    setError(
                        err.response?.data?.message ||
                        'Unable to load transaction history.'
                    )
                }
            }
        }

        loadHistory()

        return () => {
            active = false
        }
    }, [selectedAccountId])

    const handleFormChange = (event) => {
        const { name, value } = event.target

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }))
    }

    const handleSubmit = async (event) => {
        event.preventDefault()

        setError('')
        setSuccess('')

        if (!selectedAccountId) {
            setError('Please select a trading account.')
            return
        }

        const amount = Number(form.amount)

        if (!Number.isFinite(amount) || amount <= 0) {
            setError('Enter a valid amount greater than zero.')
            return
        }

        const currentCapital = Number(
            form.tradingMode === 'INTRADAY'
                ? selectedAccount?.intradayCapital
                : selectedAccount?.swingCapital
        )

        if (
            form.transactionType === 'WITHDRAWAL' &&
            amount > currentCapital
        ) {
            setError(
                'Insufficient available capital for this withdrawal.'
            )
            return
        }

        setSubmitting(true)

        try {
            await api.post(
                `/api/trading-accounts/${selectedAccountId}/capital-transactions`,
                {
                    transactionType: form.transactionType,
                    tradingMode: form.tradingMode,
                    amount,
                    transactionDate: form.transactionDate,
                    notes: form.notes.trim(),
                }
            )

            setSuccess(
                `${form.transactionType === 'DEPOSIT' ? 'Deposit' : 'Withdrawal'} completed successfully.`
            )

            setForm((previous) => ({
                ...previous,
                amount: '',
                notes: '',
            }))

            const updatedAccounts = await api.get(
                '/api/trading-accounts'
            )

            const data = Array.isArray(updatedAccounts.data)
                ? updatedAccounts.data
                : []

            setAccounts(data)

            const history = await api.get(
                `/api/trading-accounts/${selectedAccountId}/capital-transactions`
            )

            setTransactions(
                Array.isArray(history.data)
                    ? history.data
                    : []
            )
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Transaction failed. Please try again.'
            )
        } finally {
            setSubmitting(false)
        }
    }

    // Capital calculations
    const totalCapital =
        Number(selectedAccount?.intradayCapital || 0) +
        Number(selectedAccount?.swingCapital || 0)

    const intradayCapital = Number(
        selectedAccount?.intradayCapital || 0
    )

    const swingCapital = Number(
        selectedAccount?.swingCapital || 0
    )

    const intradayPercentage =
        totalCapital > 0
            ? (intradayCapital / totalCapital) * 100
            : 0

    const swingPercentage =
        totalCapital > 0
            ? (swingCapital / totalCapital) * 100
            : 0

    const initialCapital = transactions
        .filter(
            (t) => t.transactionType === 'INITIAL_CAPITAL'
        )
        .reduce(
            (sum, t) => sum + Number(t.amount || 0),
            0
        )

    const totalDeposits = transactions
        .filter((t) => t.transactionType === 'DEPOSIT')
        .reduce(
            (sum, t) => sum + Number(t.amount || 0),
            0
        )

    const totalWithdrawals = transactions
        .filter((t) => t.transactionType === 'WITHDRAWAL')
        .reduce(
            (sum, t) => sum + Number(t.amount || 0),
            0
        )

    const netCapitalAdded =
        totalDeposits - totalWithdrawals

    const inputClass =
        'w-full rounded-lg border border-black/15 bg-white px-4 py-3 text-sm text-black outline-none transition placeholder:text-zinc-400 focus:border-[#D71920] focus:ring-2 focus:ring-red-500/10'

    return (
        <div className="min-w-0 space-y-7 text-black sm:space-y-9">

            {/* Editorial Hero */}
            <section className="relative isolate overflow-hidden rounded-2xl border border-black/10 bg-white">
                <div className="grid min-h-[260px] lg:grid-cols-[0.85fr_1.15fr]">

                    <div className="relative z-10 flex flex-col justify-center p-6 sm:p-9 lg:p-11">
                        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#D71920]">
                            TradeTrack / Capital
                        </p>

                        <h1 className="mt-5 max-w-lg text-3xl font-black leading-[1.08] tracking-tight sm:text-4xl lg:text-5xl">
                            Take control of your
                            <span className="text-[#D71920]">
                                {' '}capital.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-md text-sm leading-6 text-zinc-500">
                            Track allocations, manage your trading
                            funds and build better financial discipline.
                        </p>

                        <div className="mt-6 flex items-center gap-3">
                            <span className="h-[2px] w-10 bg-[#D71920]" />
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                                Plan · Execute · Improve
                            </span>
                        </div>
                    </div>

                    <div className="relative min-h-[190px] overflow-hidden bg-[#F1F0EE] lg:min-h-full">
                        <img
                            src={bullBearHero}
                            alt="Bull and bear representing market movements"
                            className="absolute inset-0 h-full w-full object-cover object-[75%_center]"
                        />

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-white/50 via-transparent to-transparent lg:from-white/20" />
                    </div>
                </div>
            </section>

            {/* Page Heading */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D71920]">
                        Financial overview
                    </p>

                    <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
                        Capital Management
                    </h2>

                    <p className="mt-2 text-sm text-zinc-500">
                        Your trading capital, allocation and transaction activity.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={refreshData}
                    disabled={loading}
                    className="rounded-lg border border-black/15 bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:border-[#D71920] hover:text-[#D71920] disabled:opacity-50"
                >
                    ↻ Refresh
                </button>
            </section>

            {/* Alerts */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {success && (
                <div className="rounded-lg border border-black/10 bg-white px-4 py-3 text-sm font-medium text-black">
                    <span className="mr-2 font-bold text-[#D71920]">
                        ✓
                    </span>
                    {success}
                </div>
            )}

            {loading ? (
                <div className="rounded-xl border border-black/10 bg-white p-12 text-center text-sm text-zinc-500">
                    Loading capital information...
                </div>
            ) : accounts.length === 0 ? (
                <div className="rounded-xl border border-black/10 bg-white p-10 text-center">
                    <h2 className="text-xl font-bold">
                        No Trading Account Found
                    </h2>
                    <p className="mt-2 text-sm text-zinc-500">
                        Create a trading account before managing capital.
                    </p>
                </div>
            ) : (
                <>
                    {/* Account Selector */}
                    <section className="flex flex-col gap-3 rounded-xl border border-black/10 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                                Selected trading account
                            </p>

                            <p className="mt-1 text-sm font-semibold text-black">
                                {selectedAccount?.brokerName} · {selectedAccount?.accountName}
                            </p>
                        </div>

                        <select
                            value={selectedAccountId}
                            onChange={(event) =>
                                setSelectedAccountId(event.target.value)
                            }
                            className={`${inputClass} sm:max-w-xs`}
                        >
                            {accounts.map((account) => (
                                <option
                                    key={account.id}
                                    value={account.id}
                                >
                                    {account.brokerName} - {account.accountName}
                                </option>
                            ))}
                        </select>
                    </section>

                    {/* Capital Overview */}
                    <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.25fr_1fr_1fr]">

                        {/* Total Capital */}
                        <div className="relative overflow-hidden rounded-xl bg-[#111111] p-6 text-white sm:p-7">
                            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/[0.07]" />
                            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full border border-white/[0.07]" />

                            <div className="relative">
                                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-400">
                                    Total allocated capital
                                </p>

                                <h3 className="mt-5 break-words text-3xl font-black tracking-tight sm:text-4xl">
                                    {formatINR(totalCapital)}
                                </h3>

                                <p className="mt-2 text-xs text-zinc-400">
                                    Current available trading allocation
                                </p>

                                <div className="mt-7">
                                    <div className="mb-2 flex justify-between text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                                        <span>Capital distribution</span>
                                        <span>100%</span>
                                    </div>

                                    <div className="flex h-2 overflow-hidden rounded-full bg-white/10">
                                        <div
                                            className="bg-[#D71920]"
                                            style={{
                                                width: `${intradayPercentage}%`,
                                            }}
                                        />

                                        <div
                                            className="bg-white"
                                            style={{
                                                width: `${swingPercentage}%`,
                                            }}
                                        />
                                    </div>

                                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs">
                                        <span className="flex items-center gap-2 text-zinc-300">
                                            <span className="h-2 w-2 rounded-full bg-[#D71920]" />
                                            Intraday {intradayPercentage.toFixed(1)}%
                                        </span>

                                        <span className="flex items-center gap-2 text-zinc-300">
                                            <span className="h-2 w-2 rounded-full bg-white" />
                                            Swing {swingPercentage.toFixed(1)}%
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Intraday */}
                        <div className="flex flex-col justify-between rounded-xl border border-black/10 bg-white p-6">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                                    Intraday allocation
                                </p>

                                <h3 className="mt-5 break-words text-2xl font-black tracking-tight sm:text-3xl">
                                    {formatINR(intradayCapital)}
                                </h3>

                                <p className="mt-2 text-xs text-zinc-500">
                                    Available intraday capital
                                </p>
                            </div>

                            <div className="mt-6 flex items-center justify-between border-t border-black/[0.07] pt-4">
                                <span className="text-xs text-zinc-500">
                                    Portfolio share
                                </span>

                                <span className="text-sm font-bold text-[#D71920]">
                                    {intradayPercentage.toFixed(1)}%
                                </span>
                            </div>
                        </div>

                        {/* Swing */}
                        <div className="flex flex-col justify-between rounded-xl border border-black/10 bg-white p-6">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-400">
                                    Swing allocation
                                </p>

                                <h3 className="mt-5 break-words text-2xl font-black tracking-tight sm:text-3xl">
                                    {formatINR(swingCapital)}
                                </h3>

                                <p className="mt-2 text-xs text-zinc-500">
                                    Available swing capital
                                </p>
                            </div>

                            <div className="mt-6 flex items-center justify-between border-t border-black/[0.07] pt-4">
                                <span className="text-xs text-zinc-500">
                                    Portfolio share
                                </span>

                                <span className="text-sm font-bold text-black">
                                    {swingPercentage.toFixed(1)}%
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Capital Flow */}
                    <section className="overflow-hidden rounded-xl border border-black/10 bg-white">
                        <div className="flex flex-col justify-between gap-2 border-b border-black/[0.08] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D71920]">
                                    Money movement
                                </p>

                                <h2 className="mt-1 text-lg font-black">
                                    Capital Flow
                                </h2>
                            </div>

                            <p className="text-xs text-zinc-400">
                                Account transaction summary
                            </p>
                        </div>

                        <div className="grid grid-cols-1 divide-y divide-black/[0.08] sm:grid-cols-2 sm:divide-x sm:divide-y-0 xl:grid-cols-4">
                            {[
                                {
                                    label: 'Initial Capital',
                                    value: initialCapital,
                                    description: 'Original allocation',
                                },
                                {
                                    label: 'Total Deposits',
                                    value: totalDeposits,
                                    description: 'Additional funds added',
                                },
                                {
                                    label: 'Total Withdrawals',
                                    value: totalWithdrawals,
                                    description: 'Capital taken out',
                                },
                                {
                                    label: 'Net Capital Added',
                                    value: netCapitalAdded,
                                    description: 'Deposits minus withdrawals',
                                },
                            ].map((item, index) => (
                                <div
                                    key={item.label}
                                    className="p-5 sm:p-6"
                                >
                                    <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-zinc-400">
                                        {item.label}
                                    </p>

                                    <h3
                                        className={`mt-3 break-words text-xl font-black tracking-tight sm:text-2xl ${
                                            index === 1 || index === 3
                                                ? 'text-[#D71920]'
                                                : 'text-black'
                                        }`}
                                    >
                                        {formatINR(item.value)}
                                    </h3>

                                    <p className="mt-2 text-xs text-zinc-400">
                                        {item.description}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Manage Capital */}
                    <section className="overflow-hidden rounded-xl border border-black/10 bg-white">
                        <div className="border-b border-black/[0.08] px-5 py-5 sm:px-7">
                            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D71920]">
                                Account operations
                            </p>

                            <h2 className="mt-1 text-xl font-black">
                                Manage Capital
                            </h2>

                            <p className="mt-1 text-sm text-zinc-500">
                                Deposit additional funds or withdraw from your allocation.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit}
                            className="space-y-5 p-5 sm:p-7"
                        >
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                                <div>
                                    <label className="mb-2 block text-xs font-bold text-zinc-600">
                                        Transaction Type
                                    </label>

                                    <select
                                        name="transactionType"
                                        value={form.transactionType}
                                        onChange={handleFormChange}
                                        className={inputClass}
                                    >
                                        <option value="DEPOSIT">
                                            Add Capital
                                        </option>

                                        <option value="WITHDRAWAL">
                                            Withdraw Capital
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold text-zinc-600">
                                        Trading Category
                                    </label>

                                    <select
                                        name="tradingMode"
                                        value={form.tradingMode}
                                        onChange={handleFormChange}
                                        className={inputClass}
                                    >
                                        <option value="INTRADAY">
                                            Intraday
                                        </option>

                                        <option value="SWING">
                                            Swing
                                        </option>
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold text-zinc-600">
                                        Amount (₹)
                                    </label>

                                    <input
                                        type="number"
                                        name="amount"
                                        value={form.amount}
                                        onChange={handleFormChange}
                                        min="0.01"
                                        step="0.01"
                                        placeholder="Enter amount"
                                        required
                                        className={inputClass}
                                    />
                                </div>

                                <div>
                                    <label className="mb-2 block text-xs font-bold text-zinc-600">
                                        Transaction Date
                                    </label>

                                    <input
                                        type="date"
                                        name="transactionDate"
                                        value={form.transactionDate}
                                        onChange={handleFormChange}
                                        required
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-xs font-bold text-zinc-600">
                                    Notes (Optional)
                                </label>

                                <textarea
                                    name="notes"
                                    value={form.notes}
                                    onChange={handleFormChange}
                                    maxLength={500}
                                    rows={3}
                                    placeholder="Add transaction details..."
                                    className={`${inputClass} resize-y`}
                                />
                            </div>

                            <div className="flex flex-col justify-between gap-4 border-t border-black/[0.08] pt-5 sm:flex-row sm:items-center">
                                <p className="text-xs text-zinc-400">
                                    Selected allocation: {form.tradingMode}
                                </p>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="rounded-lg bg-[#D71920] px-7 py-3 text-sm font-bold text-white transition hover:bg-[#B9151B] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {submitting
                                        ? 'Processing...'
                                        : form.transactionType === 'DEPOSIT'
                                            ? '+ Add Capital'
                                            : '− Withdraw Capital'}
                                </button>
                            </div>
                        </form>
                    </section>

                    {/* Transaction History */}
                    <section className="overflow-hidden rounded-xl border border-black/10 bg-white">
                        <div className="flex flex-col justify-between gap-2 border-b border-black/[0.08] px-5 py-5 sm:flex-row sm:items-center sm:px-7">
                            <div>
                                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#D71920]">
                                    Account activity
                                </p>

                                <h2 className="mt-1 text-lg font-black">
                                    Transaction History
                                </h2>

                                <p className="mt-1 text-xs text-zinc-500">
                                    Deposits, withdrawals and initial allocations.
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-[#F3F3F3] px-3 py-1.5 text-xs font-semibold text-zinc-600">
                                {transactions.length} transactions
                            </span>
                        </div>

                        {transactions.length === 0 ? (
                            <div className="p-10 text-center text-sm text-zinc-400">
                                No capital transactions found.
                            </div>
                        ) : (
                            <div className="w-full overflow-x-auto">
                                <table className="w-full min-w-[650px] text-left text-sm">
                                    <thead className="bg-[#F7F7F7] text-[10px] uppercase tracking-[0.15em] text-zinc-500">
                                    <tr>
                                        <th className="px-5 py-4">Date</th>
                                        <th className="px-5 py-4">Transaction</th>
                                        <th className="px-5 py-4">Category</th>
                                        <th className="px-5 py-4">Amount</th>
                                        <th className="px-5 py-4">Notes</th>
                                    </tr>
                                    </thead>

                                    <tbody className="divide-y divide-black/[0.07]">
                                    {transactions.map((transaction) => (
                                        <tr
                                            key={transaction.id}
                                            className="transition hover:bg-[#FAFAFA]"
                                        >
                                            <td className="whitespace-nowrap px-5 py-4 text-zinc-500">
                                                {transaction.transactionDate}
                                            </td>

                                            <td className="px-5 py-4">
                                                    <span
                                                        className={`text-xs font-bold ${
                                                            transaction.transactionType === 'WITHDRAWAL'
                                                                ? 'text-[#D71920]'
                                                                : 'text-black'
                                                        }`}
                                                    >
                                                        {transaction.transactionType.replace('_', ' ')}
                                                    </span>
                                            </td>

                                            <td className="px-5 py-4 text-zinc-600">
                                                {transaction.tradingMode}
                                            </td>

                                            <td
                                                className={`whitespace-nowrap px-5 py-4 font-bold ${
                                                    transaction.transactionType === 'WITHDRAWAL'
                                                        ? 'text-[#D71920]'
                                                        : 'text-black'
                                                }`}
                                            >
                                                {transaction.transactionType === 'WITHDRAWAL' ? '−' : '+'}
                                                {formatINR(transaction.amount)}
                                            </td>

                                            <td className="max-w-56 truncate px-5 py-4 text-zinc-400">
                                                {transaction.notes || '—'}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        <div className="border-t border-black/[0.07] px-5 py-4">
                            <p className="text-xs text-zinc-400">
                                Showing {transactions.length} transactions
                            </p>
                        </div>
                    </section>
                </>
            )}
        </div>
    )
}

export default CapitalManagement
