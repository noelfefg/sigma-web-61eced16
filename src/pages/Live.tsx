import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Radio } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { StreamCard } from '@/components/sigma/StreamCard';
import { PageHeader } from '@/components/sigma/PageHeader';
import { EmptyState } from '@/components/sigma/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import type { SigmaStream } from '@/types/sigma';

export default function LivePage() {
  const [streams, setStreams] = useState<SigmaStream[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      const { data: live } = await supabase
        .from('streams')
        .select('id, title, viewer_count, thumbnail_url, is_live, profiles!inner(id, username, display_name, avatar_url), categories(name, slug)')
        .eq('is_live', true)
        .order('viewer_count', { ascending: false });
      if (cancelled) return;
      setStreams((live as unknown as SigmaStream[]) ?? []);
      setLoading(false);
    })();
    return () => { cancelled = true; };
  }, []);

  return (
    <AppLayout>
      <div className="mx-auto max-w-[1500px] space-y-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <PageHeader
          eyebrow="Happening now"
          title="Live, right now."
          description={loading ? 'Finding live channels…' : `${streams.length} channel${streams.length === 1 ? '' : 's'} streaming on Sigma`}
          icon={Radio}
          actions={<Button asChild><Link to="/go-live"><Radio />Go live</Link></Button>}
        />

        {loading ? (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="aspect-[16/11] rounded-[1.6rem]" />)}
          </div>
        ) : streams.length === 0 ? (
          <EmptyState
            icon={Radio}
            title="The stage is yours"
            description="No channels are live right now. Start your own broadcast, or explore creator profiles while you wait for the next live moment."
            action={
              <>
                <Button asChild><Link to="/go-live"><Radio />Start streaming</Link></Button>
                <Button asChild variant="secondary"><Link to="/browse"><Compass />Discover creators<ArrowRight /></Link></Button>
              </>
            }
          />
        ) : (
          <section aria-label="Live channels" className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {streams.map((stream, i) => <StreamCard key={stream.id} stream={stream} index={i} />)}
          </section>
        )}
      </div>
    </AppLayout>
  );
}
