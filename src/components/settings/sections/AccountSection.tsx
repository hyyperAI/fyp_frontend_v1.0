import React, { useState } from 'react'

function AccountSection() {
    const [fullName, setFullName] = useState('Usman Ak');
    const [email, setEmail] = useState('usman.ak508@gmail.com');
    const [timezone, setTimezone] = useState('UTC+05:00 — Pakistan');

    return (
        <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Account Information</h3>
            <p className="text-sm text-gray-500 mb-6">Update your personal details and preferences</p>

            <div className="space-y-5 max-w-2xl">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Full name</label>
                    <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Timezone</label>
                    <select
                        value={timezone}
                        onChange={(e) => setTimezone(e.target.value)}
                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                    >
                        <option>UTC+05:00 — Pakistan</option>
                        <option>UTC+00:00 — London</option>
                        <option>UTC-05:00 — New York</option>
                        <option>UTC-08:00 — Los Angeles</option>
                    </select>
                </div>
            </div>
        </div>
    );
}

export default AccountSection
