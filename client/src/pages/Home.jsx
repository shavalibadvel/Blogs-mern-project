import { useEffect, useMemo, useState } from 'react';
import PostCard from '../components/PostCard.jsx';
import { errorMessage, fetchPosts } from '../api.js';

const parseTags = (value) =>
  value.split(',').map((t) => t.trim().toLowerCase()).filter(Boolean);

export default function Home() {
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [tags, setTags] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Ask the server to filter (debounced while typing)...
  useEffect(() => {
    let cancelled = false;
    const delay = search || tags ? 300 : 0;
    const timer = setTimeout(async () => {
      try {
        const list = await fetchPosts({ search: search.trim(), tags: parseTags(tags).join(',') });
        if (!cancelled) {
          setPosts(list);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(errorMessage(err, 'Failed to load posts.'));
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, delay);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, tags]);

  // ...and filter again locally so results are right even if the API ignores the query params.
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const wanted = parseTags(tags);
    return posts.filter((p) => {
      const textMatch =
        !q ||
        [p.title, p.content, p.author.name, ...p.tags].some((f) =>
          (f || '').toLowerCase().includes(q)
        );
      const tagMatch =
        !wanted.length ||
        wanted.some((t) => p.tags.some((pt) => pt.toLowerCase().includes(t)));
      return textMatch && tagMatch;
    });
  }, [posts, search, tags]);

  return (
    <section className="container">
      <h1 className="page-title">Explore Posts</h1>

      <div className="filters">
        <input
          type="text"
          name="search"
          className="input"
          placeholder="Search by keyword..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="text"
          name="tags"
          className="input"
          placeholder="Filter by tags (comma-separated)"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
        />
      </div>

      {error ? (
        <p className="form-error">{error}</p>
      ) : (
        !loading && visible.length === 0 && <p className="empty-text">No posts found.</p>
      )}

      <div className="post-grid">
        {visible.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
