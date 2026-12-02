import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { deletePost, errorMessage, fetchMyPosts } from '../api.js';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchMyPosts(user?.id);
        if (!cancelled) setPosts(list);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, 'Failed to load your posts.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this post?')) return;
    try {
      await deletePost(id);
      setPosts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(errorMessage(err, 'Could not delete the post.'));
    }
  };

  return (
    <section className="container">
      <div className="page-header">
        <h1 className="page-title">My Posts</h1>
        <Link to="/create" className="btn btn-primary btn-sm">+ Create Post</Link>
      </div>

      {error && <p className="form-error">{error}</p>}
      {!loading && !error && posts.length === 0 && (
        <p className="muted-text">You have no posts yet.</p>
      )}

      <div className="post-grid">
        {posts.map((post) => (
          <article className="post-card my-post-card" key={post.id}>
            {post.image && <img className="post-card-img" src={post.image} alt={post.title} />}
            <div className="post-card-body">
              <h3 className="my-post-title">{post.title}</h3>
              <p className="my-post-stats">
                <span className="stat-like">❤️ {post.likeCount}</span>
                <span className="stat-sep"> | </span>
                <span className="stat-comment">💬 {post.commentCount}</span>
              </p>
              <div className="btn-row">
                <button type="button" className="btn btn-outline btn-outline-blue btn-xs"
                  onClick={() => navigate(`/post/${post.id}`)}>View</button>
                <button type="button" className="btn btn-outline btn-outline-grey btn-xs"
                  onClick={() => navigate(`/edit/${post.id}`)}>Edit</button>
                <button type="button" className="btn btn-outline btn-outline-red btn-xs"
                  onClick={() => handleDelete(post.id)}>Delete</button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
