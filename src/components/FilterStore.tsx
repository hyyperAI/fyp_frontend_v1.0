import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react'
import { filtersApi, retryWithBackoff } from '../services/filters'

const LOCAL_STORAGE_KEY = 'vollna_filters';
const SYNC_DEBOUNCE_MS = 500;

export interface SavedFilter {
    id: string;
    name: string;
    hasNotifications: boolean;
    status: 'Active' | 'Paused' | 'Draft';
    searchKeywords: string[];
    excludeKeywords: string[];
    platforms?: string[];
    min_budget?: number;
    max_budget?: number;
    budget_type?: string;
    posted_within_hours?: number;
    client_payment_verified?: boolean;
}

interface FilterStoreValue {
    filters: SavedFilter[];
    filtersLoading: boolean;
    filtersError: string | null;
    currentFilterId: string | null;
    currentFilter: SavedFilter | null;
    searchKeywords: string[];
    excludeKeywords: string[];
    currentFilterName: string;
    fetchFilters: () => Promise<void>;
    addSearchKeyword: (keyword: string) => void;
    removeSearchKeyword: (keyword: string) => void;
    addExcludeKeyword: (keyword: string) => void;
    removeExcludeKeyword: (keyword: string) => void;
    startNewFilter: () => void;
    setCurrentFilterId: (id: string | null) => void;
    createFilter: (name: string) => Promise<void>;
    updateFilter: (id: string, updates: Partial<SavedFilter>) => Promise<void>;
    deleteFilter: (id: string) => void;
    renameFilter: (id: string, name: string) => void;
    proposalEnabled: boolean;
    proposalTemplateId: string | null;
    setProposalEnabled: (enabled: boolean) => void;
    setProposalTemplate: (templateId: string | null) => void;
    searchInTitle: boolean;
    searchInDescription: boolean;
    searchInSkills: boolean;
    highlightKeywords: boolean;
    setSearchInTitle: (value: boolean) => void;
    setSearchInDescription: (value: boolean) => void;
    setSearchInSkills: (value: boolean) => void;
    setHighlightKeywords: (value: boolean) => void;
}

const noop = () => {};
const noopAsync = async () => {};

const FilterStoreContext = createContext<FilterStoreValue>({
    filters: [],
    filtersLoading: false,
    filtersError: null,
    currentFilterId: null,
    currentFilter: null,
    searchKeywords: [],
    excludeKeywords: [],
    currentFilterName: 'New filter',
    fetchFilters: noopAsync,
    addSearchKeyword: noop,
    removeSearchKeyword: noop,
    addExcludeKeyword: noop,
    removeExcludeKeyword: noop,
    startNewFilter: noop,
    setCurrentFilterId: noop,
    createFilter: noopAsync,
    updateFilter: noopAsync,
    deleteFilter: noop,
    renameFilter: noop,
    proposalEnabled: true,
    proposalTemplateId: null,
    setProposalEnabled: noop,
    setProposalTemplate: noop,
    searchInTitle: true,
    searchInDescription: false,
    searchInSkills: true,
    highlightKeywords: true,
    setSearchInTitle: noop,
    setSearchInDescription: noop,
    setSearchInSkills: noop,
    setHighlightKeywords: noop,
});

export const useFilterStore = () => useContext(FilterStoreContext);

// Per-filter Proposal Generator state lives in a record keyed by filter id so
// every saved filter gets its own template & enabled flag. When no filter is
// active yet, writes fall back to a shared "default" scope so the UI still
// works (e.g. first-time setup before the user has saved a filter).
const DEFAULT_PROPOSAL_SCOPE = '__default__';

interface ProposalConfig {
    enabled: boolean;
    templateId: string | null;
}

const EMPTY_PROPOSAL_CONFIG: ProposalConfig = { enabled: true, templateId: null };

export function FilterStoreProvider({ children }: { children: React.ReactNode }) {
    const [filters, setFilters] = useState<SavedFilter[]>([]);
    const [filtersLoading, setFiltersLoading] = useState(false);
    const [filtersError, setFiltersError] = useState<string | null>(null);
    const [currentFilterId, setCurrentFilterId] = useState<string | null>(null);
    const [proposalConfigs, setProposalConfigs] = useState<Record<string, ProposalConfig>>({});
    const [searchInTitle, setSearchInTitle] = useState(true);
    const [searchInDescription, setSearchInDescription] = useState(false);
    const [searchInSkills, setSearchInSkills] = useState(true);
    const [highlightKeywords, setHighlightKeywords] = useState(true);

    useEffect(() => {
        const savedFilters = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (savedFilters) {
            try {
                setFilters(JSON.parse(savedFilters));
            } catch (error) {
                console.error('Error loading filters from localStorage:', error);
            }
        }
        fetchFilters();
    }, []);

    useEffect(() => {
        const syncTimeout = setTimeout(() => {
            try {
                localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filters));
            } catch (error) {
                console.error('Error saving filters to localStorage:', error);
            }
        }, SYNC_DEBOUNCE_MS);
        return () => clearTimeout(syncTimeout);
    }, [filters]);

    const fetchFilters = useCallback(async () => {
        setFiltersLoading(true);
        setFiltersError(null);
        try {
            const response = await retryWithBackoff(() => filtersApi.getFilters());
            setFilters(response.filters);
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Failed to fetch filters';
            setFiltersError(errorMessage);
            console.error('Error fetching filters:', error);
        } finally {
            setFiltersLoading(false);
        }
    }, []);

    useEffect(() => {
        const match = window.location.pathname.match(/\/dashboard\/filter\/([^/]+)/);
        if (match && match[1] && match[1] !== 'new') {
            const filterIdFromUrl = match[1];
            const filterExists = filters.some(f => f.id === filterIdFromUrl);
            if (filterExists) {
                setCurrentFilterId(filterIdFromUrl);
            }
        }
    }, [filters]);

    const proposalScopeKey = currentFilterId ?? DEFAULT_PROPOSAL_SCOPE;
    const currentProposalConfig = proposalConfigs[proposalScopeKey] ?? EMPTY_PROPOSAL_CONFIG;
    const proposalEnabled = currentProposalConfig.enabled;
    const proposalTemplateId = currentProposalConfig.templateId;

    const setProposalEnabled = useCallback((enabled: boolean) => {
        setProposalConfigs(prev => ({
            ...prev,
            [proposalScopeKey]: {
                ...(prev[proposalScopeKey] ?? EMPTY_PROPOSAL_CONFIG),
                enabled,
            },
        }));
    }, [proposalScopeKey]);

    const setProposalTemplate = useCallback((templateId: string | null) => {
        setProposalConfigs(prev => ({
            ...prev,
            [proposalScopeKey]: {
                ...(prev[proposalScopeKey] ?? EMPTY_PROPOSAL_CONFIG),
                templateId,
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

        const targetFilterId = currentFilterId;
        if (!targetFilterId) return;

        const existingFilter = filters.find(f => f.id === targetFilterId);
        if (!existingFilter) return;
        
        if (existingFilter.searchKeywords.includes(trimmed)) return;

        const newSearchKeywords = [...existingFilter.searchKeywords, trimmed];

        setFilters(prev => prev.map(f => 
            f.id === targetFilterId 
                ? { ...f, searchKeywords: newSearchKeywords }
                : f
        ));

        updateFilter(targetFilterId, { searchKeywords: newSearchKeywords });
    }, [currentFilterId, filters]);

    const removeSearchKeyword = useCallback((keyword: string) => {
        const targetFilterId = currentFilterId;
        if (!targetFilterId) return;

        const existingFilter = filters.find(f => f.id === targetFilterId);
        if (!existingFilter) return;

        const newSearchKeywords = existingFilter.searchKeywords.filter(k => k !== keyword);

        setFilters(prev => prev.map(f => 
            f.id === targetFilterId 
                ? { ...f, searchKeywords: newSearchKeywords }
                : f
        ));

        updateFilter(targetFilterId, { searchKeywords: newSearchKeywords });
    }, [currentFilterId, filters]);

    const addExcludeKeyword = useCallback((keyword: string) => {
        const trimmed = keyword.trim();
        if (!trimmed || !currentFilterId) return;

        const targetFilterId = currentFilterId;
        const existingFilter = filters.find(f => f.id === targetFilterId);
        if (!existingFilter) return;
        
        if (existingFilter.excludeKeywords.includes(trimmed)) return;

        const newExcludeKeywords = [...existingFilter.excludeKeywords, trimmed];

        setFilters(prev => prev.map(f => 
            f.id === targetFilterId 
                ? { ...f, excludeKeywords: newExcludeKeywords }
                : f
        ));

        updateFilter(targetFilterId, { excludeKeywords: newExcludeKeywords });
    }, [currentFilterId, filters]);

    const removeExcludeKeyword = useCallback((keyword: string) => {
        const targetFilterId = currentFilterId;
        if (!targetFilterId) return;

        const existingFilter = filters.find(f => f.id === targetFilterId);
        if (!existingFilter) return;

        const newExcludeKeywords = existingFilter.excludeKeywords.filter(k => k !== keyword);

        setFilters(prev => prev.map(f => 
            f.id === targetFilterId 
                ? { ...f, excludeKeywords: newExcludeKeywords }
                : f
        ));

        updateFilter(targetFilterId, { excludeKeywords: newExcludeKeywords });
    }, [currentFilterId, filters]);

    const renameFilter = useCallback((id: string, name: string) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        
        setFilters(prev => prev.map(f => (f.id === id ? { ...f, name: trimmed } : f)));
        updateFilter(id, { name: trimmed });
    }, []);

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
        filtersApi.deleteFilter(id).catch(error => {
            console.error('Failed to delete filter on server:', error);
        });
    }, []);

    const createFilter = useCallback(async (name: string): Promise<SavedFilter> => {
        const tempId = `temp_${Date.now()}`;
        const tempFilter: SavedFilter = {
            id: tempId,
            name: name.trim(),
            hasNotifications: true,
            status: 'Active',
            searchKeywords: [],
            excludeKeywords: [],
        };
        setFilters(prev => [...prev, tempFilter]);
        try {
            const created = await filtersApi.createFilter({
                user_id: '550e8400-e29b-41d4-a716-446655440000',
                filter_name: name.trim(),
                keywords: [],
                exclude_keywords: [],
                is_active: true,
                hasNotifications: true,
            });
            setFilters(prev => prev.map(f => f.id === tempId ? created : f));
            return created;
        } catch (error) {
            setFilters(prev => prev.map(f => f.id === tempId ? { ...f, id: String(Date.now()) } : f));
            console.error('Failed to create filter on server, saved locally:', error);
            return tempFilter;
        }
    }, []);

    const updateFilter = useCallback(async (id: string, updates: Partial<SavedFilter>) => {
        setFilters(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
        try {
            await filtersApi.updateFilter(id, {
                filter_name: updates.name,
                keywords: updates.searchKeywords,
                exclude_keywords: updates.excludeKeywords,
                is_active: updates.status === 'Active',
                platforms: updates.platforms,
                min_budget: updates.min_budget,
                max_budget: updates.max_budget,
                budget_type: updates.budget_type,
                posted_within_hours: updates.posted_within_hours,
                client_payment_verified: updates.client_payment_verified,
            });
        } catch (error) {
            console.error('Failed to update filter on server:', error);
        }
    }, []);

    const value = useMemo<FilterStoreValue>(() => ({
        filters,
        filtersLoading,
        filtersError,
        currentFilterId,
        currentFilter,
        searchKeywords,
        excludeKeywords,
        currentFilterName,
        fetchFilters,
        addSearchKeyword,
        removeSearchKeyword,
        addExcludeKeyword,
        removeExcludeKeyword,
        startNewFilter,
        setCurrentFilterId,
        createFilter,
        updateFilter,
        deleteFilter,
        renameFilter,
        proposalEnabled,
        proposalTemplateId,
        setProposalEnabled,
        setProposalTemplate,
        searchInTitle,
        searchInDescription,
        searchInSkills,
        highlightKeywords,
        setSearchInTitle,
        setSearchInDescription,
        setSearchInSkills,
        setHighlightKeywords,
    }), [filters, filtersLoading, filtersError, currentFilterId, currentFilter, searchKeywords, excludeKeywords, currentFilterName, fetchFilters, addSearchKeyword, removeSearchKeyword, addExcludeKeyword, removeExcludeKeyword, startNewFilter, setCurrentFilterId, createFilter, updateFilter, deleteFilter, renameFilter, proposalEnabled, proposalTemplateId, setProposalEnabled, setProposalTemplate, searchInTitle, searchInDescription, searchInSkills, highlightKeywords]);

    return (
        <FilterStoreContext.Provider value={value}>
            {children}
        </FilterStoreContext.Provider>
    );
}
