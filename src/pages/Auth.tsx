import { useState } from 'react';
import { useNavigate, useSearchParams, Link, Navigate } from 'react-router-dom';
import { Eye, EyeOff, Mail, Lock, User, ArrowLeft, Loader2, Radio, Users, Sparkles } from 'lucide-react';
import sigmaLogo from '@/assets/sigma-logo.jpeg';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { GlassCard } from '@/components/sigma/GlassCard';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import LineWaves from '@/components/LineWaves';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

function safeNext(raw: string | null): string {
  if (!raw) return '/you';
  if (!raw.startsWith('/') || raw.startsWith('//')) return '/you';
  return raw;
}

export default function AuthPage() {
  const { user, loading: authLoading, signIn, signUp } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const { toast } = useToast();

  if (!authLoading && user) {
    return <Navigate to={user.user_metadata?.onboarding_pending ? '/onboarding' : next} replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isLogin) {
        const { error } = await signIn(email, password);
        if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
        toast({ title: 'Welcome back!', description: 'Signed in successfully.' });
        const { data: { user: signedInUser } } = await supabase.auth.getUser();
        navigate(signedInUser?.user_metadata?.onboarding_pending ? '/onboarding' : next, { replace: true });
      } else {
        if (!username.trim()) { toast({ title: 'Error', description: 'Username is required', variant: 'destructive' }); return; }
        const { error } = await signUp(email, password, username);
        if (error) { toast({ title: 'Error', description: error.message, variant: 'destructive' }); return; }
        const { data: { session } } = await supabase.auth.getSession();
        if (session) navigate('/onboarding', { replace: true });
        else {
          toast({ title: 'Check your email', description: 'Confirm your account, then sign in to choose your interests.' });
          setIsLogin(true);
        }
      }
    } finally { setLoading(false); }
  };

  return (
    <div className="relative min-h-screen w-full bg-background text-foreground">
      <div className="sigma-auth-backdrop fixed inset-0 z-0" />
      <div className="fixed inset-0 z-0 opacity-70"><LineWaves brightness={0.22} colorCycleSpeed={0.45} warpIntensity={0.8} rotation={-45} color1="#7dd3fc" color2="#a78bfa" color3="#c4b5fd" /></div>
      <div className="sigma-auth-vignette pointer-events-none fixed inset-0 z-10" />

      <div className="relative z-20 mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <Link to="/" className="group flex items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <span className="rounded-xl bg-gradient-to-br from-sigma-violet/70 to-sigma-cyan/60 p-px"><img src={sigmaLogo} alt="" className="h-10 w-10 rounded-[11px] object-cover" /></span>
            <span className="font-display text-base font-bold tracking-[0.14em]">SIGMA</span>
          </Link>
          <Button asChild variant="ghost" size="sm"><Link to="/"><ArrowLeft />Back to Discover</Link></Button>
        </header>

        <main className="grid flex-1 items-center gap-12 py-10 lg:grid-cols-2 lg:gap-20 lg:py-12">
          <section className="hidden max-w-xl lg:block">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-sigma-cyan"><Sparkles className="h-3.5 w-3.5" />Your live universe</div>
            <h1 className="font-display text-5xl font-bold leading-[1.05] tracking-[-0.055em] xl:text-6xl">Your people.<br />Your moments.<br /><span className="sigma-brand-text">Live.</span></h1>
            <p className="mt-6 max-w-md text-base leading-7 text-muted-foreground">Step into a community built around real creators, shared interests, and moments happening right now.</p>
            <div className="mt-10 space-y-4">
              <div className="flex items-center gap-4"><span className="sigma-glass flex h-11 w-11 items-center justify-center rounded-2xl text-sigma-cyan"><Radio className="h-5 w-5" /></span><div><p className="text-sm font-semibold">Watch and go live</p><p className="text-xs text-muted-foreground">Discover channels or share your own broadcast.</p></div></div>
              <div className="flex items-center gap-4"><span className="sigma-glass flex h-11 w-11 items-center justify-center rounded-2xl text-sigma-cyan"><Users className="h-5 w-5" /></span><div><p className="text-sm font-semibold">Find your community</p><p className="text-xs text-muted-foreground">Choose your interests and shape your own feed.</p></div></div>
            </div>
          </section>

          <section className="mx-auto w-full max-w-md">
            <div className="mb-7 text-center lg:hidden">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sigma-cyan">Your live universe</p>
              <h1 className="mt-2 font-display text-3xl font-bold tracking-[-0.04em]">Welcome to <span className="sigma-brand-text">Sigma</span></h1>
            </div>

            <GlassCard solid className="p-5 sm:p-8">
              <div className="mb-7 grid grid-cols-2 rounded-2xl border border-border/60 bg-secondary/45 p-1" role="group" aria-label="Authentication mode">
                <button type="button" onClick={() => setIsLogin(true)} aria-pressed={isLogin} className={cn('h-10 rounded-xl text-sm font-semibold text-muted-foreground transition-all', isLogin && 'bg-card text-foreground shadow-sm ring-1 ring-border/70')}>Sign in</button>
                <button type="button" onClick={() => setIsLogin(false)} aria-pressed={!isLogin} className={cn('h-10 rounded-xl text-sm font-semibold text-muted-foreground transition-all', !isLogin && 'bg-card text-foreground shadow-sm ring-1 ring-border/70')}>Create account</button>
              </div>

              <div className="mb-6">
                <h2 className="font-display text-2xl font-bold tracking-[-0.035em]">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">{isLogin ? 'Sign in to continue to your Sigma universe.' : 'Join Sigma and choose what you want to discover.'}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {!isLogin && (
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <div className="relative"><User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="username" type="text" autoComplete="username" placeholder="Choose a username" value={username} onChange={(e) => setUsername(e.target.value)} className="pl-10" required /></div>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative"><Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10" required /></div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative"><Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="password" type={showPassword ? 'text' : 'password'} autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder="Enter your password" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-11" required minLength={6} />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                  </div>
                </div>
                <Button type="submit" size="lg" disabled={loading || authLoading} className="mt-2 w-full">
                  {loading ? <><Loader2 className="animate-spin" />{isLogin ? 'Signing in…' : 'Creating account…'}</> : isLogin ? 'Sign in to Sigma' : 'Create account'}
                </Button>
              </form>

              <p className="mt-6 text-center text-xs leading-5 text-muted-foreground">
                {isLogin ? 'New to Sigma? ' : 'Already have an account? '}
                <button type="button" onClick={() => setIsLogin(!isLogin)} className="font-semibold text-foreground underline decoration-primary/40 underline-offset-4 transition-colors hover:text-sigma-cyan">{isLogin ? 'Create an account' : 'Sign in instead'}</button>
              </p>
            </GlassCard>
            <p className="mt-6 text-center text-[10px] uppercase tracking-[0.14em] text-muted-foreground/60">© 2026 NOSHIAN. INC</p>
          </section>
        </main>
      </div>
    </div>
  );
}
