import { Outlet } from 'react-router-dom'
import { Toaster } from 'sonner'
import Header from './Header.jsx'

function AppLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Toaster position="top-right" richColors closeButton />
    </>
  )
}

export default AppLayout
