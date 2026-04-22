import React from 'react'
import type { JSX } from 'react/jsx-runtime'

import MonitoringCheckbox from './MonitoringCheckbox.tsx'


// Component

        function MonitoringSearchOptions() {
            return (
                <div className={"mb-4 flex flex-wrap text-sm gap-x-3 gap-y-2"}>
                    <CheckboxOption
                        id="monitoring_form_searchInTitle"
                        name="search_in_title"
                        checked={true}
                        label={`
     Search in title
     `}
                    />
                    <CheckboxOption
                        id="monitoring_form_searchInDescription"
                        name="search_in_description"
                        label={`
     Search in description
     `}
                    />
                    <CheckboxOption
                        id="monitoring_form_searchInSkills"
                        name="search_in_skills"
                        checked={true}
                        label={`
     Search in skills
     `}
                    />
                </div>
            );
        }
    

// Subcomponents

        function CheckboxOption({
            id,
            name,
            checked,
            label
        }: {
            id: string;
            name: string;
            checked?: boolean;
            label: string;
        }) {
            return (
                <div className={"flex items-center"}>
                    <MonitoringCheckbox
                        id={id}
                        name={name}
                        {...(checked ? { checked: true } : {})}
                    />
                    <label
                        className={"text-gray-900 ms-1.5 dark:text-gray-400 cursor-pointer"}
                        htmlFor={id}
                    >
                        {label}
                    </label>
                </div>
            );
        }
    

export default MonitoringSearchOptions
