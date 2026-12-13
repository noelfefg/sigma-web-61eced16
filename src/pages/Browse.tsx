import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Radio, Search, Sparkles, Users, X } from 'lucide-react';
import { motion } from 'framer-motion';
import sigmaLogo from '@/assets/sigma-logo.jpeg';
import { AppLayout } from '@/components/layout/AppLayout';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/components/common/InputGroup';
import { StreamRail } from '@/components/sigma/StreamRail';
import { StreamCard } from '@/components/sigma/StreamCard';
import { CreatorCard } from '@/components/sigma/CreatorCard';
import { CreatorHoverCard } from '@/components/sigma/CreatorHoverCard';
import { EmptyState } from '@/components/sigma/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import type { SigmaStream, SigmaUser } from '@/types/sigma';

export default function BrowsePage() {
  const { user } = useAuth();
  const [query, setQuery] = useState('');
  const [streams, setStreams] = useState<SigmaStream[]>([]);
  const [interests, setInterests] = useState<string[]>([]);
  const [creators, setCreators] = useState<SigmaUser[]>([]);
  const [sigmatized, setSigmatized] = useState<SigmaStream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const [{ data: live }, { data: people }] = await Promise.all([
        supabase
          .from('streams')
          .select('id, title, viewer_count, thumbnail_url, is_live, profiles!inner(id, username, display_name, avatar_url), categories(name, slug)')
          .eq('is_live', true)
          .order('viewer_count', { ascending: false })
          .limit(60),
        supabase.from('profiles').select('id, username, display_name, avatar_url').order('created_at', { ascending: false }).limit(18),
      ]);
      if (cancelled) return;
      setStreams((live as unknown as SigmaStream[]) ?? []);
      setCreators((people as SigmaUser[]) ?? []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!user) { setInterests([]); return; }
    let cancelled = false;
    supabase.from('user_interests').select('interest').eq('user_id', user.id).then(({ data }) => {
      if (!cancelled) setInterests((data ?? []).filter((row) => row.interest.startsWith('interests:')).map((row) => row.interest.slice('interests:'.length)));
    });
    return () => { cancelled = true; };
  }, [user]);

  useEffect(() => {
    if (!user) { setSigmatized([]); return; }
    let cancelled = false;
    (async () => {
      const { data: follows } = await supabase.from('followers').select('following_id').eq('follower_id', user.id);
      const ids = (follows ?? []).map((f) => f.following_id);
      if (!ids.length) { if (!cancelled) setSigmatized([]); return; }
      const { data } = await supabase
        .from('streams')
        .select('id, title, viewer_count, thumbnail_url, is_live, profiles!inner(id, username, display_name, avatar_url), categories(name, slug)')
        .eq('is_live', true)
        .in('user_id', ids)
        .order('viewer_count', { ascending: false });
      if (!cancelled) setSigmatized((data as unknown as SigmaStream[]) ?? []);
    })();
    return () => { cancelled = true; };
  }, [user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return streams
      .filter((s) => !q || s.title.toLowerCase().includes(q) || s.profiles.display_name.toLowerCase().includes(q))
      .sort((a, b) => Number(interests.includes(b.categories?.slug ?? '')) - Number(interests.includes(a.categories?.slug ?? '')) || b.viewer_count - a.viewer_count);
  }, [streams, query, interests]);

  const featured = filtered[0];
  const trending = filtered.slice(1, 13);

  return (
    <AppLayout>
      <div className="mx-auto max-w-[1500px] space-y-12 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="sigma-hero sigma-glass relative overflow-hidden rounded-[2rem] px-5 py-8 sm:px-8 sm:py-10 lg:px-12 lg:py-12"
        >
          <div aria-hidden="true" className="absolute -right-20 -top-24 h-72 w-72 rounded-full border border-sigma-cyan/10" />
          <div aria-hidden="true" className="absolute -right-8 -top-12 h-48 w-48 rounded-full border border-primary/10" />

          <div className="relative grid items-center gap-10 lg:grid-cols-[1fr_20rem]">
            <div className="max-w-3xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-sigma-cyan">
                <Sparkles className="h-3.5 w-3.5" /> Your live universe
              </div>
              <h1 className="font-display text-4xl font-bold leading-[1.04] tracking-[-0.055em] text-foreground sm:text-5xl lg:text-6xl">
                Find something<br className="hidden sm:block" /> <span className="sigma-brand-text">worth watching.</span>
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                Discover real creators, join live moments, and build a feed shaped around what you actually enjoy.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Button asChild size="lg"><Link to="/live"><Radio />Explore live<ArrowRight /></Link></Button>
                <Button asChild size="lg" variant="secondary"><Link to="/go-live">Start streaming</Link></Button>
              </div>
            </div>

            <div aria-hidden="true" className="relative mx-auto hidden h-64 w-64 items-center justify-center lg:flex">
              <span className="absolute inset-0 animate-sigma-orbit-slow rounded-full border border-primary/25">
                <span className="absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sigma-cyan shadow-lg shadow-sigma-cyan/40" />
              </span>
              <span className="absolute inset-8 animate-sigma-orbit rounded-full border border-dashed border-sigma-cyan/20">
                <span className="absolute bottom-5 left-5 h-2 w-2 rounded-full bg-primary" />
              </span>
              <span className="absolute inset-16 rounded-full bg-primary/15 blur-2xl" />
              <div className="relative rounded-[2rem] bg-gradient-to-br from-sigma-violet/70 to-sigma-cyan/60 p-px shadow-2xl shadow-primary/20">
                <img src={sigmaLogo} alt="" className="h-28 w-28 rounded-[calc(2rem-1px)] object-cover" />
              </div>
              <span className="sigma-glass-strong absolute right-0 top-10 rounded-xl px-3 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-sigma-cyan">Watch</span>
              <span className="sigma-glass-strong absolute bottom-8 left-0 rounded-xl px-3 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-foreground">Connect</span>
            </div>
          </div>

          <div className="relative mt-9 max-w-3xl">
            <InputGroup className="h-14 rounded-2xl border-border/70 bg-background/55 px-4 shadow-xl">
              <InputGroupAddon><Search className="h-5 w-5 text-sigma-cyan" /></InputGroupAddon>
              <InputGroupInput
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter live channels by title or creator"
                aria-label="Filter live channels"
                className="text-sm sm:text-base"
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear channel filter" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                  <X className="h-4 w-4" />
                </button>
              )}
            </InputGroup>
          </div>

          {!loading && !featured && !query && (
            <div className="relative mt-5 flex flex-col gap-2 rounded-2xl border border-border/50 bg-background/35 px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center">
              <span className="flex items-center gap-2"><Radio className="h-4 w-4 text-muted-foreground" />No channels are live at this moment.</span>
              <a href="#creators" className="font-semibold text-foreground transition-colors hover:text-sigma-cyan sm:ml-auto">Meet the creators<ArrowRight className="ml-1 inline h-3.5 w-3.5" /></a>
            </div>
          )}
        </motion.section>

        {query && !loading && !featured ? (
          <EmptyState
            icon={Search}
            title="No live channels found"
            description={`Nothing live matches “${query.trim()}”. Try a different title or creator name.`}
            action={<Button variant="secondary" onClick={() => setQuery('')}>Clear filter</Button>}
          />
        ) : featured ? (
          <section aria-labelledby="featured-live" className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-sigma-cyan">Happening now</p>
                <h2 id="featured-live" className="font-display text-2xl font-bold tracking-tight">Featured live</h2>
              </div>
              <Button asChild variant="ghost" size="sm"><Link to="/live">View all<ArrowRight /></Link></Button>
            </div>
            <StreamCard stream={featured} featured />
          </section>
        ) : loading ? (
          <Skeleton className="aspect-video max-h-[620px] w-full rounded-[2rem]" />
        ) : null}

        {user && sigmatized.length > 0 && (
          <StreamRail
            title="From channels you Sigmatize"
            description="Your creators, live right now"
            items={sigmatized}
            renderItem={(s, i) => <StreamCard stream={s} index={i} />}
            action={<Button asChild variant="ghost" size="sm"><Link to="/following">See all<ArrowRight /></Link></Button>}
          />
        )}

        {trending.length > 0 && (
          <StreamRail
            title={interests.length ? 'For you' : 'Trending live'}
            description={interests.length ? 'Prioritized using the interests you chose' : 'Sorted by current viewers'}
            items={trending}
            renderItem={(s, i) => <StreamCard stream={s} index={i} />}
          />
        )}

        <section id="creators" aria-labelledby="creators-title" className="scroll-mt-24 space-y-5">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.2em] text-sigma-cyan">Find your people</p>
              <h2 id="creators-title" className="font-display text-2xl font-bold tracking-tight sm:text-3xl">Creators on Sigma</h2>
              <p className="mt-1 text-sm text-muted-foreground">Explore real profiles and find a channel worth coming back to.</p>
            </div>
            <Button asChild variant="secondary" size="sm" className="hidden sm:inline-flex"><Link to="/search"><Users />Find creators</Link></Button>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-56 rounded-[1.5rem]" />)}
            </div>
          ) : creators.length ? (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 xl:grid-cols-6">
              {creators.map((creator, i) => (
                <CreatorHoverCard key={creator.id} user={creator}>
                  <div className="h-full"><CreatorCard user={creator} index={i} /></div>
                </CreatorHoverCard>
              ))}
            </div>
          ) : (
            <EmptyState icon={Compass} title="No creator profiles yet" description="Creator profiles will appear here as people join Sigma." />
          )}
        </section>
      </div>
    </AppLayout>
  );
}
