import { useState } from 'react';
import { useGetHomeFeed } from '../hooks/usePosts';
import PostCard from '../components/PostCard';
import PostDetailModal from '../components/PostDetailModal';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Compass, Users } from 'lucide-react';
import { Link } from '@tanstack/react-router';

export default function HomePage() {
  const [page, setPage] = useState(0);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const { data: posts, isLoading } = useGetHomeFeed(page);

  return (
    <div className="max-w-xl mx-auto px-4 py-6">
      <h1 className="font-display text-2xl text-foreground mb-6">Your Feed</h1>

      {isLoading && (
        <div className="space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card rounded-2xl overflow-hidden shadow-card">
              <div className="flex items-center gap-3 p-4">
                <Skeleton className="w-9 h-9 rounded-full" />
                <div className="space-y-1">
                  <Skeleton className="w-24 h-3 rounded" />
                  <Skeleton className="w-16 h-2 rounded" />
                </div>
              </div>
              <Skeleton className="w-full aspect-square" />
              <div className="p-4 space-y-2">
                <Skeleton className="w-16 h-3 rounded" />
                <Skeleton className="w-48 h-3 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && posts && posts.length === 0 && (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-10 h-10 text-terracotta" />
          </div>
          <h2 className="font-display text-xl text-foreground mb-2">Your feed is empty</h2>
          <p className="text-muted-foreground text-sm mb-6 max-w-xs mx-auto">
            Follow some people to see their posts here, or explore to discover new content.
          </p>
          <Link to="/explore">
            <Button className="bg-terracotta hover:bg-terracotta-dark text-white rounded-full px-6">
              <Compass className="w-4 h-4 mr-2" />
              Explore Posts
            </Button>
          </Link>
        </div>
      )}

      {!isLoading && posts && posts.length > 0 && (
        <>
          <div className="space-y-6">
            {posts.map((post) => (
              <PostCard
                key={post.id.toString()}
                post={post}
                onOpenPost={setSelectedPostId}
              />
            ))}
          </div>

          <div className="flex justify-center gap-3 mt-8">
            {page > 0 && (
              <Button variant="outline" onClick={() => setPage(p => p - 1)} className="rounded-full">
                Previous
              </Button>
            )}
            {posts.length === 12 && (
              <Button variant="outline" onClick={() => setPage(p => p + 1)} className="rounded-full">
                Load More
              </Button>
            )}
          </div>
        </>
      )}

      <PostDetailModal postId={selectedPostId} onClose={() => setSelectedPostId(null)} />
    </div>
  );
}
