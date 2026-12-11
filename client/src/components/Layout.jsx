// Shared page frame: header with navigation, the current page's content, and a footer.
// <Outlet /> is where React Router renders the page that matches the URL. Pages are
// loaded on demand (see App.jsx), so <Suspense> shows a placeholder while a page's
// code downloads, without hiding the header or footer.
import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import NavBar from './NavBar.jsx'
import Footer from './Footer.jsx'

function Layout() {
  return (
    <div className="site">
      <NavBar />
      <main className="page">
        <Suspense fallback={<p className="status page-loading">Loading…</p>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

export default Layout
