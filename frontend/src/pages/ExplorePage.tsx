import { useState } from 'react';
import { useGetExplore } from '../hooks/usePosts';
import PostDetailModal from '../components/PostDetailModal';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Compass } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function ExplorePage() {
  const [page, setPage] = useState(0);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const { data: posts, isLoading } = useGetExplore(page);

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <div className="flex items-center gap-3 mb-6">
        <Compass className="w-6 h-6 text-terracotta" />
        <h1 className="font-display text-2xl text-foreground">Explore</h1>
      </div>

      {isLoading && (
        <div className="grid grid-cols-3 gap-1">
          {Array.from({ length: 12 }).map((_, i) => (
            <Skeleton key={i} className="aspect-square rounded-none" />
          ))}
        </div>
      )}

      {!isLoading && posts && posts.length === 0 && (
        <div className="text-center py-20">
          <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-4">
            <Compass className="w-10 h-10 text-terracotta" />
          </div>
          <h2 className="font-display text-xl text-foreground mb-2">Nothing here yet</h2>
          <p className="text-muted-foreground text-sm">Be the first to share a post!</p>
        </div>
      )}

      {!isLoading && posts && posts.length > 0 && (
        <>
          <div className="grid grid-cols-3 gap-1 rounded-xl overflow-hidden">
            {posts.map((post) => (
              <button
                key={post.id.toString()}
                onClick={() => setSelectedPostId(post.id.toString())}
                className="relative aspect-square overflow-hidden group bg-muted"
              >
                <img
                  src={post.imageUrl}
                  alt={post.caption || 'Post'}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${post.id.toString()}/400/400`;
                  }}
                />
                <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="flex items-center gap-4 text-white font-semibold text-sm">
                    <span>❤️ {post.likes.toString()}</span>
                    <span>💬 {post.comments.toString()}</span>
                  </div>
                </div>
              </button>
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
