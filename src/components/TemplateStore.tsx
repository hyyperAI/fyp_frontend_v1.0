import React, {
    createContext,
    useContext,
    useState,
    useCallback,
    useEffect,
} from 'react'
import { toast } from 'sonner'
import { templatesApi } from '../services/templates'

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
    clientQuestionsEnabled: boolean
    clientQuestionsPrompt: string
    targetedAnswers: Array<{ id: string; question: string; answer: string }>
    additionalContextEnabled: boolean
    additionalContext: string
    templateStructureEnabled: boolean
    templateStructureContent: string
    abTestingEnabled: boolean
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
    isLoading: boolean
    error: string | null
    saveTemplate: (template: ProposalTemplate) => Promise<void>
    createProposal: () => Promise<ProposalTemplate>
    deleteTemplate: (id: string) => Promise<void>
    duplicateTemplate: (id: string) => Promise<ProposalTemplate | null>
    getTemplate: (id: string) => ProposalTemplate | null
    refreshTemplates: () => Promise<void>
}

const noop = () => {}
const noopAsync = async () => {}

const TemplateStoreContext = createContext<TemplateStoreValue>({
    templates: [],
    isLoading: true,
    error: null,
    saveTemplate: noopAsync,
    createProposal: async () => { throw new Error('Not initialized') },
    deleteTemplate: noopAsync,
    duplicateTemplate: async () => null,
    getTemplate: () => null,
    refreshTemplates: noopAsync,
})

export const useTemplateStore = () => useContext(TemplateStoreContext)

export function TemplateStoreProvider({ children }: { children: React.ReactNode }) {
    const [templates, setTemplates] = useState<ProposalTemplate[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    // Initialize: Fetch from API on mount, fallback to localStorage
    useEffect(() => {
        const loadTemplates = async () => {
            try {
                // Try to fetch from API
                const apiTemplates = await templatesApi.getTemplates()
                setTemplates(apiTemplates)
                // Sync to localStorage
                writeToStorage(apiTemplates)
                setError(null)
            } catch (err) {
                console.error('Failed to fetch templates from API, using localStorage:', err)
                // Fallback to localStorage
                const localTemplates = readFromStorage()
                setTemplates(localTemplates)
                setError('Using offline data')
            } finally {
                setIsLoading(false)
            }
        }

        loadTemplates()
    }, [])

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

    const refreshTemplates = useCallback(async () => {
        setIsLoading(true)
        try {
            const apiTemplates = await templatesApi.getTemplates()
            setTemplates(apiTemplates)
            writeToStorage(apiTemplates)
            setError(null)
        } catch (err) {
            console.error('Failed to refresh templates from API:', err)
            setError('Failed to refresh from server')
        } finally {
            setIsLoading(false)
        }
    }, [])

    const createProposal = useCallback(async (): Promise<ProposalTemplate> => {
        try {
            // Create empty proposal in backend
            const emptyProposal: ProposalTemplate = {
                id: '',
                title: 'Untitled Template',
                createdBy: '',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
                selectedProfileId: null,
                profileName: null,
                profileSubtitle: null,
                selectedFilterId: null,
                filterName: 'Untitled',
                hourlyRate: '',
                rateIncreaseFrequency: 'Never',
                priceMode: 'fixed',
                projectPrice: '',
                useHigherOfBoth: false,
                minBudget: '',
                bidPercentage: '100',
                aiPrompt: '',
                hasAIInstructions: false,
                clientQuestionsEnabled: false,
                clientQuestionsPrompt: '',
                targetedAnswers: [],
                additionalContextEnabled: false,
                additionalContext: '',
                templateStructureEnabled: false,
                templateStructureContent: '',
                abTestingEnabled: false,
                selectedModelId: 'gpt-4',
                selectedModelName: 'GPT-4',
                temperature: 0.7,
            }
            
            const created = await templatesApi.createTemplate(emptyProposal)
            
            // Add to local state
            setTemplates(prev => {
                const next = [created, ...prev]
                writeToStorage(next)
                return next
            })
            
            toast.success('Proposal created')
            return created
        } catch (err) {
            console.error('Failed to create proposal:', err)
            toast.error('Failed to create proposal')
            throw err
        }
    }, [])

    const saveTemplate = useCallback(async (template: ProposalTemplate) => {
        try {
            // Always update via PUT since we create first via createProposal
            const savedTemplate = await templatesApi.updateTemplate(template.id, template)
            
            // Update local state with API response
            setTemplates(prev => {
                const idx = prev.findIndex(t => t.id === savedTemplate.id)
                if (idx === -1) return [savedTemplate, ...prev]
                const next = [...prev]
                next[idx] = savedTemplate
                return next
            })
            
            // Sync to localStorage
            setTemplates(current => {
                writeToStorage(current)
                return current
            })
            
            toast.success('Template saved successfully')
        } catch (err) {
            console.error('API save failed, saving locally:', err)
            
            // Fallback: Save to localStorage only
            setTemplates(prev => {
                const idx = prev.findIndex(t => t.id === template.id)
                let next: ProposalTemplate[]
                if (idx === -1) {
                    next = [template, ...prev]
                } else {
                    next = [...prev]
                    next[idx] = template
                }
                writeToStorage(next)
                toast.success('Template saved locally (offline)')
                return next
            })
        }
    }, [])

    const deleteTemplate = useCallback(async (id: string) => {
        try {
            // Delete from API
            await templatesApi.deleteTemplate(id)
            
            // Update local state
            setTemplates(prev => {
                const next = prev.filter(t => t.id !== id)
                writeToStorage(next)
                return next
            })
            
            toast.success('Template deleted')
        } catch (err) {
            console.error('API delete failed, deleting locally:', err)
            
            // Fallback: Delete from localStorage only
            setTemplates(prev => {
                const next = prev.filter(t => t.id !== id)
                writeToStorage(next)
                return next
            })
            
            toast.warning('Template deleted locally (offline)')
        }
    }, [])

    const duplicateTemplate = useCallback(
        async (id: string): Promise<ProposalTemplate | null> => {
            try {
                // Find source template
                const source = templates.find(t => t.id === id)
                if (!source) return null
                
                // Create duplicated template with new ID
                const duplicatedTemplate: ProposalTemplate = {
                    ...source,
                    id: generateTemplateId(),
                    title: `${source.title} (copy)`,
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                }
                
                // Save to API
                const savedTemplate = await templatesApi.createTemplate(duplicatedTemplate)
                
                // Update local state
                setTemplates(prev => {
                    const next = [savedTemplate, ...prev]
                    writeToStorage(next)
                    return next
                })
                
                toast.success('Template duplicated')
                return savedTemplate
            } catch (err) {
                console.error('API duplicate failed, duplicating locally:', err)
                
                // Fallback: Duplicate in localStorage only
                let copy: ProposalTemplate | null = null
                setTemplates(prev => {
                    const source = prev.find(t => t.id === id)
                    if (!source) return prev
                    
                    copy = {
                        ...source,
                        id: generateTemplateId(),
                        title: `${source.title} (copy)`,
                        createdAt: new Date().toISOString(),
                        updatedAt: new Date().toISOString(),
                    }
                    const next = [copy, ...prev]
                    writeToStorage(next)
                    return next
                })
                
                toast.success('Template duplicated locally (offline)')
                return copy
            }
        },
        [templates],
    )

    const getTemplate = useCallback(
        (id: string): ProposalTemplate | null => {
            return templates.find(t => t.id === id) ?? null
        },
        [templates],
    )

    return (
        <TemplateStoreContext.Provider
            value={{
                templates,
                isLoading,
                error,
                saveTemplate,
                createProposal,
                deleteTemplate,
                duplicateTemplate,
                getTemplate,
                refreshTemplates,
            }}
        >
            {children}
        </TemplateStoreContext.Provider>
    )
}

export function generateTemplateId(): string {
    // Prototype-quality id. Good enough for client-only storage.
    return `tpl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`
}
