import { ReactNode, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Compass, House, Menu, MessageCircle, Radio, Search, Settings, Users,
  UserCircle, BarChart3, MessageSquareHeart, LogIn, X, ChevronRight,
} from 'lucide-react';
import sigmaLogo from '@/assets/sigma-logo.jpeg';
import { Button } from '@/components/ui/button';
import { UserSearch } from '@/components/layout/UserSearch';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { ThemeToggle } from '@/components/ThemeToggle';
import { UserDropdownMenu } from '@/components/layout/UserDropdownMenu';
import { NotificationPanel, NotificationBell } from '@/components/notifications/NotificationPanel';
import { useNotifications } from '@/hooks/useNotifications';
import { useSound } from '@/hooks/useSound';
import { cn } from '@/lib/utils';

interface AppLayoutProps { children: ReactNode }

const tabs = [
  { icon: House, label: 'Home', path: '/' },
  { icon: Compass, label: 'Discover', path: '/browse' },
  { icon: Radio, label: 'Live', path: '/live' },
  { icon: MessageCircle, label: 'Messages', path: '/messages' },
];

const explore = [
  { icon: Search, label: 'Search', path: '/search', description: 'People, streams and tags' },
  { icon: Users, label: 'Sigmatized', path: '/following', description: 'Creators you follow' },
];
const creator = [
  { icon: UserCircle, label: 'You', path: '/you', description: 'Your profile and activity' },
  { icon: Radio, label: 'Go Live', path: '/go-live', description: 'Start your broadcast' },
  { icon: BarChart3, label: 'Studio', path: '/studio', description: 'Manage your channel' },
];
const account = [
  { icon: Settings, label: 'Settings', path: '/settings', description: 'Preferences and account' },
  { icon: MessageSquareHeart, label: 'Feedback', path: '/feedback', description: 'Help shape Sigma' },
];

type MenuItem = typeof explore[number];

export function AppLayout({ children }: AppLayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const { user, signOut } = useAuth();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const { feedback } = useSound();
  const { unreadCount, requestPushPermission } = useNotifications();

  useEffect(() => { if (user) requestPushPermission(); }, [user, requestPushPermission]);
  useEffect(() => {
    if (!user) { setAvatarUrl(null); return; }
    supabase.from('profiles').select('avatar_url').eq('id', user.id).single()
      .then(({ data }) => setAvatarUrl(data?.avatar_url || null));
  }, [user]);
  useEffect(() => { setMenuOpen(false); setSearchOpen(false); setNotifOpen(false); }, [location.pathname]);

  const active = (path: string) => path === '/' ? location.pathname === '/' : location.pathname === path || location.pathname.startsWith(`${path}/`);
  const isMoreActive = [...explore, ...creator, ...account].some((item) => active(item.path));

  const menuLink = (item: MenuItem) => (
    <Link
      key={item.path}
      to={item.path}
      onClick={() => { feedback('tap'); setMenuOpen(false); }}
      aria-current={active(item.path) ? 'page' : undefined}
      className={cn(
        'group flex min-h-16 items-center gap-3 rounded-2xl px-3 py-2.5 transition-all hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
        active(item.path) ? 'sigma-active-nav text-foreground' : 'text-muted-foreground',
      )}
    >
      <span className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-secondary/50 transition-colors group-hover:text-foreground', active(item.path) && 'border-primary/25 text-sigma-cyan')}>
        <item.icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-semibold text-foreground">{item.label}</span>
        <span className="block truncate text-xs text-muted-foreground">{item.description}</span>
      </span>
      <ChevronRight className="h-4 w-4 opacity-40 transition-transform group-hover:translate-x-0.5 group-hover:opacity-80" aria-hidden="true" />
    </Link>
  );

  return (
    <TooltipProvider delayDuration={200}>
      <div className="relative flex min-h-screen flex-col bg-transparent">
        <header className="sticky top-0 z-40 h-[4.5rem] shrink-0 border-b border-border/60 bg-background/75 backdrop-blur-2xl">
          <div className="mx-auto flex h-full max-w-[1600px] items-center gap-4 px-4 sm:px-6 lg:px-8">
            <Link to="/" aria-label="Sigma home" className="group flex shrink-0 items-center gap-3 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="relative rounded-xl bg-gradient-to-br from-sigma-violet/70 to-sigma-cyan/60 p-px shadow-lg shadow-primary/10">
                <img src={sigmaLogo} alt="" className="h-10 w-10 rounded-[11px] object-cover" />
              </span>
              <span className="hidden sm:block">
                <span className="block font-display text-base font-bold tracking-[0.12em] text-foreground">SIGMA</span>
                <span className="block text-[8px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Live universe</span>
              </span>
            </Link>

            <div className="mx-auto hidden w-full max-w-lg md:block"><UserSearch /></div>

            <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2 md:ml-0">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => { setSearchOpen((v) => !v); feedback('tap'); }} aria-label={searchOpen ? 'Close search' : 'Open search'} aria-expanded={searchOpen} className="md:hidden">
                    {searchOpen ? <X className="h-5 w-5" /> : <Search className="h-5 w-5" />}
                  </Button>
                </TooltipTrigger><TooltipContent>Search</TooltipContent>
              </Tooltip>
              <ThemeToggle />
              {user ? (
                <>
                  <NotificationBell onClick={() => { feedback('pop'); setNotifOpen((v) => !v); }} count={unreadCount} />
                  <UserDropdownMenu user={user} signOut={signOut} avatarUrl={avatarUrl} />
                </>
              ) : (
                <Button size="sm" onClick={() => navigate('/auth')} className="rounded-xl px-3.5 sm:px-4">
                  <LogIn className="h-4 w-4" /><span className="hidden xs:inline sm:inline">Sign in</span>
                </Button>
              )}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button variant="ghost" size="icon" onClick={() => { setMenuOpen(true); feedback('tap'); }} aria-label="Open menu" aria-expanded={menuOpen}><Menu className="h-5 w-5" /></Button>
                </TooltipTrigger><TooltipContent>Menu</TooltipContent>
              </Tooltip>
            </div>
          </div>
        </header>

        {searchOpen && (
          <div className="sticky top-[4.5rem] z-30 border-b border-border/70 bg-background/90 p-3 backdrop-blur-2xl md:hidden">
            <UserSearch />
          </div>
        )}
        <NotificationPanel open={notifOpen} onClose={() => setNotifOpen(false)} />

        <main className="relative min-w-0 flex-1">{children}</main>

        <footer className="mx-auto w-full max-w-[1500px] px-4 pb-28 pt-8 text-center sm:px-6">
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground/70">© 2026 NOSHIAN. INC</p>
          <p className="mt-1 text-[10px] text-muted-foreground/50">CEO Mifong NOEL (NOSH) · CFO Bekoula Fabrice Joyce</p>
        </footer>

        <nav aria-label="Primary navigation" className="sigma-glass-strong fixed inset-x-3 bottom-3 z-40 rounded-[1.4rem] pb-[env(safe-area-inset-bottom)] shadow-2xl sm:inset-x-auto sm:left-1/2 sm:w-full sm:max-w-2xl sm:-translate-x-1/2">
          <div className="grid h-[4.4rem] grid-cols-5 items-stretch gap-1 p-1.5">
            {tabs.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => feedback('tap')}
                aria-current={active(item.path) ? 'page' : undefined}
                className={cn('relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-2xl text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring', active(item.path) && 'text-foreground')}
              >
                {active(item.path) && <motion.span layoutId="active-primary-tab" className="sigma-active-nav absolute inset-0 rounded-2xl" transition={{ type: 'spring', bounce: 0.18, duration: 0.45 }} />}
                <item.icon aria-hidden="true" className={cn('relative h-5 w-5', active(item.path) && 'text-sigma-cyan')} strokeWidth={active(item.path) ? 2.4 : 1.8} />
                <span className="relative truncate text-[10px] font-semibold sm:text-[11px]">{item.label}</span>
              </Link>
            ))}
            <Button
              type="button"
              variant="ghost"
              onClick={() => { setMenuOpen(true); feedback('tap'); }}
              aria-label="More destinations"
              aria-expanded={menuOpen}
              className={cn('relative flex h-full min-w-0 flex-col gap-1 rounded-2xl px-0 text-muted-foreground hover:bg-transparent hover:text-foreground', isMoreActive && 'text-foreground')}
            >
              {isMoreActive && <motion.span layoutId="active-primary-tab" className="sigma-active-nav absolute inset-0 rounded-2xl" />}
              <Menu aria-hidden="true" className={cn('relative h-5 w-5', isMoreActive && 'text-sigma-cyan')} />
              <span className="relative text-[10px] font-semibold sm:text-[11px]">More</span>
            </Button>
          </div>
        </nav>

        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetContent side="right" className="sigma-glass-strong flex w-[min(24rem,92vw)] flex-col border-border/70 p-0">
            <SheetHeader className="border-b border-border/70 px-5 py-6 text-left">
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-sigma-cyan"><Compass className="h-5 w-5" /></div>
              <SheetTitle className="font-display text-2xl font-bold tracking-tight">Explore Sigma</SheetTitle>
              <SheetDescription>Your universe, all in one place.</SheetDescription>
            </SheetHeader>
            <div className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
              <div><p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Explore</p><div className="space-y-1">{explore.map(menuLink)}</div></div>
              <div><p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Create & manage</p><div className="space-y-1">{creator.map(menuLink)}</div></div>
              <div><p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Account</p><div className="space-y-1">{account.map(menuLink)}</div></div>
            </div>
            <div className="border-t border-border/70 p-4">
              {user ? <div className="flex items-center gap-3 rounded-2xl bg-secondary/45 p-3">
                <Avatar className="h-10 w-10 border border-border/70"><AvatarImage src={avatarUrl || ''} /><AvatarFallback><UserCircle className="h-5 w-5" /></AvatarFallback></Avatar>
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{user.email}</span>
                <Button variant="ghost" size="sm" onClick={() => { setMenuOpen(false); signOut(); }}>Sign out</Button>
              </div> : <Button className="w-full" onClick={() => { setMenuOpen(false); navigate('/auth'); }}>Sign in to Sigma</Button>}
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </TooltipProvider>
  );
}
