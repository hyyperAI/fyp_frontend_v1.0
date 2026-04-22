import React, {
    createContext,
    useContext,
    useState,
    useCallback,
    useEffect,
} from 'react'

// Shape of a saved proposal template. Kept in sync with the editor's
// TemplateState in NewProposalTemplatePage but duplicated here so the
// list page and the editor can share the persisted record.

export type PriceMode = 'fixed' | 'by-job-terms'

export interface ProposalTemplate {
    id: string
    title: string
    createdBy: string
    createdAt: string
    updatedAt: string
    // Proposal Sender
    selectedProfileId: string | null
    profileName: string | null
    profileSubtitle: string | null
    // Job Terms
    hourlyRate: string
    rateIncreaseFrequency: string
    priceMode: PriceMode
    projectPrice: string
    useHigherOfBoth: boolean
    minBudget: string
    bidPercentage: string
    // AI Writer
    aiPrompt: string
    hasAIInstructions: boolean
    // AI Settings
    selectedModelId: string
    selectedModelName: string
    temperature: number
    // Filter association
    selectedFilterId: string | null
    filterName: string
}

const STORAGE_KEY = 'vollna.proposalTemplates.v1'

const readFromStorage = (): ProposalTemplate[] => {
    if (typeof window === 'undefined') return []
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return []
        const parsed = JSON.parse(raw)
        if (Array.isArray(parsed)) return parsed as ProposalTemplate[]
    } catch {
        /* ignore */
    }
    return []
}

const writeToStorage = (templates: ProposalTemplate[]) => {
    if (typeof window === 'undefined') return
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(templates))
    } catch {
        /* ignore quota errors */
    }
}

interface TemplateStoreValue {
    templates: ProposalTemplate[]
    saveTemplate: (template: ProposalTemplate) => void
    deleteTemplate: (id: string) => void
    duplicateTemplate: (id: string) => ProposalTemplate | null
    getTemplate: (id: string) => ProposalTemplate | null
}

const noop = () => {}

const TemplateStoreContext = createContext<TemplateStoreValue>({
    templates: [],
    saveTemplate: noop,
    deleteTemplate: noop,
    duplicateTemplate: () => null,
    getTemplate: () => null,
})

export const useTemplateStore = () => useContext(TemplateStoreContext)

export function TemplateStoreProvider({ children }: { children: React.ReactNode }) {
    const [templates, setTemplates] = useState<ProposalTemplate[]>(readFromStorage)

    // Keep localStorage in sync so the list page survives refresh and so
    // multi-tab workflows (e.g. editor open in one tab) stay consistent.
    useEffect(() => {
        writeToStorage(templates)
    }, [templates])

    useEffect(() => {
        if (typeof window === 'undefined') return
        const handleStorage = (event: StorageEvent) => {
            if (event.key !== STORAGE_KEY) return
            setTemplates(readFromStorage())
        }
        window.addEventListener('storage', handleStorage)
        return () => window.removeEventListener('storage', handleStorage)
    }, [])

    const saveTemplate = useCallback((template: ProposalTemplate) => {
        setTemplates((prev) => {
            const idx = prev.findIndex((t) => t.id === template.id)
            if (idx === -1) return [template, ...prev]
            const next = [...prev]
            next[idx] = template
            return next
        })
    }, [])

    const deleteTemplate = useCallback((id: string) => {
        setTemplates((prev) => prev.filter((t) => t.id !== id))
    }, [])

    const duplicateTemplate = useCallback(
        (id: string): ProposalTemplate | null => {
            let copy: ProposalTemplate | null = null
            setTemplates((prev) => {
                const source = prev.find((t) => t.id === id)
                if (!source) return prev
                copy = {
                    ...source,
                    id: generateTemplateId(),
                    title: `${source.title} (copy)`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                }
                return [copy, ...prev]
            })
            return copy
        },
        [],
    )

    const getTemplate = useCallback(
        (id: string): ProposalTemplate | null => {
            return templates.find((t) => t.id === id) ?? null
        },
        [templates],
    )

    return (
        <TemplateStoreContext.Provider
            value={{ templates, saveTemplate, deleteTemplate, duplicateTemplate, getTemplate }}
        >
            {children}
        </TemplateStoreContext.Provider>
    )
}

export function generateTemplateId(): string {
    // Prototype-quality id. Good enough for client-only storage.
    return `tpl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
