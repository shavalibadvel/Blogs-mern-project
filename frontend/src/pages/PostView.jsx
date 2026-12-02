import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { addComment, errorMessage, fetchPost, toggleLike } from '../api.js';
import { formatDateTime } from '../utils.js';

export default function PostView() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setPost(await fetchPost(id));
      setError('');
    } catch (err) {
      setError(errorMessage(err, 'Could not load the post.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const liked = Boolean(post && user?.id && post.likes.includes(String(user.id)));

  const handleLike = async () => {
    if (!isAuthenticated) return navigate('/login');
    try {
      await toggleLike(id);
      await load();
    } catch (err) {
      setError(errorMessage(err, 'Could not update the like.'));
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    const text = comment.trim();
    if (!text) return;
    if (!isAuthenticated) return navigate('/login');
    try {
      await addComment(id, text);
      setComment('');
      await load();
    } catch (err) {
      setError(errorMessage(err, 'Could not add the comment.'));
    }
  };

  if (loading) return null;
  if (!post) return <p className="form-error post-view-error">{error || 'Post not found.'}</p>;

  return (
    <div className="post-view">
      <h1 className="post-view-title">{post.title}</h1>
      {post.image && <img className="post-view-img" src={post.image} alt={post.title} />}
      <p className="post-view-content">{post.content}</p>

      <div className="tag-list">
        {post.tags.map((tag) => (
          <span className="tag" key={tag}>#{tag}</span>
        ))}
      </div>

      <button type="button" className={`btn btn-like${liked ? ' liked' : ''}`} onClick={handleLike}>
        {liked ? 'Unlike' : 'Like'} ({post.likeCount})
      </button>

      {error && <p className="form-error">{error}</p>}

      <div className="comments">
        <h3 className="comments-title">Comments ({post.commentCount})</h3>
        {post.comments.map((c) => (
          <div className="comment" key={c.id}>
            <div>
              <span className="comment-author">{c.author}</span>{' '}
              <span className="comment-date">{formatDateTime(c.createdAt)}</span>
            </div>
            <p className="comment-text">{c.text}</p>
          </div>
        ))}

        <form className="comment-form" onSubmit={handleComment}>
          <input name="comment" type="text" className="input" placeholder="Add a comment..."
            value={comment} onChange={(e) => setComment(e.target.value)} />
          <button type="submit" className="btn btn-green btn-sm">Add Comment</button>
        </form>
      </div>
    </div>
  );
}
