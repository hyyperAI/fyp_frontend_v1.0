import React, { createContext, useContext, useState, useCallback, useMemo } from 'react'

export interface SavedFilter {
    id: string;
    name: string;
    hasNotifications: boolean;
    status: 'Active' | 'Paused' | 'Draft';
    searchKeywords: string[];
    excludeKeywords: string[];
}

interface FilterStoreValue {
    filters: SavedFilter[];
    currentFilterId: string | null;
    currentFilter: SavedFilter | null;
    searchKeywords: string[];
    excludeKeywords: string[];
    currentFilterName: string;
    addSearchKeyword: (keyword: string) => void;
    removeSearchKeyword: (keyword: string) => void;
    addExcludeKeyword: (keyword: string) => void;
    removeExcludeKeyword: (keyword: string) => void;
    startNewFilter: () => void;
    deleteFilter: (id: string) => void;
    renameFilter: (id: string, name: string) => void;
    // Per-filter Proposal Generator state. Reads/writes scope to the currently
    // active filter so each job filter can have its own template (or none).
    // When no filter is active yet, a shared "default" scope is used so the
    // UI keeps working for first-time setup.
    proposalEnabled: boolean;
    proposalTemplate: string | null;
    setProposalEnabled: (enabled: boolean) => void;
    setProposalTemplate: (template: string | null) => void;
}

const noop = () => {};

const FilterStoreContext = createContext<FilterStoreValue>({
    filters: [],
    currentFilterId: null,
    currentFilter: null,
    searchKeywords: [],
    excludeKeywords: [],
    currentFilterName: 'New filter',
    addSearchKeyword: noop,
    removeSearchKeyword: noop,
    addExcludeKeyword: noop,
    removeExcludeKeyword: noop,
    startNewFilter: noop,
    deleteFilter: noop,
    renameFilter: noop,
    proposalEnabled: true,
    proposalTemplate: null,
    setProposalEnabled: noop,
    setProposalTemplate: noop,
});

export const useFilterStore = () => useContext(FilterStoreContext);

// Per-filter Proposal Generator state lives in a record keyed by filter id so
// every saved filter gets its own template & enabled flag. When no filter is
// active yet, writes fall back to a shared "default" scope so the UI still
// works (e.g. first-time setup before the user has saved a filter).
const DEFAULT_PROPOSAL_SCOPE = '__default__';

interface ProposalConfig {
    enabled: boolean;
    template: string | null;
}

const EMPTY_PROPOSAL_CONFIG: ProposalConfig = { enabled: true, template: null };

export function FilterStoreProvider({ children }: { children: React.ReactNode }) {
    const [filters, setFilters] = useState<SavedFilter[]>([]);
    const [currentFilterId, setCurrentFilterId] = useState<string | null>(null);
    const [proposalConfigs, setProposalConfigs] = useState<Record<string, ProposalConfig>>({});

    const proposalScopeKey = currentFilterId ?? DEFAULT_PROPOSAL_SCOPE;
    const currentProposalConfig = proposalConfigs[proposalScopeKey] ?? EMPTY_PROPOSAL_CONFIG;
    const proposalEnabled = currentProposalConfig.enabled;
    const proposalTemplate = currentProposalConfig.template;

    const setProposalEnabled = useCallback((enabled: boolean) => {
        setProposalConfigs(prev => ({
            ...prev,
            [proposalScopeKey]: {
                ...(prev[proposalScopeKey] ?? EMPTY_PROPOSAL_CONFIG),
                enabled,
            },
        }));
    }, [proposalScopeKey]);

    const setProposalTemplate = useCallback((template: string | null) => {
        setProposalConfigs(prev => ({
            ...prev,
            [proposalScopeKey]: {
                ...(prev[proposalScopeKey] ?? EMPTY_PROPOSAL_CONFIG),
                template,
            },
        }));
    }, [proposalScopeKey]);

    const currentFilter = useMemo(
        () => filters.find(f => f.id === currentFilterId) ?? null,
        [filters, currentFilterId]
    );

    const searchKeywords = currentFilter?.searchKeywords ?? [];
    const excludeKeywords = currentFilter?.excludeKeywords ?? [];
    const currentFilterName = currentFilter?.name ?? 'New filter';

    const addSearchKeyword = useCallback((keyword: string) => {
        const trimmed = keyword.trim();
        if (!trimmed) return;

        setFilters(prev => {
            // If no active filter yet, create one using the first keyword as the name
            if (!currentFilterId) {
                const newId = String(Date.now());
                const newFilter: SavedFilter = {
                    id: newId,
                    name: trimmed,
                    hasNotifications: true,
                    status: 'Active',
                    searchKeywords: [trimmed],
                    excludeKeywords: [],
                };
                setCurrentFilterId(newId);
                return [...prev, newFilter];
            }

            // Otherwise append to the existing active filter
            return prev.map(f => {
                if (f.id !== currentFilterId) return f;
                if (f.searchKeywords.includes(trimmed)) return f;
                return { ...f, searchKeywords: [...f.searchKeywords, trimmed] };
            });
        });
    }, [currentFilterId]);

    const removeSearchKeyword = useCallback((keyword: string) => {
        if (!currentFilterId) return;
        setFilters(prev => prev.map(f => {
            if (f.id !== currentFilterId) return f;
            return { ...f, searchKeywords: f.searchKeywords.filter(k => k !== keyword) };
        }));
    }, [currentFilterId]);

    const addExcludeKeyword = useCallback((keyword: string) => {
        const trimmed = keyword.trim();
        if (!trimmed || !currentFilterId) return;
        setFilters(prev => prev.map(f => {
            if (f.id !== currentFilterId) return f;
            if (f.excludeKeywords.includes(trimmed)) return f;
            return { ...f, excludeKeywords: [...f.excludeKeywords, trimmed] };
        }));
    }, [currentFilterId]);

    const removeExcludeKeyword = useCallback((keyword: string) => {
        if (!currentFilterId) return;
        setFilters(prev => prev.map(f => {
            if (f.id !== currentFilterId) return f;
            return { ...f, excludeKeywords: f.excludeKeywords.filter(k => k !== keyword) };
        }));
    }, [currentFilterId]);

    const startNewFilter = useCallback(() => {
        setCurrentFilterId(null);
    }, []);

    const deleteFilter = useCallback((id: string) => {
        setFilters(prev => prev.filter(f => f.id !== id));
        setCurrentFilterId(current => (current === id ? null : current));
        setProposalConfigs(prev => {
            if (!(id in prev)) return prev;
            const next = { ...prev };
            delete next[id];
            return next;
        });
    }, []);

    const renameFilter = useCallback((id: string, name: string) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        setFilters(prev => prev.map(f => (f.id === id ? { ...f, name: trimmed } : f)));
    }, []);

    const value = useMemo<FilterStoreValue>(() => ({
        filters,
        currentFilterId,
        currentFilter,
        searchKeywords,
        excludeKeywords,
        currentFilterName,
        addSearchKeyword,
        removeSearchKeyword,
        addExcludeKeyword,
        removeExcludeKeyword,
        startNewFilter,
        deleteFilter,
        renameFilter,
        proposalEnabled,
        proposalTemplate,
        setProposalEnabled,
        setProposalTemplate,
    }), [filters, currentFilterId, currentFilter, searchKeywords, excludeKeywords, currentFilterName, addSearchKeyword, removeSearchKeyword, addExcludeKeyword, removeExcludeKeyword, startNewFilter, deleteFilter, renameFilter, proposalEnabled, proposalTemplate, setProposalEnabled, setProposalTemplate]);

    return (
        <FilterStoreContext.Provider value={value}>
            {children}
        </FilterStoreContext.Provider>
    );
}
