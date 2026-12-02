import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuth } from '@/context/auth-context'
import UserMenu from './UserMenu.jsx'

function Header() {
  const { isSignedIn, requestSignIn } = useAuth()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // The home page opens on a dark hero image, so the unscrolled header uses
  // light text. The planning pages (create / view / my trips) open on a light
  // washed background, so there the unscrolled header needs dark text.
  const hasDarkHero = pathname === '/'
  // "Light top" = dark text needed at the top of the page.
  const lightTop = !hasDarkHero

  // Over the hero (top of page) the bar is fully transparent. After scrolling
  // it becomes a slim frosted bar with normal text.
  const navLinkColor = scrolled || lightTop
    ? 'text-muted-foreground hover:bg-muted hover:text-foreground'
    : 'text-white/80 hover:bg-white/15 hover:text-white'

  // Dark text applies after scroll, or on light-top pages even before scroll.
  const darkText = scrolled || lightTop

  return (
    <header
      className={`fixed top-0 z-50 w-full transition-all duration-500 ${
        scrolled
          ? 'border-b border-border/60 bg-background/80 backdrop-blur-xl shadow-sm'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div
        className={`mx-auto flex max-w-7xl items-center justify-between px-4 transition-all duration-500 sm:px-6 lg:px-8 ${
          scrolled ? 'h-16' : 'h-20'
        }`}
      >
        <Link to="/" className="flex items-center gap-2.5" aria-label="WanderWise home">
          <img src="/logo.png" alt="" className="size-10 rounded-xl object-contain" />
          <span
            className={`font-serif text-2xl font-semibold tracking-tight transition-colors ${
              darkText ? 'text-foreground' : 'text-white'
            }`}
          >
            Wander<span className="text-gold">wise</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3" aria-label="Main navigation">
          <Link
            to="/create-trip"
            className={`hidden rounded-full px-4 py-2 text-sm font-medium transition-colors sm:inline-flex ${navLinkColor}`}
          >
            Plan a trip
          </Link>
          {isSignedIn && (
            <Link
              to="/my-trips"
              className={`hidden rounded-full px-4 py-2 text-sm font-medium transition-colors sm:inline-flex ${navLinkColor}`}
            >
              My Trips
            </Link>
          )}
          {isSignedIn ? (
            <UserMenu />
          ) : (
            <Button
              size="sm"
              className={`rounded-full px-5 transition-colors ${
                darkText
                  ? 'bg-primary text-primary-foreground hover:bg-primary/85'
                  : 'bg-gold text-accent-foreground hover:bg-gold/90'
              }`}
              onClick={() => requestSignIn()}
            >
              Sign in
            </Button>
          )}
        </nav>
      </div>
    </header>
  )
}

export default Header
