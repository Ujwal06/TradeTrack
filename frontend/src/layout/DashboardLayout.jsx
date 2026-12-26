
import Topbar from '../components/Topbar'

function DashboardLayout({ children }) {
    return (
        <div className="min-h-screen w-full bg-[#080808] text-white">

            {/* Main Navigation */}
            <Topbar />

            {/* Page Content */}
            <main className="min-h-screen w-full px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
                <div className="mx-auto w-full max-w-[1600px]">
                    {children}
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t border-white/10 px-6 py-6">
                <div className="mx-auto flex max-w-[1600px] flex-col justify-between gap-2 text-xs text-zinc-500 sm:flex-row">
                    <span>© 2026 TradeTrack. All rights reserved.</span>
                    <span>Trade with discipline.</span>
                </div>
            </footer>

        </div>
    )
}

export default DashboardLayout
