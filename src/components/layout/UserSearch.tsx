import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, Loader2, ArrowUpRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { supabase } from '@/integrations/supabase/client';
import { AnimatePresence, motion } from 'framer-motion';

interface Result {
  id: string;
  username: string;
  display_name: string;
  avatar_url: string | null;
}

export function UserSearch({ className = '' }: { className?: string }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Result[]>([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) { setResults([]); setLoading(false); return; }
    setLoading(true);
    const t = setTimeout(async () => {
      const { data } = await supabase
        .from('profiles')
        .select('id, username, display_name, avatar_url')
        .or(`username.ilike.%${q}%,display_name.ilike.%${q}%`)
        .limit(8);
      setResults(data || []);
      setLoading(false);
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3.5 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        value={query}
        onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder="Search creators on Sigma"
        aria-label="Search people"
        className="h-11 rounded-2xl border-border/60 bg-secondary/45 pl-10 pr-4 text-sm shadow-none backdrop-blur-xl"
      />
      <AnimatePresence>
        {open && query.trim().length >= 2 && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.99 }}
            transition={{ duration: 0.16 }}
            className="sigma-glass-strong absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl p-1.5"
          >
            {loading ? (
              <div className="flex items-center gap-2 px-4 py-4 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin text-sigma-cyan" />Searching Sigma…
              </div>
            ) : results.length === 0 ? (
              <p className="px-4 py-4 text-sm text-muted-foreground">No people found for “{query.trim()}”.</p>
            ) : (
              results.map((r) => (
                <Link
                  key={r.id}
                  to={`/channel/${r.username}`}
                  onClick={() => { setOpen(false); setQuery(''); }}
                  className="group flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-accent/70"
                >
                  <Avatar className="h-9 w-9 border border-border/70">
                    <AvatarImage src={r.avatar_url || ''} />
                    <AvatarFallback className="bg-secondary text-xs">{r.display_name?.[0]?.toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{r.display_name}</p>
                    <p className="truncate text-xs text-muted-foreground">@{r.username}</p>
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                </Link>
              ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
