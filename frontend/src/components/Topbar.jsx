
import { NavLink, useNavigate } from 'react-router-dom'

const menuItems = [
    { name: 'Dashboard', path: '/', end: true },
    { name: 'Trades', path: '/trades' },
    { name: 'Open Trade', path: '/open-trade' },
    { name: 'Capital Management', path: '/capital' },
]

function Topbar() {
    const navigate = useNavigate()

    const handleLogout = () => {
        localStorage.removeItem('token')
        navigate('/login')
    }

    return (
        <header className="sticky top-0 z-50 w-full border-b border-black/10 bg-white">
            <div className="mx-auto flex min-h-[76px] max-w-[1800px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-12">

                {/* Brand */}
                <button
                    onClick={() => navigate('/')}
                    className="shrink-0 text-2xl font-extrabold tracking-tight text-black"
                >
                    Trade<span className="text-[#D71920]">Track</span>
                </button>

                {/* Desktop Navigation */}
                <nav className="hidden items-center gap-6 lg:flex xl:gap-8">
                    {menuItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            end={item.end}
                            className={({ isActive }) =>
                                `relative py-7 text-sm font-semibold transition-colors ${
                                    isActive
                                        ? 'text-black after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-full after:bg-[#D71920]'
                                        : 'text-zinc-500 hover:text-black'
                                }`
                            }
                        >
                            {item.name}
                        </NavLink>
                    ))}
                </nav>

                {/* User Actions */}
                <div className="flex shrink-0 items-center gap-3">
                    <div className="hidden items-center gap-2 sm:flex">
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-black text-sm font-semibold text-white">
                            U
                        </div>
                        <span className="text-sm font-semibold text-black">
                            Trader
                        </span>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="rounded-md border border-black/15 px-4 py-2 text-sm font-semibold text-black transition hover:border-[#D71920] hover:bg-[#D71920] hover:text-white"
                    >
                        Logout
                    </button>
                </div>
            </div>

            {/* Mobile Navigation */}
            <nav className="flex gap-6 overflow-x-auto border-t border-black/[0.06] px-4 lg:hidden sm:px-8">
                {menuItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        end={item.end}
                        className={({ isActive }) =>
                            `shrink-0 border-b-[3px] py-3 text-xs font-semibold transition ${
                                isActive
                                    ? 'border-[#D71920] text-black'
                                    : 'border-transparent text-zinc-500'
                            }`
                        }
                    >
                        {item.name}
                    </NavLink>
                ))}
            </nav>
        </header>
    )
}

export default Topbar
