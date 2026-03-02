import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { useCreatePost } from '../hooks/usePosts';
import { useGetCallerUserProfile } from '../hooks/useProfile';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ImagePlus, Send, Eye } from 'lucide-react';
import { toast } from 'sonner';

export default function CreatePostPage() {
  const navigate = useNavigate();
  const { identity } = useInternetIdentity();
  const { data: profile } = useGetCallerUserProfile();
  const createPost = useCreatePost();

  const [imageUrl, setImageUrl] = useState('');
  const [caption, setCaption] = useState('');
  const [previewError, setPreviewError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) {
      toast.error('Please provide an image URL');
      return;
    }

    try {
      const postId = await createPost.mutateAsync({
        imageUrl: imageUrl.trim(),
        caption: caption.trim() || null,
      });
      toast.success('Post created! 🎉');
      const myId = identity?.getPrincipal().toString();
      if (myId) {
        navigate({ to: `/profile/${myId}` });
      } else {
        navigate({ to: '/home' });
      }
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create post');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="flex items-center gap-3 mb-6">
        <ImagePlus className="w-6 h-6 text-terracotta" />
        <h1 className="font-display text-2xl text-foreground">Create Post</h1>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Form */}
        <Card className="shadow-card border-border rounded-2xl">
          <CardHeader>
            <CardTitle className="text-base font-medium">Post Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="imageUrl">Image URL <span className="text-destructive">*</span></Label>
                <Input
                  id="imageUrl"
                  type="url"
                  placeholder="https://example.com/photo.jpg"
                  value={imageUrl}
                  onChange={(e) => {
                    setImageUrl(e.target.value);
                    setPreviewError(false);
                  }}
                  required
                  className="rounded-lg"
                />
                <p className="text-xs text-muted-foreground">Paste a direct link to your image</p>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="caption">Caption</Label>
                <Textarea
                  id="caption"
                  placeholder="Write a caption..."
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  maxLength={2200}
                  rows={4}
                  className="rounded-lg resize-none"
                />
                <p className="text-xs text-muted-foreground text-right">{caption.length}/2200</p>
              </div>

              <Button
                type="submit"
                disabled={createPost.isPending || !imageUrl.trim()}
                className="w-full bg-terracotta hover:bg-terracotta-dark text-white rounded-full"
              >
                {createPost.isPending ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Sharing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Send className="w-4 h-4" />
                    Share Post
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Preview */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium text-muted-foreground">Preview</span>
          </div>
          <div className="bg-card rounded-2xl shadow-card overflow-hidden border border-border">
            <div className="flex items-center gap-3 p-3">
              <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-terracotta text-sm font-medium">
                {profile?.displayName?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div>
                <p className="text-sm font-semibold">{profile?.displayName || 'Your Name'}</p>
                <p className="text-xs text-muted-foreground">@{profile?.username || 'username'}</p>
              </div>
            </div>
            <div className="aspect-square bg-muted flex items-center justify-center overflow-hidden">
              {imageUrl && !previewError ? (
                <img
                  src={imageUrl}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={() => setPreviewError(true)}
                />
              ) : (
                <div className="flex flex-col items-center gap-2 text-muted-foreground">
                  <ImagePlus className="w-12 h-12" />
                  <p className="text-sm">{previewError ? 'Invalid image URL' : 'Image preview'}</p>
                </div>
              )}
            </div>
            {caption && (
              <div className="p-3">
                <p className="text-sm text-foreground line-clamp-3">
                  <span className="font-semibold mr-1">{profile?.username}</span>
                  {caption}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
