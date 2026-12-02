import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPost, errorMessage } from '../api.js';

export default function CreatePost() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', content: '', tags: '' });
  const [imageFile, setImageFile] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await createPost({ ...form, imageFile });
      navigate('/dashboard');
    } catch (err) {
      setError(errorMessage(err, 'Could not create the post.'));
      setBusy(false);
    }
  };

  return (
    <div className="panel form-panel">
      <h2 className="panel-title">Create Post</h2>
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
        <div className="field">
          <label htmlFor="image">Image</label>
          <input id="image" name="image" type="file" accept="image/*" className="input"
            onChange={(e) => setImageFile(e.target.files[0] || null)} />
        </div>
        <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>Create Post</button>
      </form>
    </div>
  );
}
