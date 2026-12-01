import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import Header from './Header.jsx'
import SignInDialog from './SignInDialog.jsx'
import { AuthProvider } from '@/context/AuthContext'

function AppLayout() {
  return (
    <AuthProvider>
      <Header />
      <Outlet />
      <SignInDialog />
      <Toaster position="top-right" richColors closeButton />
    </AuthProvider>
  )
}

export default AppLayout
