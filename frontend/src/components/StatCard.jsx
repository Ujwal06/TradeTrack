
function StatCard({
                      title,
                      value,
                      subtitle,
                      icon,
                      positive,
                      negative,
                  }) {
    return (
        <div className="group relative min-w-0 overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#1C1C1C] via-[#141414] to-[#101010] p-4 shadow-[0_10px_35px_rgba(0,0,0,0.25)] transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/30 hover:shadow-[0_10px_35px_rgba(255,106,0,0.08)] sm:p-5 lg:p-6">

            {/* Decorative Glow */}
            <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-orange-500/[0.07] blur-3xl transition-all duration-300 group-hover:bg-orange-500/[0.15]" />

            {/* Card Content */}
            <div className="relative z-10 flex items-start justify-between gap-3">

                <div className="min-w-0 flex-1">

                    <p className="text-xs font-medium tracking-wide text-zinc-400 sm:text-sm">
                        {title}
                    </p>

                    <h2
                        className={`mt-3 break-words text-2xl font-bold tracking-tight sm:text-3xl ${
                            positive
                                ? 'text-emerald-400'
                                : negative
                                    ? 'text-red-400'
                                    : 'text-white'
                        }`}
                    >
                        {value}
                    </h2>

                    {subtitle && (
                        <p className="mt-3 break-words text-xs leading-relaxed text-zinc-500 sm:text-sm">
                            {subtitle}
                        </p>
                    )}

                </div>

                {/* Icon */}
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-orange-500/20 bg-gradient-to-br from-orange-500/20 to-orange-500/[0.03] text-xl text-[#FF8A30] shadow-[0_0_18px_rgba(255,106,0,0.10)] transition-transform duration-300 group-hover:scale-110 sm:h-12 sm:w-12">
                    {icon}
                </div>

            </div>

            {/* Decorative Bottom Line */}
            <div className="relative mt-5 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.05]">
                <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-[#FF6A00] to-[#FFAD42] opacity-80 transition-all duration-500 group-hover:w-2/3" />
            </div>

        </div>
    )
}

export default StatCard
