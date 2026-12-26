
import { useState } from 'react'

import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
} from 'recharts'

const timeframes = ['1W', '1M', '3M', '1Y']

function PnlChart({ data = [] }) {
    const [activeTimeframe, setActiveTimeframe] = useState('1W')

    return (
        <section className="relative min-w-0 overflow-hidden rounded-2xl border border-orange-500/20 bg-gradient-to-br from-[#191919] via-[#111111] to-[#0D0D0D] p-4 shadow-[0_10px_35px_rgba(0,0,0,0.3)] sm:p-5 lg:p-6">

            {/* Background Glow */}
            <div className="pointer-events-none absolute -right-20 -top-20 h-48 w-48 rounded-full bg-orange-500/[0.07] blur-[80px]" />

            {/* Header */}
            <div className="relative z-10 mb-6 flex flex-wrap items-center justify-between gap-4">

                <div>
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-500/20 bg-orange-500/10 text-xl text-[#FF8A30]">
                            ↗
                        </div>

                        <div>
                            <h2 className="text-base font-bold text-white sm:text-lg">
                                P&L Performance
                            </h2>

                            <p className="mt-1 text-xs text-zinc-500 sm:text-sm">
                                Cumulative profit and loss overview
                            </p>
                        </div>
                    </div>
                </div>

                {/* Timeframe Selector */}
                <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-black/30 p-1">

                    {timeframes.map((timeframe) => (
                        <button
                            key={timeframe}
                            onClick={() => setActiveTimeframe(timeframe)}
                            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:px-4 ${
                                activeTimeframe === timeframe
                                    ? 'bg-gradient-to-r from-[#FF6A00] to-[#FF9D2E] text-black shadow-[0_0_15px_rgba(255,106,0,0.3)]'
                                    : 'text-zinc-400 hover:text-white'
                            }`}
                        >
                            {timeframe}
                        </button>
                    ))}

                </div>
            </div>

            {/* Chart */}
            <div className="relative z-10 h-64 w-full sm:h-72 lg:h-80">

                {data.length > 0 ? (
                    <ResponsiveContainer width="100%" height="100%">

                        <AreaChart
                            data={data}
                            margin={{ top: 10, right: 10, left: -15, bottom: 0 }}
                        >

                            <defs>
                                <linearGradient id="tradeTrackOrangeGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#FF6A00" stopOpacity={0.35} />
                                    <stop offset="95%" stopColor="#FF6A00" stopOpacity={0.01} />
                                </linearGradient>
                            </defs>

                            <CartesianGrid
                                stroke="#292929"
                                strokeDasharray="3 5"
                                vertical={true}
                            />

                            <XAxis
                                dataKey="date"
                                axisLine={{ stroke: '#333333' }}
                                tickLine={false}
                                tick={{ fill: '#A1A1AA', fontSize: 11 }}
                                minTickGap={15}
                            />

                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#A1A1AA', fontSize: 11 }}
                                width={55}
                            />

                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#171717',
                                    border: '1px solid rgba(255,106,0,0.35)',
                                    borderRadius: '12px',
                                    color: '#ffffff',
                                    boxShadow: '0 0 20px rgba(255,106,0,0.10)',
                                }}
                                labelStyle={{
                                    color: '#A1A1AA',
                                    marginBottom: '5px',
                                }}
                                formatter={(value) => [
                                    `₹${Number(value).toLocaleString('en-IN')}`,
                                    'Net P&L',
                                ]}
                            />

                            <Area
                                type="monotone"
                                dataKey="pnl"
                                stroke="#FF6A00"
                                strokeWidth={3}
                                fill="url(#tradeTrackOrangeGradient)"
                                activeDot={{
                                    r: 6,
                                    fill: '#FF8A30',
                                    stroke: '#FFFFFF',
                                    strokeWidth: 2,
                                }}
                                dot={{
                                    r: 3,
                                    fill: '#FF6A00',
                                    stroke: '#FFFFFF',
                                    strokeWidth: 1,
                                }}
                            />

                        </AreaChart>

                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-full items-center justify-center text-sm text-zinc-500">
                        No performance data available yet.
                    </div>
                )}

            </div>

        </section>
    )
}

export default PnlChart
