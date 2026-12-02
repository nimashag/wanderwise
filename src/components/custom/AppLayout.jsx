import { Outlet, useLocation } from 'react-router-dom'
import { Toaster } from 'sonner'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import SignInDialog from './SignInDialog.jsx'
import { AuthProvider } from '@/context/AuthContext'

function AppLayout() {
  const { pathname } = useLocation()
  // The home page has a full-bleed hero that sits behind the transparent fixed
  // header. Every other route needs top padding so content clears the header.
  const isHome = pathname === '/'

  return (
    <AuthProvider>
      <Header />
      <main className={isHome ? '' : 'pt-20'}>
        <Outlet />
      </main>
      <Footer />
      <SignInDialog />
      <Toaster position="top-right" richColors closeButton />
    </AuthProvider>
  )
}

export default AppLayout
