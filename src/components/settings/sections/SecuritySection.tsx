import React, { useState } from 'react'
import { BrandInput, BrandButton, FormField } from './MyProfileSection.tsx'

const BRAND_COLOR = '#155DFC';

function SecuritySection() {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    return (
        <div className="max-w-3xl">
            {/* Header */}
            <div className="mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-1">Change password</h2>
                <p className="text-sm" style={{ color: BRAND_COLOR }}>Change your password here.</p>
            </div>

            <div className="border-t border-gray-200 pt-6">
                <div className="space-y-5 max-w-md">
                    <FormField label="Current password">
                        <BrandInput
                            type="password"
                            placeholder="Enter your current password"
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                        />
                    </FormField>

                    <FormField label="New password">
                        <BrandInput
                            type="password"
                            placeholder="Enter your password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                        />
                    </FormField>

                    <FormField label="Confirm password">
                        <BrandInput
                            type="password"
                            placeholder="Confirm your password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                    </FormField>

                    <div className="pt-2">
                        <BrandButton>Save Password</BrandButton>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default SecuritySection
