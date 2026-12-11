// Route table for the site. Every page renders inside the shared Layout
// (header, navigation, footer); unknown URLs fall through to NotFound.
//
// Performance: Home, Projects and Education are in the main JavaScript bundle (they
// are the pages people land on, and Projects/Education must fetch data straight away).
// The other pages are code-split with React.lazy, so their code is only downloaded
// the first time they are visited (Layout shows a placeholder meanwhile).
// Measured with Lighthouse: lazy-loading Projects/Education too delayed their
// Largest Contentful Paint by an extra request, so they stay in the main bundle.
import { lazy } from 'react'
import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import Projects from './pages/Projects.jsx'
import Education from './pages/Education.jsx'

const About = lazy(() => import('./pages/About.jsx'))
const Services = lazy(() => import('./pages/Services.jsx'))
const Contact = lazy(() => import('./pages/Contact.jsx'))
const SignIn = lazy(() => import('./pages/SignIn.jsx'))
const SignUp = lazy(() => import('./pages/SignUp.jsx'))
const Messages = lazy(() => import('./pages/Messages.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="projects" element={<Projects />} />
        <Route path="education" element={<Education />} />
        <Route path="services" element={<Services />} />
        <Route path="contact" element={<Contact />} />
        <Route path="signin" element={<SignIn />} />
        <Route path="signup" element={<SignUp />} />
        <Route
          path="messages"
          element={
            <ProtectedRoute>
              <Messages />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
