import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { deletePost, errorMessage, fetchPosts } from '../api.js';
import { formatDate } from '../utils.js';

export default function Admin() {
  const navigate = useNavigate();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const list = await fetchPosts();
        if (!cancelled) setPosts(list);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, 'Failed to load posts.'));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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
    <div className="panel admin-panel">
      <h2 className="panel-title">Admin Panel – All Posts</h2>
      {error && <p className="form-error">{error}</p>}

      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>Likes</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>{post.title}</td>
              <td>{post.author.name}</td>
              <td>{post.likeCount}</td>
              <td>{formatDate(post.createdAt)}</td>
              <td className="table-actions">
                <button type="button" className="btn btn-outline btn-outline-cyan btn-xs"
                  onClick={() => navigate(`/post/${post.id}`)}>View</button>
                <button type="button" className="btn btn-outline btn-outline-red btn-xs"
                  onClick={() => handleDelete(post.id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
