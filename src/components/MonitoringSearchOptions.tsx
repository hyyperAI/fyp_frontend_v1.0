import React from 'react'
import type { JSX } from 'react/jsx-runtime'

import MonitoringCheckbox from './MonitoringCheckbox.tsx'
import { useFilterStore } from './FilterStore.tsx'


// Component

        function MonitoringSearchOptions() {
            const {
                searchInTitle,
                searchInDescription,
                searchInSkills,
                setSearchInTitle,
                setSearchInDescription,
                setSearchInSkills,
            } = useFilterStore();
            
            return (
                <div className={"mb-4 flex flex-wrap text-sm gap-x-3 gap-y-2"}>
                    <CheckboxOption
                        id="monitoring_form_searchInTitle"
                        name="search_in_title"
                        checked={searchInTitle}
                        label={`
     Search in title
     `}
                        onChange={(e) => setSearchInTitle(e.target.checked)}
                    />
                    <CheckboxOption
                        id="monitoring_form_searchInDescription"
                        name="search_in_description"
                        checked={searchInDescription}
                        label={`
     Search in description
     `}
                        onChange={(e) => setSearchInDescription(e.target.checked)}
                    />
                    <CheckboxOption
                        id="monitoring_form_searchInSkills"
                        name="search_in_skills"
                        checked={searchInSkills}
                        label={`
     Search in skills
     `}
                        onChange={(e) => setSearchInSkills(e.target.checked)}
                    />
                </div>
            );
        }
    

// Subcomponents

        function CheckboxOption({
            id,
            name,
            checked,
            label,
            onChange
        }: {
            id: string;
            name: string;
            checked?: boolean;
            label: string;
            onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
        }) {
            return (
                <div className={"flex items-center"}>
                    <MonitoringCheckbox
                        id={id}
                        name={name}
                        checked={checked}
                        onChange={onChange}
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