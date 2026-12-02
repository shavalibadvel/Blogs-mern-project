import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { errorMessage, fetchPost, updatePost } from '../api.js';

export default function EditPost() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', tags: '' });
  const [currentImage, setCurrentImage] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const post = await fetchPost(id);
        if (cancelled) return;
        setForm({ title: post.title, content: post.content, tags: post.tags.join(', ') });
        setCurrentImage(post.image);
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, 'Could not load the post.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await updatePost(id, { ...form, imageFile });
      navigate('/dashboard');
    } catch (err) {
      setError(errorMessage(err, 'Could not update the post.'));
      setBusy(false);
    }
  };

  if (loading) return null;

  return (
    <div className="panel form-panel">
      <h2 className="panel-title">Edit Post</h2>
      {error && <p className="form-error">{error}</p>}

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" className="input" value={form.title}
            onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="content">Content</label>
          <textarea id="content" name="content" className="textarea" rows="5" value={form.content}
            onChange={handleChange} required />
        </div>
        <div className="field">
          <label htmlFor="tags">Tags (comma-separated)</label>
          <input id="tags" name="tags" type="text" className="input" value={form.tags}
            onChange={handleChange} />
        </div>
        {currentImage && (
          <div className="field">
            <label>Current Image</label>
            <img className="thumb" src={currentImage} alt="Current" />
          </div>
        )}
        <div className="field">
          <label htmlFor="image">Upload New Image</label>
          <input id="image" name="image" type="file" accept="image/*" className="input"
            onChange={(e) => setImageFile(e.target.files[0] || null)} />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>Update Post</button>
      </form>
    </div>
  );
}
