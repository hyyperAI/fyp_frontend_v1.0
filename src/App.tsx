import React from 'react'
import type { JSX } from 'react/jsx-runtime'

import Img from './components/Img.tsx'
import Abstract_angular_shape from './components/icons/Abstract_angular_shape.tsx'
import Briefcase_with_flame_emblem from './components/icons/Briefcase_with_flame_emblem.tsx'
import FooterBar from './components/FooterBar.tsx'
import SwSiBadgeDivider from './components/SwSiBadgeDivider.tsx'
import CrispClient from './components/CrispClient.tsx'
import TopNavigation from './components/TopNavigation.tsx'
import ProjectsLayout from './components/ProjectsLayout.tsx'
import FiltersPage from './components/FiltersPage.tsx'
import SavedProjectsPage from './components/SavedProjectsPage.tsx'
import NotificationsPage from './components/NotificationsPage.tsx'
import ProposalGeneratorPage from './components/ProposalGeneratorPage.tsx'
import NewProposalTemplatePage from './components/NewProposalTemplatePage.tsx'
import SettingsPage from './components/settings/SettingsPage.tsx'
import EmailSetupPage from './components/EmailSetupPage.tsx'
import DiscordSetupPage from './components/DiscordSetupPage.tsx'
import MainPage from './components/MainPage.tsx'
import { FilterStoreProvider } from './components/FilterStore.tsx'
import { JobStoreProvider } from './components/JobStore.tsx'
import { UpworkStoreProvider } from './components/UpworkStore.tsx'
import { TemplateStoreProvider } from './components/TemplateStore.tsx'
import { JobStatusStoreProvider } from './components/JobStatusStore.tsx'
import { NotificationStoreProvider } from './components/NotificationStore.tsx'
import { SavedProjectStoreProvider } from './components/SavedProjectStore.tsx'
import { SavedFilterProjectsProvider } from './components/SavedFilterProjectStore.tsx'
import { Toaster } from 'sonner'

import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';

function AppContent() {
    const location = useLocation();
    const isSavedProjectsPage = location.pathname === '/filters/saved' || location.pathname === '/dashboard/filters/saved';
    const isFiltersPage = !isSavedProjectsPage && (location.pathname === '/filters' || location.pathname === '/dashboard/filters');
    const isFilterDetailPage = /^\/dashboard\/filter\/[^/]+$/.test(location.pathname) || /^\/filter\/[^/]+$/.test(location.pathname);
    const isNotificationsPage = location.pathname === '/notifications' || location.pathname === '/dashboard/notifications';
    const isProposalGeneratorPage = location.pathname === '/proposal-generator' || location.pathname === '/dashboard/proposal-generator';
    const isNewProposalTemplatePage = location.pathname === '/proposal-generator/new' || location.pathname === '/dashboard/proposal-generator/new';
    const isSettingsPage = location.pathname === '/settings' || location.pathname === '/dashboard/settings';
    const isEmailSetupPage = location.pathname === '/setup/email' || location.pathname === '/dashboard/setup/email';
    const isDiscordSetupPage = location.pathname === '/setup/discord' || location.pathname === '/dashboard/setup/discord';
    const isMainPage = location.pathname === '/main' || location.pathname === '/dashboard/main';
    
    // Check for proposal detail page (e.g., /proposal-generator/uuid)
    const isProposalDetailPage = /^\/proposal-generator\/[^/]+$/.test(location.pathname) && !location.pathname.endsWith('/proposal-generator/new');
    const proposalDetailMatch = location.pathname.match(/^\/proposal-generator\/([^/]+)$/);
    const proposalId = proposalDetailMatch ? proposalDetailMatch[1] : null;

    const renderMainContent = () => {
        if (isMainPage) return <MainPage />;
        if (isSavedProjectsPage) return <SavedProjectsPage />;
        if (isFiltersPage) return <FiltersPage />;
        if (isNotificationsPage) return <NotificationsPage />;
        if (isProposalDetailPage) return <NewProposalTemplatePage proposalId={proposalId} />;
        if (isNewProposalTemplatePage) return <NewProposalTemplatePage proposalId={null} />;
        if (isProposalGeneratorPage) return <ProposalGeneratorPage />;
        if (isSettingsPage) return <SettingsPage />;
        if (isEmailSetupPage) return <EmailSetupPage />;
        if (isDiscordSetupPage) return <DiscordSetupPage />;
        if (isFilterDetailPage) return <ProjectsLayout />;
        return <ProjectsLayout />;
    };

    return (
        <body className={"flex flex-col h-full min-h-full bg-white dark:bg-gray-950"}>
        <plasmo-csui id={"plasmo-inspector"}>
        <template shadowrootmode={"open"}>
        <div id={"plasmo-shadow-container"} style={{zIndex:"2147483647", position:"relative"}}>
        <div id={"plasmo-overlay-0"} className={"plasmo-csui-container"} style={{display:"flex", position:"absolute", top:"0px", left:"0px"}}></div>
        </div>
        </template>
        </plasmo-csui>
        <div id={"app"} className={"flex flex-col h-full min-h-full relative"}>
        <div id={"menu-overlay"} className={"fixed inset-0 bg-black opacity-50 hidden z-40 sf-hidden"}></div>
        <header className={"flex flex-wrap sm:justify-start sm:flex-nowrap w-full text-sm bg-white dark:bg-gray-950"}>

                <TopNavigation teamName="Usman team" />

        </header>

                {renderMainContent()}

        <FooterBar />
        </div>
        <div className={"PostHogSurvey-019666b6-dd0a-0000-6071-11b40f06f63c"} style={{"--ph-survey-font-family":"system-ui,BlinkMacSystemFont,\"Inter\",\"Segoe UI\",\"Roboto\",Helvetica,Arial,sans-serif,\"Apple Color Emoji\",\"Segoe UI Emoji\",\"Segoe UI Symbol\"", "--ph-survey-box-padding":"20px 24px", "--ph-survey-max-width":"300px", "--ph-survey-z-index":"2147483645", "--ph-survey-border-color":"#c9c6c6", "--ph-survey-border-bottom":"none", "--ph-survey-border-radius":"10px 10px 0 0", "--ph-survey-background-color":"#eeeded", "--ph-survey-box-shadow":"0 4px 12px rgba(0,0,0,0.15)", "--ph-survey-disabled-button-opacity":"0.6", "--ph-survey-submit-button-color":"black", "--ph-survey-submit-button-text-color":"white", "--ph-survey-rating-bg-color":"white", "--ph-survey-rating-active-bg-color":"black", "--ph-survey-rating-active-text-color":"white", "--ph-survey-text-primary-color":"#020617", "--ph-survey-text-subtle-color":"#939393", "--ph-widget-color":"black", "--ph-widget-text-color":"white", "--ph-widget-z-index":"2147483645", "--ph-survey-input-background":"white", "--ph-survey-input-text-color":"#020617", "--ph-survey-rating-text-color":"#020617", "--ph-survey-scrollbar-thumb-color":"var(--ph-survey-border-color)", "--ph-survey-scrollbar-track-color":"var(--ph-survey-background-color)", "--ph-survey-outline-color":"rgba(59,130,246,0.8)"}}>
        <template shadowrootmode={"open"}></template>
        </div>
        <div id={"hs-modal-upgrade-to-agency"} className={"hs-overlay hidden size-full fixed top-0 start-0 z-80 overflow-x-hidden overflow-y-auto sf-hidden"}></div>
        <div></div>
        <div id={"ftl-gmail-sidebar"} style={{display:"none"}}></div>
        <div id={"sw-si-extension-host"}>
        <template shadowrootmode={"open"}>
        <iframe id={"sw-si-extension"} sandbox={"allow-popups allow-top-navigation-by-user-activation"} src="/frames/8ed786b7-d291-42b3-aabf-cfa60d64d032/index.html"></iframe>
        <div id={"sw-si-badge"} style={{top:"805px"}}>
        <div style={{width:"24px", height:"22px", display:"flex"}}>
        <Briefcase_with_flame_emblem />
        </div>
        <div id={"sw-si-badge-drag-container"}>
        <SwSiBadgeDivider />
        <Img id="1" />
        </div>
        </div>
        </template>
        </div>
        <div></div>
        <div id={"my-extension-root"} className={"my-extension-root"} style={{width:"100vw", height:"1px", position:"fixed", top:"0px", left:"0px", zIndex:"2147483641", display:"none"}}></div>
        <div id={"give-freely-root-mbnbehikldjhnfehhnaidhjhoofhpehk"} className={"give-freely-root"} style={{display:"block"}}>
        <template shadowrootmode={"open"}>
        <div>
        <div className={"gf-app"}></div>
        </div>
        </template>
        </div>
        <veepn-lock-screen>
        <template shadowrootmode={"open"}></template>
        </veepn-lock-screen>
        <CrispClient />
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        <div></div>
        </body>
    );
}

function App() {
    const defaultRoute = "/main";

    return (
        <Router>
            <FilterStoreProvider>
                <JobStoreProvider>
                    <UpworkStoreProvider>
                        <TemplateStoreProvider>
                            <JobStatusStoreProvider>
                                <NotificationStoreProvider>
                                    <SavedProjectStoreProvider>
                                        <SavedFilterProjectsProvider>
                                    <Toaster position="top-center" richColors />
                                    <Routes>
                                        {defaultRoute !== '/' && <Route path="/" element={<Navigate to={defaultRoute} replace />} />}
                                        <Route path="*" element={<AppContent />} />
                                    </Routes>
                                        </SavedFilterProjectsProvider>
                                    </SavedProjectStoreProvider>
                                </NotificationStoreProvider>
                            </JobStatusStoreProvider>
                        </TemplateStoreProvider>
                    </UpworkStoreProvider>
                </JobStoreProvider>
            </FilterStoreProvider>
        </Router>
    );
}

export default App
