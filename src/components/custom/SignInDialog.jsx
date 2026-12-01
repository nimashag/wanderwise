import { FcGoogle } from 'react-icons/fc'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useAuth } from '@/context/auth-context'

// Shared sign-in dialog. Visibility and the Google login action are driven by
// AuthContext, so any part of the app can trigger it via requestSignIn().
function SignInDialog() {
  const { dialogOpen, setDialogOpen, login, isSigningIn } = useAuth()

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogContent className="gap-6 rounded-3xl border border-border bg-background p-8 shadow-2xl sm:max-w-[448px]">
        <DialogHeader className="items-center gap-3 text-center">
          <img src="/logo.png" alt="WanderWise" className="mb-1 h-14 w-14 rounded-2xl object-cover" />
          <DialogTitle className="text-2xl font-normal tracking-tight">Sign in</DialogTitle>
          <DialogDescription className="text-[15px] leading-6">
            Continue to <span className="font-medium text-foreground">WanderWise</span> to plan and save your trips.
          </DialogDescription>
        </DialogHeader>
        <Button
          onClick={login}
          disabled={isSigningIn}
          variant="outline"
          className="h-12 w-full justify-center gap-3 rounded-full border-[#747775] bg-white text-[15px] font-medium text-[#1f1f1f] hover:bg-gray-50 hover:text-[#1f1f1f] dark:bg-white dark:text-[#1f1f1f] dark:hover:bg-gray-100"
        >
          <FcGoogle className="size-5" />
          {isSigningIn ? 'Signing in…' : 'Continue with Google'}
        </Button>
        <p className="text-center text-xs leading-5 text-muted-foreground">
          By continuing, you agree to our{' '}
          <a href="/terms" className="font-medium text-foreground underline underline-offset-4">Terms of Service</a>{' '}
          and{' '}
          <a href="/privacy" className="font-medium text-foreground underline underline-offset-4">Privacy Policy</a>.
        </p>
      </DialogContent>
    </Dialog>
  )
}

export default SignInDialog
