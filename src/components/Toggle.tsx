import React from 'react'

interface ToggleProps {
    enabled: boolean;
    onChange: (enabled: boolean) => void;
    size?: 'sm' | 'md' | 'lg';
    disabled?: boolean;
}

// Size metrics in pixels — used for both the track/thumb dimensions and the
// inline `transform` that slides the thumb. Inline styles ensure the thumb
// reliably moves even if Tailwind's JIT doesn't pick up arbitrary values
// (e.g. `translate-x-[22px]`) when they're assembled via template literals.
const SIZE_METRICS = {
    sm: { track: { w: 32, h: 20 }, thumb: 14, padding: 3 },
    md: { track: { w: 44, h: 24 }, thumb: 20, padding: 2 },
    lg: { track: { w: 56, h: 28 }, thumb: 24, padding: 2 },
} as const;

function Toggle({ enabled, onChange, size = 'md', disabled = false }: ToggleProps) {
    const m = SIZE_METRICS[size];
    // Off: thumb sits `padding` from the left.
    // On:  thumb sits `padding` from the right → translated by (track width - thumb width - padding*2) from the off position.
    const travel = m.track.w - m.thumb - m.padding * 2;
    const translateX = enabled ? travel : 0;

    const handleClick = (e: React.MouseEvent) => {
        // Prevent the click from bubbling to any parent (e.g. row click handlers).
        e.stopPropagation();
        if (disabled) return;
        onChange(!enabled);
    };

    return (
        <button
            type="button"
            role="switch"
            aria-checked={enabled}
            disabled={disabled}
            onClick={handleClick}
            style={{
                width: m.track.w,
                height: m.track.h,
                padding: m.padding,
                backgroundColor: enabled ? '#2563EB' : '#D1D5DB',
            }}
            className={`
                relative inline-flex items-center shrink-0 rounded-full
                transition-colors duration-200 ease-in-out
                focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2
                ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
            `}
        >
            <span
                style={{
                    width: m.thumb,
                    height: m.thumb,
                    transform: `translateX(${translateX}px)`,
                    transition: 'transform 200ms ease-in-out',
                }}
                className="pointer-events-none inline-block rounded-full bg-white shadow-md"
            />
        </button>
    );
}

export default Toggle
