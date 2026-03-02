import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Heart, MessageCircle, MoreHorizontal, Trash2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useLikePost, useUnlikePost, useDeletePost } from '../hooks/usePosts';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import type { Post } from '../backend';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';

interface PostCardProps {
  post: Post;
  onOpenPost?: (postId: string) => void;
}

export default function PostCard({ post, onOpenPost }: PostCardProps) {
  const { identity } = useInternetIdentity();
  const { data: author } = useGetProfile(post.author.toString());
  const likePost = useLikePost();
  const unlikePost = useUnlikePost();
  const deletePost = useDeletePost();

  const myId = identity?.getPrincipal().toString();
  const isLiked = post.likedBy.some(id => id.toString() === myId);
  const isOwner = post.author.toString() === myId;

  const [likeAnimating, setLikeAnimating] = useState(false);

  const handleLike = async () => {
    if (!myId) return;
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 300);
    try {
      if (isLiked) {
        await unlikePost.mutateAsync(post.id);
      } else {
        await likePost.mutateAsync(post.id);
      }
    } catch {
      // Ignore "already liked" errors
    }
  };

  const handleDelete = async () => {
    try {
      await deletePost.mutateAsync(post.id);
      toast.success('Post deleted');
    } catch {
      toast.error('Failed to delete post');
    }
  };

  const timestamp = Number(post.timestamp) / 1_000_000;
  const timeAgo = formatDistanceToNow(new Date(timestamp), { addSuffix: true });

  const postIdStr = post.id.toString();
  const authorIdStr = post.author.toString();

  return (
    <article className="bg-card rounded-2xl shadow-card overflow-hidden animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <Link
          to="/profile/$userId"
          params={{ userId: authorIdStr }}
          className="flex items-center gap-3 hover:opacity-80 transition-opacity"
        >
          <Avatar className="w-9 h-9 border border-border">
            <AvatarImage src={author?.avatar} />
            <AvatarFallback className="bg-secondary text-terracotta text-sm font-medium">
              {author?.displayName?.charAt(0)?.toUpperCase() || '?'}
            </AvatarFallback>
          </Avatar>
          <div>
            <p className="text-sm font-semibold text-foreground leading-tight">{author?.displayName || 'Unknown'}</p>
            <p className="text-xs text-muted-foreground">@{author?.username || '...'}</p>
          </div>
        </Link>

        {isOwner && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="w-8 h-8 rounded-full">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete Post
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Image */}
      <div
        className="relative cursor-pointer bg-muted aspect-square overflow-hidden"
        onClick={() => onOpenPost?.(postIdStr)}
      >
        <img
          src={post.imageUrl}
          alt={post.caption || 'Post image'}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${postIdStr}/600/600`;
          }}
        />
      </div>

      {/* Actions */}
      <div className="px-4 pt-3 pb-1">
        <div className="flex items-center gap-3">
          <button
            onClick={handleLike}
            className={cn(
              'flex items-center gap-1.5 transition-all',
              likeAnimating && 'animate-heart-pop',
              isLiked ? 'text-destructive' : 'text-muted-foreground hover:text-destructive'
            )}
          >
            <Heart className={cn('w-6 h-6', isLiked && 'fill-destructive')} />
          </button>
          <button
            onClick={() => onOpenPost?.(postIdStr)}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <MessageCircle className="w-6 h-6" />
          </button>
        </div>

        {/* Like count */}
        <p className="text-sm font-semibold text-foreground mt-2">
          {post.likes.toString()} {Number(post.likes) === 1 ? 'like' : 'likes'}
        </p>

        {/* Caption */}
        {post.caption && (
          <p className="text-sm text-foreground mt-1 line-clamp-2">
            <span className="font-semibold mr-1">{author?.username}</span>
            {post.caption}
          </p>
        )}

        {/* Comments link */}
        {Number(post.comments) > 0 && (
          <button
            onClick={() => onOpenPost?.(postIdStr)}
            className="text-sm text-muted-foreground mt-1 hover:text-foreground transition-colors"
          >
            View all {post.comments.toString()} comments
          </button>
        )}

        {/* Timestamp */}
        <p className="text-xs text-muted-foreground mt-1 mb-2">{timeAgo}</p>
      </div>
    </article>
  );
}
