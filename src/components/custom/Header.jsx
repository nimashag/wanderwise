import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth-context'
import UserMenu from './UserMenu.jsx'

function Header() {
  const { isSignedIn, requestSignIn } = useAuth()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3" aria-label="WanderWise home">
          <img src="/logo.png" alt="" className="size-16 rounded-xl object-contain" />
          <span className="bg-gradient-to-r from-blue-700 via-cyan-600 to-teal-500 bg-clip-text text-xl font-bold tracking-tight text-transparent sm:text-2xl">
            WanderWise
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main navigation">
          <Link
            to="/create-trip"
            className="hidden rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
          >
            Plan a trip
          </Link>
          {isSignedIn && (
            <Link
              to="/my-trips"
              className="hidden rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:inline-flex"
            >
              My Trips
            </Link>
          )}
          {isSignedIn ? (
            <UserMenu />
          ) : (
            <Button size="sm" className="rounded-full px-5" onClick={() => requestSignIn()}>
              Sign in
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header
