import React, { Suspense, lazy } from 'react'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Dashboard from './components/dashboard/Dashboard.jsx'
import CollegeList from './components/colleges/CollegeList.jsx'
import ComparePage from './components/compare/ComparePage.jsx'
import Timeline from './components/timeline/Timeline.jsx'
import OffersPage from './components/offers/OffersPage.jsx'
import RecommendersPage from './components/recommenders/RecommendersPage.jsx'
import SummaryPage from './components/summary/SummaryPage.jsx'
import ImportPage from './components/import/ImportPage.jsx'
import MorePage from './components/layout/MorePage.jsx'
import PrivacyPage from './components/layout/PrivacyPage.jsx'
import TermsPage from './components/layout/TermsPage.jsx'
import ProfilePage from './components/profile/ProfilePage.jsx'
import SettingsPage from './components/settings/SettingsPage.jsx'
import ScholarshipList from './components/scholarships/ScholarshipList.jsx'
import ErrorBoundary from './components/shared/ErrorBoundary.jsx'

// These two bring in the notes editor, which is most of the app's size
const CollegePage = lazy(() => import('./components/colleges/CollegePage.jsx'))
const ScholarshipPage = lazy(() => import('./components/scholarships/ScholarshipPage.jsx'))

export default function App() {
  const { pathname } = useLocation()
  return (
    <Layout>
      <ErrorBoundary key={pathname}>
        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/colleges" element={<CollegeList />} />
            <Route path="/colleges/:id" element={<CollegePage />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/scholarships" element={<ScholarshipList />} />
            <Route path="/scholarships/:id" element={<ScholarshipPage />} />
            <Route path="/offers" element={<OffersPage />} />
            <Route path="/recommenders" element={<RecommendersPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/more" element={<MorePage />} />
            <Route path="/summary" element={<SummaryPage />} />
            <Route path="/import" element={<ImportPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            {/* Where Settings used to be, for old bookmarks */}
            <Route path="/backup" element={<Navigate to="/settings" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </Layout>
  )
}
