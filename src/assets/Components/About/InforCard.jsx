import React from 'react'

function InfoCard({ icon, label, value }) {
    return (
        <div className='glass-subtle glass-interactive w-full sm:w-[280px] md:w-[300px] lg:w-[320px] min-h-[72px] rounded-2xl p-3.5 flex gap-3.5 items-center'>
            {/* Icon well — nested flat surface, no double blur */}
            <span className='glass-nested w-10 h-10 flex items-center justify-center rounded-xl shrink-0 text-theme-primary'>
                {icon}
            </span>

            {/* Label and Value */}
            <div className='flex-1 min-w-0'>
                <p className='text-[11px] font-medium uppercase tracking-wider text-theme-muted truncate'>{label}</p>
                <p className='text-[14px] font-semibold text-theme-primary truncate mt-0.5'>{value}</p>
            </div>
        </div>
    )
}

export default InfoCard
