import React from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Dashboard from './components/dashboard/Dashboard.jsx'
import CollegeList from './components/colleges/CollegeList.jsx'
import CollegePage from './components/colleges/CollegePage.jsx'
import ComparePage from './components/compare/ComparePage.jsx'
import Timeline from './components/timeline/Timeline.jsx'
import BackupPage from './components/backup/BackupPage.jsx'
import ScholarshipList from './components/scholarships/ScholarshipList.jsx'
import ScholarshipPage from './components/scholarships/ScholarshipPage.jsx'

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/colleges" element={<CollegeList />} />
        <Route path="/colleges/:id" element={<CollegePage />} />
        <Route path="/compare" element={<ComparePage />} />
        <Route path="/timeline" element={<Timeline />} />
        <Route path="/scholarships" element={<ScholarshipList />} />
        <Route path="/scholarships/:id" element={<ScholarshipPage />} />
        <Route path="/backup" element={<BackupPage />} />
      </Routes>
    </Layout>
  )
}
