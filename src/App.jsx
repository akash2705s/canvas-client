import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'
import Login from './components/Login'
import ProtectedRoute from './components/ProtectedRoute'
import Listing from './pages/Listing/Listing'
import Console from './pages/Console'
import Editor from './pages/Editor/Editor'
import Scripts from './pages/Scripts/Scripts'
import Configuration from './pages/Configuration'
import Analytics from './pages/Analytics/SuperAdmin/Analytics'
import Publisher from './pages/Analytics/Publisher/Publisher'
import DSP from './pages/Analytics/DSP/DSP'
import BrandAnalytics from './pages/Analytics/Brand/BrandAnalytics'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route
          path="/listing"
          element={
            <ProtectedRoute>
              <Listing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/console"
          element={
            <ProtectedRoute>
              <Console />
            </ProtectedRoute>
          }
        />
        <Route
          path="/editor"
          element={
            <ProtectedRoute>
              <Editor />
            </ProtectedRoute>
          }
        />
        <Route
          path="/scripts"
          element={
            <ProtectedRoute>
              <Scripts />
            </ProtectedRoute>
          }
        />
        <Route
          path="/configuration"
          element={
            <ProtectedRoute>
              <Configuration />
            </ProtectedRoute>
          }
        />
        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          }
        />
        <Route
          path="/publisher"
          element={
            <ProtectedRoute>
              <Publisher />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dsp"
          element={
            <ProtectedRoute>
              <DSP />
            </ProtectedRoute>
          }
        />
        <Route
          path="/brand_analytics"
          element={
            <ProtectedRoute>
              <BrandAnalytics />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
