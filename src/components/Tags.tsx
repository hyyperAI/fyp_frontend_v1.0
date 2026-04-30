import React, { useRef, KeyboardEvent } from 'react'
import type { JSX } from 'react/jsx-runtime'

import { useFilterStore } from './FilterStore.tsx'


// Component

function Tags({
    className,
    dataId
}: {
    className: string;
    dataId: string;
}) {
    const {
        searchKeywords,
        excludeKeywords,
        addSearchKeyword,
        removeSearchKeyword,
        addExcludeKeyword,
        removeExcludeKeyword,
    } = useFilterStore();

    const isExclude = String(dataId) === '1';
    const labels = isExclude ? excludeKeywords : searchKeywords;

    const handleAddTag = (value: string) => {
        const trimmedValue = value.trim();
        if (!trimmedValue) return;
        if (isExclude) {
            addExcludeKeyword(trimmedValue);
        } else {
            addSearchKeyword(trimmedValue);
        }
    };

    const handleRemoveTag = (labelToRemove: string) => {
        if (isExclude) {
            removeExcludeKeyword(labelToRemove);
        } else {
            removeSearchKeyword(labelToRemove);
        }
    };

    const inputRef = useRef<HTMLSpanElement>(null);

    const handleKeyDown = (e: KeyboardEvent<HTMLSpanElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const target = e.currentTarget;
            const value = target.textContent || '';
            handleAddTag(value);
            target.textContent = '';
        }
    };

    return (
        <div className={className} tabIndex={-1}>
            {labels.map((label) => (
                <TagItem
                    key={label}
                    label={label}
                    onRemove={() => handleRemoveTag(label)}
                />
            ))}
            <span
                ref={inputRef}
                contentEditable={true}
                tabIndex={0}
                className={"tagify__input form-control form-control-xs m-0"}
                role={"textbox"}
                onKeyDown={handleKeyDown}
                style={{ minWidth: '60px', outline: 'none' }}
            />
        </div>
    );
}


// Subcomponents

function TagItem({ label, onRemove }: { label: string; onRemove: () => void }) {
    return (
        <div
            title={label}
            contentEditable={false}
            tabIndex={-1}
            className={"tagify__tag tagify--noAnim"}
        >
            <button
                title={"Remove tag"}
                tabIndex={-1}
                className={"tagify__tag__removeBtn"}
                role={"button"}
                onClick={onRemove}
                style={{ cursor: 'pointer', background: 'none', border: 'none', padding: 0 }}
                type="button"
            >
                ×
            </button>
            <div>
                <span
                    className={"tagify__tag-text flex items-center"}
                >
                    {label}
                </span>
            </div>
        </div>
    );
}


export default Tags