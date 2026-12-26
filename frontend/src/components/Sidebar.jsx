
import { useState } from 'react'
import { NavLink } from 'react-router-dom'

const menuItems = [
    { name: 'Dashboard', path: '/', icon: '▦' },
    { name: 'All Trades', path: '/trades', icon: '▥' },
    { name: 'Open Trade', path: '/open-trade', icon: '+' },
    { name: 'Capital Management', path: '/capital', icon: '₹' },
]

function Sidebar() {
    const [isOpen, setIsOpen] = useState(false)

    return (
        <>
            {/* Mobile Header */}
            <div className="fixed top-0 left-0 z-[60] flex w-full items-center justify-between border-b border-white/10 bg-[#0B0B0B]/95 px-4 py-3 backdrop-blur-xl lg:hidden">
                <h1 className="text-xl font-bold tracking-tight">
                    Trade<span className="text-[#FF6A00]">Track</span>
                </h1>

                <button
                    onClick={() => setIsOpen(!isOpen)}
                    className="rounded-lg border border-white/10 px-3 py-2 text-white transition hover:border-[#FF6A00] hover:text-[#FF6A00]"
                    aria-label="Toggle navigation"
                    aria-expanded={isOpen}
                >
                    {isOpen ? '✕' : '☰'}
                </button>
            </div>

            {/* Mobile Overlay */}
            {isOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
                    onClick={() => setIsOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
                    fixed inset-y-0 left-0 z-50 flex w-64 max-w-[85vw]
                    flex-col border-r border-white/[0.07]
                    bg-[#101010] text-white
                    transition-transform duration-300
                    lg:sticky lg:top-0 lg:h-screen lg:max-w-none lg:translate-x-0
                    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
                `}
            >
                {/* Brand */}
                <div className="border-b border-white/[0.07] px-6 py-7">
                    <h1 className="text-2xl font-extrabold tracking-tight">
                        Trade<span className="text-[#FF6A00]">Track</span>
                    </h1>

                    <p className="mt-2 text-xs tracking-wide text-zinc-500">
                        TRADING JOURNAL & ANALYTICS
                    </p>
                </div>

                {/* Navigation */}
                <nav className="flex-1 overflow-y-auto px-4 py-7">
                    <p className="mb-5 px-3 text-[10px] font-bold tracking-[0.2em] text-zinc-600">
                        MAIN MENU
                    </p>

                    <div className="space-y-2">
                        {menuItems.map((item) => (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === '/'}
                                onClick={() => setIsOpen(false)}
                                className={({ isActive }) =>
                                    `group flex items-center gap-4 rounded-xl px-4 py-3.5 transition-all duration-200 ${
                                        isActive
                                            ? 'border border-orange-500/20 bg-gradient-to-r from-orange-500/20 to-orange-500/[0.03] text-[#FF8A30] shadow-[0_0_20px_rgba(255,106,0,0.10)]'
                                            : 'border border-transparent text-zinc-400 hover:border-white/[0.06] hover:bg-white/[0.04] hover:text-white'
                                    }`
                                }
                            >
                                {({ isActive }) => (
                                    <>
                                        <span
                                            className={`text-xl ${
                                                isActive
                                                    ? 'text-[#FF6A00]'
                                                    : 'text-zinc-500 group-hover:text-[#FF8A30]'
                                            }`}
                                        >
                                            {item.icon}
                                        </span>

                                        <span className="text-sm font-semibold">
                                            {item.name}
                                        </span>

                                        {isActive && (
                                            <span className="ml-auto h-2 w-2 rounded-full bg-[#FF6A00] shadow-[0_0_10px_#FF6A00]" />
                                        )}
                                    </>
                                )}
                            </NavLink>
                        ))}
                    </div>
                </nav>

                {/* Bottom Section */}
                <div className="border-t border-white/[0.07] p-5">
                    <div className="rounded-xl border border-orange-500/10 bg-gradient-to-br from-orange-500/[0.08] to-transparent p-4">
                        <p className="text-sm font-semibold text-white">
                            Trade Smarter.
                        </p>

                        <p className="mt-1 text-xs text-zinc-500">
                            Grow with discipline.
                        </p>

                        <div className="mt-3 h-1 w-12 rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FFAD42]" />
                    </div>

                    <p className="mt-5 text-center text-xs text-zinc-600">
                        TradeTrack v1.0
                    </p>
                </div>
            </aside>
        </>
    )
}

export default Sidebar
