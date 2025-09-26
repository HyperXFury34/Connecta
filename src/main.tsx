// src/main.tsx
import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'

import { ThemeProvider } from './theme/ThemeProvider'
import { I18nProvider } from './i18n/i18n'
import { AuthProvider } from './auth/AuthContext'
import { RequireCapability } from './auth/RequireCapability'
import { FeatureFlagsProvider } from './State/FeatureFlags'
import { AccountProfileProvider } from './State/AccountProfile'
import { RoleProvider } from './State/RoleContext'

import App from './App'
import Login from './pages/Login'

// Core pages
import PostJobPage from './pages/PostJob'
import PublicJobsPage from './pages/PublicJobs'
import MyJobsPage from './pages/MyJobs'
import DashboardPage from './pages/Dashboard'
import MyAccountPage from './pages/MyAccount'
import PublicProfileRouter from './public/PublicProfileRouter'
import RegisterPage from './pages/Register'
import Leads from './pages/Leads'
import Refer from './pages/Refer'
import Messaging from './pages/Messaging'

// CRM
import CRMHome from './pages/crm/CRMHome'
import CRMNetwork from './pages/crm/CRMNetwork'
import CRMInvites from './pages/crm/CRMInvites'
import CRMReferrals from './pages/crm/CRMReferrals'
import CRMMessages from './pages/crm/CRMMessages'
import CRMContacts from './pages/crm/CRMContacts'
import CRMUploadContacts from './pages/crm/CRMUploadContacts'

// Admin & Templates
import TagsAdmin from './pages/admin/TagsAdmin'
import EmailTemplates from './pages/admin/templates/EmailTemplates'
import MarketingTemplates from './pages/admin/templates/MarketingTemplates'
import PlaybookTemplates from './pages/admin/templates/PlaybookTemplates'

// Admin Docs
import LegalDocs from './pages/admin/docs/LegalDocs'
import ContactDocs from './pages/admin/docs/ContactDocs'
import Invoices from './pages/admin/docs/Invoices'
import Receipts from './pages/admin/docs/Receipts'
import Contracts from './pages/admin/docs/Contracts'
import Certifications from './pages/admin/docs/Certifications'

// Tools
import Tools from './pages/Tools'
import Inventory from './pages/tools/Inventory'
import Estimates from './pages/tools/Estimates'
import Documents from './pages/tools/Documents'
import ToolsCalendar from './pages/tools/Calendar'
import TasksPage from './pages/tools/Tasks'
import PlaybooksAdmin from './pages/tools/PlaybooksAdmin'
import PipelineAdmin from './pages/tools/PipelineAdmin'
import Listings from './pages/tools/Listings'

// Tools – Listings Admin (role-aware pages)
import ListingsAdmin from './pages/tools/admin/ListingsAdmin'
import FSBOAdmin from './pages/tools/admin/FSBOAdmin'

// Marketing
import SocialMarketing from './pages/marketing/SocialMarketing'

// Marketing – public info
const HomePage = lazy(() => import('./pages/Home'))
import HowToFSBO from './pages/guides/HowToFSBO'
import HomesNearYou from './pages/homes/HomesNearYou'
import FsboNearYou from './pages/homes/FsboNearYou'
import Favorites from './pages/homes/Favorites'

// Dev
const PostProjectDev = lazy(() => import('./pages/PostProjectDev'))

function NoAccess() { return <div className="p-8 text-red-600">No access</div> }
function NotFound() { return <div className="p-8">Not found</div> }
function RouteError() {
  return (
    <div className="p-8">
      <h1 className="text-xl font-semibold text-red-600">Something went wrong</h1>
      <p className="mt-2 text-gray-600">
        Please try navigating back to the <a className="underline" href="/">home page</a>.
      </p>
    </div>
  )
}

const router = createBrowserRouter(
  [
    // Everything under App (shell) for consistent layout
    {
      path: '/',
      element: <App />,
      errorElement: <RouteError />,
      children: [
        {
          index: true,
          element: (
            <Suspense fallback={<div className="p-8">Loading…</div>}>
              <HomePage />
            </Suspense>
          ),
        },

        // Auth & registration
        { path: 'login', element: <Login /> },
        { path: 'register', element: <RegisterPage /> },

        // Jobs
        { path: 'post-job', element: <PostJobPage /> },
        { path: 'my/jobs', element: <MyJobsPage /> },
        {
          path: 'public-jobs',
          element: (
            <RequireCapability capability="canViewPublicJobBoard">
              <PublicJobsPage />
            </RequireCapability>
          ),
        },

        // Leads & contacts
        { path: 'leads', element: <Leads /> },
        { path: 'refer', element: <Refer /> },

        // Dashboard + My Account (guarded)
        {
          path: 'dashboard',
          element: (
            <RequireCapability capability="hasProProfile">
              <DashboardPage />
            </RequireCapability>
          ),
        },
        {
          path: 'dashboard/account',
          element: (
            <RequireCapability capability="hasProProfile">
              <MyAccountPage />
            </RequireCapability>
          ),
        },

        // CRM (guarded)
        {
          path: 'crm',
          element: (
            <RequireCapability capability="hasProProfile">
              <CRMHome />
            </RequireCapability>
          ),
        },
        {
          path: 'crm/network',
          element: (
            <RequireCapability capability="hasProProfile">
              <CRMNetwork />
            </RequireCapability>
          ),
        },
        {
          path: 'crm/invites',
          element: (
            <RequireCapability capability="hasProProfile">
              <CRMInvites />
            </RequireCapability>
          ),
        },
        {
          path: 'crm/referrals',
          element: (
            <RequireCapability capability="hasProProfile">
              <CRMReferrals />
            </RequireCapability>
          ),
        },
        {
          path: 'crm/messages',
          element: (
            <RequireCapability capability="hasProProfile">
              <CRMMessages />
            </RequireCapability>
          ),
        },
        {
          path: 'crm/contacts',
          element: (
            <RequireCapability capability="hasProProfile">
              <CRMContacts />
            </RequireCapability>
          ),
        },
        {
          path: 'crm/upload-contacts',
          element: (
            <RequireCapability capability="hasProProfile">
              <CRMUploadContacts />
            </RequireCapability>
          ),
        },

        // Tools
        { path: 'tools', element: <Tools /> },
        { path: 'tools/tasks', element: <TasksPage /> },
        { path: 'tools/pipeline', element: <PipelineAdmin /> },
        { path: 'tools/playbooks', element: <PlaybooksAdmin /> },
        { path: 'tools/listings', element: <Listings /> },
        { path: 'tools/inventory', element: <Inventory /> },
        { path: 'tools/estimates', element: <Estimates /> },
        { path: 'tools/documents', element: <Documents /> },
        { path: 'tools/calendar', element: <ToolsCalendar /> },

        // Tools – Listings Admin (clean, consistent paths)
        { path: 'tools/admin/listings', element: <ListingsAdmin /> },
        { path: 'tools/admin/fsbo', element: <FSBOAdmin /> },

        // Marketing
        { path: 'marketing/messaging', element: <Messaging /> },
        { path: 'marketing/social', element: <SocialMarketing /> },

        // Public finders / guides
        { path: 'guides/how-to-fsbo', element: <HowToFSBO /> },
        { path: 'homes/near-you', element: <HomesNearYou /> },
        { path: 'homes/fsbo-near-you', element: <FsboNearYou /> },
        { path: 'homes/favorites', element: <Favorites /> },

        // Dev lazy page
        {
          path: 'post-project-dev',
          element: (
            <Suspense fallback={<div className="p-8">Loading…</div>}>
              <PostProjectDev />
            </Suspense>
          ),
        },

        { path: 'no-access', element: <NoAccess /> },
        { path: '*', element: <NotFound /> },
      ],
    },

    // Public profile (standalone)
    { path: '/p/:slug', element: <PublicProfileRouter /> },
  ],
  // @ts-expect-error react-router sets this prop
  { errorElement: <RouteError /> }
)

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error("Root element not found. Make sure your index.html has <div id='root'></div>")
}

function AppErrorBoundary({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}

createRoot(rootElement).render(
  <StrictMode>
    <ThemeProvider>
      <I18nProvider>
        <AuthProvider>
          <RoleProvider>
            <FeatureFlagsProvider>
              <AccountProfileProvider>
                <AppErrorBoundary>
                  <RouterProvider router={router} />
                </AppErrorBoundary>
              </AccountProfileProvider>
            </FeatureFlagsProvider>
          </RoleProvider>
        </AuthProvider>
      </I18nProvider>
    </ThemeProvider>
  </StrictMode>
)
