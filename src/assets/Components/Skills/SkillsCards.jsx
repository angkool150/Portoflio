import React from 'react'

function SkillsCards({ icon, icon2, title, description, iconSize = 28, icon2Size = 28 }) {
    const renderIcon = (src, size) => {
        if (!src) return null
        if (typeof src === 'string') {
            return (
                <img
                    src={src}
                    alt={`${title} icon`}
                    style={{ width: size, height: size }}
                    className='object-contain'
                />
            )
        }
        return React.createElement(src, { size, className: 'text-theme-primary' })
    }

    return (
        <div className='glass-nested glass-nested-interactive flex items-start gap-4 rounded-2xl p-4'>
            <div className='flex items-center gap-2 shrink-0'>
                <div className='w-12 h-12 rounded-xl bg-[var(--glass-bg-nested)] border border-[var(--glass-border-nested)] flex items-center justify-center overflow-hidden p-2'>
                    {renderIcon(icon, iconSize)}
                </div>
                {icon2 && (
                    <div className='w-12 h-12 rounded-xl bg-[var(--glass-bg-nested)] border border-[var(--glass-border-nested)] flex items-center justify-center overflow-hidden p-2'>
                        {renderIcon(icon2, icon2Size)}
                    </div>
                )}
            </div>

            <div className='min-w-0 flex-1'>
                <h3 className='text-[15px] sm:text-base font-semibold text-theme-primary leading-snug'>
                    {title}
                </h3>
                <p className='mt-1 text-xs sm:text-sm text-theme-secondary leading-relaxed'>
                    {description}
                </p>
            </div>
        </div>
    )
}

export default SkillsCards
