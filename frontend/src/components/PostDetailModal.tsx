import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Heart, MessageCircle, Send, X, Trash2 } from 'lucide-react';
import { useGetPost, useLikePost, useUnlikePost, useGetComments, useAddComment, useDeleteComment } from '../hooks/usePosts';
import { useGetProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';
import { toast } from 'sonner';
import type { Comment } from '../backend';

interface CommentItemProps {
  comment: Comment;
  postId: bigint;
  onDelete: () => void;
}

function CommentItem({ comment, postId, onDelete }: CommentItemProps) {
  const { data: author } = useGetProfile(comment.author.toString());
  const { identity } = useInternetIdentity();
  const myId = identity?.getPrincipal().toString();
  const isOwner = comment.author.toString() === myId;
  const timeAgo = formatDistanceToNow(new Date(Number(comment.timestamp) / 1_000_000), { addSuffix: true });
  const authorIdStr = comment.author.toString();

  return (
    <div className="flex items-start gap-3 py-2 group">
      <Link to="/profile/$userId" params={{ userId: authorIdStr }}>
        <Avatar className="w-8 h-8 flex-shrink-0">
          <AvatarImage src={author?.avatar} />
          <AvatarFallback className="bg-secondary text-terracotta text-xs">
            {author?.displayName?.charAt(0)?.toUpperCase() || '?'}
          </AvatarFallback>
        </Avatar>
      </Link>
      <div className="flex-1 min-w-0">
        <p className="text-sm">
          <Link
            to="/profile/$userId"
            params={{ userId: authorIdStr }}
            className="font-semibold text-foreground hover:underline mr-1"
          >
            {author?.username || '...'}
          </Link>
          <span className="text-foreground">{comment.text}</span>
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">{timeAgo}</p>
      </div>
      {isOwner && (
        <button
          onClick={onDelete}
          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all p-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

interface PostDetailModalProps {
  postId: string | null;
  onClose: () => void;
}

export default function PostDetailModal({ postId, onClose }: PostDetailModalProps) {
  const { identity } = useInternetIdentity();
  const { data: post } = useGetPost(postId || undefined);
  const { data: author } = useGetProfile(post?.author.toString());
  const { data: comments } = useGetComments(postId || undefined);
  const likePost = useLikePost();
  const unlikePost = useUnlikePost();
  const addComment = useAddComment();
  const deleteComment = useDeleteComment();

  const [commentText, setCommentText] = useState('');
  const [likeAnimating, setLikeAnimating] = useState(false);

  const myId = identity?.getPrincipal().toString();
  const isLiked = post?.likedBy.some(id => id.toString() === myId) ?? false;

  const handleLike = async () => {
    if (!post) return;
    setLikeAnimating(true);
    setTimeout(() => setLikeAnimating(false), 300);
    try {
      if (isLiked) {
        await unlikePost.mutateAsync(post.id);
      } else {
        await likePost.mutateAsync(post.id);
      }
    } catch {
      // ignore
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!post || !commentText.trim()) return;
    try {
      await addComment.mutateAsync({ postId: post.id, text: commentText.trim() });
      setCommentText('');
    } catch {
      toast.error('Failed to add comment');
    }
  };

  const handleDeleteComment = async (commentId: bigint) => {
    if (!post) return;
    try {
      await deleteComment.mutateAsync({ commentId, postId: post.id });
    } catch {
      toast.error('Failed to delete comment');
    }
  };

  const timestamp = post ? Number(post.timestamp) / 1_000_000 : 0;
  const timeAgo = post ? formatDistanceToNow(new Date(timestamp), { addSuffix: true }) : '';
  const authorIdStr = post?.author.toString();

  return (
    <Dialog open={!!postId} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-w-4xl p-0 overflow-hidden rounded-2xl" showCloseButton={false}>
        <div className="flex flex-col md:flex-row h-full max-h-[90vh]">
          {/* Image side */}
          <div className="md:w-1/2 bg-foreground/5 flex items-center justify-center min-h-64 md:min-h-0">
            {post && (
              <img
                src={post.imageUrl}
                alt={post.caption || 'Post'}
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = `https://picsum.photos/seed/${post.id.toString()}/600/600`;
                }}
              />
            )}
          </div>

          {/* Content side */}
          <div className="md:w-1/2 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              {author && authorIdStr && (
                <Link
                  to="/profile/$userId"
                  params={{ userId: authorIdStr }}
                  onClick={onClose}
                  className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                >
                  <Avatar className="w-9 h-9">
                    <AvatarImage src={author.avatar} />
                    <AvatarFallback className="bg-secondary text-terracotta text-sm">
                      {author.displayName?.charAt(0)?.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm font-semibold">{author.displayName}</p>
                    <p className="text-xs text-muted-foreground">@{author.username}</p>
                  </div>
                </Link>
              )}
              <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors p-1 ml-auto">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Comments */}
            <ScrollArea className="flex-1 px-4 py-3">
              {/* Caption */}
              {post?.caption && (
                <div className="flex items-start gap-3 mb-3">
                  <Avatar className="w-8 h-8 flex-shrink-0">
                    <AvatarImage src={author?.avatar} />
                    <AvatarFallback className="bg-secondary text-terracotta text-xs">
                      {author?.displayName?.charAt(0)?.toUpperCase() || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm">
                      <span className="font-semibold mr-1">{author?.username}</span>
                      {post.caption}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">{timeAgo}</p>
                  </div>
                </div>
              )}

              {/* Comments list */}
              <div className="space-y-1">
                {comments?.map((comment) => (
                  <CommentItem
                    key={comment.id.toString()}
                    comment={comment}
                    postId={post?.id ?? BigInt(0)}
                    onDelete={() => handleDeleteComment(comment.id)}
                  />
                ))}
              </div>
            </ScrollArea>

            {/* Actions */}
            <div className="border-t border-border px-4 py-3">
              <div className="flex items-center gap-3 mb-2">
                <button
                  onClick={handleLike}
                  className={cn(
                    'transition-all',
                    likeAnimating && 'animate-heart-pop',
                    isLiked ? 'text-destructive' : 'text-muted-foreground hover:text-destructive'
                  )}
                >
                  <Heart className={cn('w-6 h-6', isLiked && 'fill-destructive')} />
                </button>
                <MessageCircle className="w-6 h-6 text-muted-foreground" />
              </div>
              <p className="text-sm font-semibold mb-1">
                {post?.likes.toString()} {Number(post?.likes) === 1 ? 'like' : 'likes'}
              </p>

              {/* Add comment */}
              <form onSubmit={handleAddComment} className="flex items-center gap-2 mt-2">
                <Input
                  placeholder="Add a comment..."
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  maxLength={300}
                  className="flex-1 rounded-full text-sm h-9 border-border"
                />
                <Button
                  type="submit"
                  size="icon"
                  disabled={!commentText.trim() || addComment.isPending}
                  className="w-9 h-9 rounded-full bg-terracotta hover:bg-terracotta-dark text-white flex-shrink-0"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </form>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
