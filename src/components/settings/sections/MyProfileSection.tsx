import React, { useState } from 'react'
import { ChevronDownIcon } from '../icons.tsx'

const BRAND_COLOR = '#155DFC';

function MyProfileSection() {
    const [email, setEmail] = useState('a.sh.el.ey.to.l.m.ie98.1@googlemail.com');
    const [fullName, setFullName] = useState('asheleytolm');
    const [country, setCountry] = useState('Pakistan');
    const [timezone, setTimezone] = useState('(GMT +05:00) Asia/Karachi');
    const [timeFormat, setTimeFormat] = useState('12-Hour (AM/PM) (3:14 PM)');

    return (
        <div className="max-w-3xl">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">My Profile</h2>
                <p className="text-sm" style={{ color: BRAND_COLOR }}>You can manage your account here</p>
            </div>

            <div className="border-t border-gray-200 pt-6">
                {/* Profile settings */}
                <h3 className="text-base font-bold text-gray-900 mb-5">Profile settings</h3>

                <div className="space-y-5 max-w-md">
                    {/* Email */}
                    <FormField label="Email" required>
                        <BrandInput
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </FormField>

                    {/* Full Name */}
                    <FormField label="Full Name" required>
                        <BrandInput
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                        />
                    </FormField>

                    {/* Country */}
                    <FormField label="Country" required>
                        <SelectField
                            value={country}
                            onChange={setCountry}
                            options={['Pakistan', 'United States', 'United Kingdom', 'India', 'Canada', 'Australia']}
                        />
                    </FormField>

                    {/* Timezone */}
                    <FormField label="Timezone">
                        <SelectField
                            value={timezone}
                            onChange={setTimezone}
                            options={[
                                '(GMT +05:00) Asia/Karachi',
                                '(GMT +00:00) UTC',
                                '(GMT -05:00) America/New_York',
                                '(GMT -08:00) America/Los_Angeles',
                                '(GMT +05:30) Asia/Kolkata',
                            ]}
                        />
                        <p className="text-xs text-gray-500 mt-1.5">Current time: 6:41 PM</p>
                    </FormField>

                    {/* Time Format */}
                    <FormField label="Time Format">
                        <SelectField
                            value={timeFormat}
                            onChange={setTimeFormat}
                            options={[
                                '12-Hour (AM/PM) (3:14 PM)',
                                '24-Hour (15:14)',
                            ]}
                        />
                    </FormField>

                    {/* Save Changes */}
                    <div className="pt-2">
                        <BrandButton>Save Changes</BrandButton>
                    </div>
                </div>
            </div>

            {/* Danger zone */}
            <div className="border-t border-gray-200 mt-8 pt-6">
                <h3 className="text-base font-bold text-gray-900 mb-3">Danger zone</h3>
                <p className="text-sm text-gray-700 mb-4">
                    When you delete your account, you lose access to LeadForge account, and we permanently delete your personal data and entries associated with this account, including filters and notifications.
                </p>
                <button className="px-3 py-1.5 text-sm font-medium text-red-600 bg-white border border-red-500 rounded-md hover:bg-red-50 transition-colors">
                    Delete my account
                </button>
            </div>
        </div>
    );
}

// Shared form components with brand styling
export function FormField({
    label,
    required,
    children
}: {
    label: string;
    required?: boolean;
    children: React.ReactNode;
}) {
    return (
        <div>
            <label className="block text-sm font-bold text-gray-900 mb-2">
                {label}
                {required && <span className="text-red-500 ml-0.5">*</span>}
            </label>
            {children}
        </div>
    );
}

export function BrandInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
    const [focused, setFocused] = React.useState(false);
    const { className = '', style, onFocus, onBlur, ...rest } = props;
    return (
        <input
            {...rest}
            onFocus={(e) => { setFocused(true); onFocus?.(e); }}
            onBlur={(e) => { setFocused(false); onBlur?.(e); }}
            className={`w-full h-10 px-3 text-sm text-gray-900 bg-white border rounded-md focus:outline-none placeholder-gray-400 transition-colors ${
                focused ? '' : 'border-gray-300 hover:border-gray-400'
            } ${className}`}
            style={{
                borderColor: focused ? BRAND_COLOR : undefined,
                boxShadow: focused ? `0 0 0 3px ${BRAND_COLOR}20` : undefined,
                ...style,
            }}
        />
    );
}

export function BrandButton({
    children,
    onClick,
    type = 'button'
}: {
    children: React.ReactNode;
    onClick?: () => void;
    type?: 'button' | 'submit';
}) {
    const [hover, setHover] = React.useState(false);
    return (
        <button
            type={type}
            onClick={onClick}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            className="px-5 h-10 text-sm font-medium text-white rounded-md transition-colors"
            style={{
                backgroundColor: hover ? '#0F4AD6' : BRAND_COLOR,
            }}
        >
            {children}
        </button>
    );
}

function SelectField({
    value,
    onChange,
    options
}: {
    value: string;
    onChange: (value: string) => void;
    options: string[];
}) {
    const [focused, setFocused] = React.useState(false);
    return (
        <div className="relative">
            <select
                value={value}
                onChange={(e) => onChange(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                className={`w-full h-10 px-3 text-sm text-gray-900 bg-white border rounded-md focus:outline-none appearance-none pr-9 cursor-pointer transition-colors ${
                    focused ? '' : 'border-gray-300 hover:border-gray-400'
                }`}
                style={{
                    borderColor: focused ? BRAND_COLOR : undefined,
                    boxShadow: focused ? `0 0 0 3px ${BRAND_COLOR}20` : undefined,
                }}
            >
                {options.map(option => (
                    <option key={option} value={option}>{option}</option>
                ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-gray-500">
                <ChevronDownIcon />
            </div>
        </div>
    );
}

export default MyProfileSection
