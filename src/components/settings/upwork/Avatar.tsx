import React from 'react'

interface AvatarProps {
    name: string;
    color?: string;
    size?: number;
}

// Simple deterministic avatar with initials.
// Swap `<img src={user.avatarUrl} ... />` in here later if real avatars arrive from the API.
function Avatar({ name, color = '#9CA3AF', size = 40 }: AvatarProps) {
    const initials = name
        .split(' ')
        .map((p) => p[0])
        .filter(Boolean)
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return (
        <div
            className="rounded-full flex items-center justify-center text-white font-semibold shrink-0"
            style={{
                width: size,
                height: size,
                backgroundColor: color,
                fontSize: size * 0.4,
            }}
        >
            {initials}
        </div>
    );
}

export default Avatar
