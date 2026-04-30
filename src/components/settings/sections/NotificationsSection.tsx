import React, { useState } from 'react'
import SettingRow from '../SettingRow.tsx'

function NotificationsSection() {
    const [emailAlerts, setEmailAlerts] = useState(true);
    const [desktopAlerts, setDesktopAlerts] = useState(false);
    const [weeklyDigest, setWeeklyDigest] = useState(true);
    const [marketingEmails, setMarketingEmails] = useState(false);

    return (
        <div>
            <h3 className="text-base font-semibold text-gray-900 mb-1">Notification Preferences</h3>
            <p className="text-sm text-gray-500 mb-6">Choose how and when you want to be notified</p>

            <div className="space-y-1">
                <SettingRow
                    title="Email alerts"
                    description="Receive important alerts via email"
                    enabled={emailAlerts}
                    onChange={setEmailAlerts}
                />
                <SettingRow
                    title="Desktop notifications"
                    description="Show notifications on your desktop"
                    enabled={desktopAlerts}
                    onChange={setDesktopAlerts}
                />
                <SettingRow
                    title="Weekly digest"
                    description="Summary of your activity every week"
                    enabled={weeklyDigest}
                    onChange={setWeeklyDigest}
                />
                <SettingRow
                    title="Marketing emails"
                    description="Receive news, product tips and offers"
                    enabled={marketingEmails}
                    onChange={setMarketingEmails}
                />
            </div>
        </div>
    );
}

export default NotificationsSection
