import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { LogOut, Luggage } from 'lucide-react'
import { useAuth } from '@/context/auth-context'

function Avatar({ user, className = '' }) {
  const [broken, setBroken] = useState(false)
  const initial = (user?.name || user?.email || '?').trim().charAt(0).toUpperCase()

  if (user?.picture && !broken) {
    return (
      <img
        src={user.picture}
        alt={user.name || user.email || 'User'}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className={`rounded-full object-cover ${className}`}
      />
    )
  }

  return (
    <span
      className={`flex items-center justify-center rounded-full bg-primary/15 text-sm font-semibold text-primary ${className}`}
      aria-hidden="true"
    >
      {initial}
    </span>
  )
}

function UserMenu() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    function onPointerDown(event) {
      if (menuRef.current && !menuRef.current.contains(event.target)) setOpen(false)
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center rounded-full outline-none ring-offset-background transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      >
        <Avatar user={user} className="size-9 ring-1 ring-border" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-50 mt-2 w-60 overflow-hidden rounded-xl border border-border bg-popover p-1 text-popover-foreground shadow-lg"
        >
          <div className="flex items-center gap-3 px-3 py-3">
            <Avatar user={user} className="size-10 shrink-0 ring-1 ring-border" />
            <div className="min-w-0">
              {user?.name && (
                <p className="truncate text-sm font-semibold text-foreground">{user.name}</p>
              )}
              {user?.email && (
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              )}
            </div>
          </div>

          <div className="my-1 h-px bg-border" />

          <Link
            to="/my-trips"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-muted"
          >
            <Luggage className="size-4 text-muted-foreground" />
            My Trips
          </Link>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false)
              signOut()
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-muted"
          >
            <LogOut className="size-4 text-muted-foreground" />
            Sign out
          </button>
        </div>
      )}
    </div>
  )
}

export default UserMenu
