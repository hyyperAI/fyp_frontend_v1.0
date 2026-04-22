import React from 'react'
import { CreditCardIcon } from '../icons.tsx'

function BillingSection() {
    return (
        <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Billing & Plan</h3>
            <p className="text-sm text-gray-500 mb-6">Manage your subscription and payment methods</p>

            <div className="border border-gray-200 rounded-lg p-5 mb-4">
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-semibold text-gray-900">Pro Plan</span>
                            <span className="px-2 py-0.5 text-xs font-medium text-green-700 bg-green-100 rounded border border-green-200">Active</span>
                        </div>
                        <p className="text-sm text-gray-500">Next renewal on May 17, 2026</p>
                    </div>
                    <div className="text-right">
                        <div className="text-xl font-semibold text-gray-900">$29</div>
                        <div className="text-xs text-gray-500">per month</div>
                    </div>
                </div>
                <div className="flex gap-2 pt-3 border-t border-gray-100">
                    <button className="px-3 py-1.5 text-sm font-medium text-blue-600 bg-white border border-blue-500 rounded-md hover:bg-blue-50 transition-colors">
                        Upgrade plan
                    </button>
                    <button className="px-3 py-1.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors">
                        Cancel subscription
                    </button>
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Payment method</label>
                <div className="flex items-center justify-between px-3 py-2.5 border border-gray-300 rounded-md">
                    <div className="flex items-center gap-3">
                        <CreditCardIcon />
                        <span className="text-sm text-gray-900">Visa ending in 4242</span>
                    </div>
                    <button className="text-sm font-medium text-blue-600 hover:text-blue-700">Update</button>
                </div>
            </div>
        </div>
    );
}

export default BillingSection
