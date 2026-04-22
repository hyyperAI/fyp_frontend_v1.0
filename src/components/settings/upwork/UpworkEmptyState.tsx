import React from 'react'
import { BrandButton } from '../sections/MyProfileSection.tsx'

const BRAND_COLOR = '#155DFC';

interface UpworkEmptyStateProps {
    onConnect: () => void;
}

// Shown when the user has not connected any Upwork profile yet.
// Only renders a short explanation + the single Connect CTA.
function UpworkEmptyState({ onConnect }: UpworkEmptyStateProps) {
    return (
        <div className="border border-gray-200 rounded-lg bg-white p-8 flex flex-col items-center text-center">
            <div
                className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
                style={{ backgroundColor: `${BRAND_COLOR}15` }}
            >
                <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill={BRAND_COLOR}>
                    <path d="M18.561 13.158c-1.102 0-2.135-.467-3.074-1.227l.228-1.076.008-.042c.207-1.143.849-3.06 2.839-3.06 1.492 0 2.703 1.212 2.703 2.703-.001 1.489-1.212 2.702-2.704 2.702zm0-8.14c-2.539 0-4.51 1.649-5.31 4.366-1.22-1.834-2.148-4.036-2.687-5.892H7.828v7.112c-.002 1.406-1.141 2.546-2.547 2.548-1.405-.002-2.543-1.143-2.545-2.548V3.492H0v7.112c0 2.914 2.37 5.303 5.281 5.303 2.913 0 5.283-2.389 5.283-5.303v-1.19c.529 1.107 1.182 2.229 1.974 3.221l-1.673 7.873h2.797l1.213-5.71c1.063.679 2.285 1.109 3.686 1.109 3 0 5.439-2.452 5.439-5.45 0-3-2.439-5.439-5.439-5.439z"/>
                </svg>
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mb-1">No Upwork profile connected</h3>
            <p className="text-sm text-gray-500 mb-5 max-w-md">
                Connect your Upwork account so your profile, proposals and freelancers can be synced to your dashboard.
            </p>

            <BrandButton onClick={onConnect}>Connect to your Upwork profile</BrandButton>
        </div>
    );
}

export default UpworkEmptyState
