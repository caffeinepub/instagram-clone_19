import { useParams } from '@tanstack/react-router';
import { useGetPost } from '../hooks/usePosts';
import PostDetailModal from '../components/PostDetailModal';
import { useNavigate } from '@tanstack/react-router';

export default function PostDetailPage() {
  const { postId } = useParams({ from: '/auth/post/$postId' });
  const navigate = useNavigate();

  return (
    <PostDetailModal
      postId={postId}
      onClose={() => navigate({ to: '/home' })}
    />
  );
}
