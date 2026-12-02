import { Link } from 'react-router-dom';
import { excerpt, formatDate } from '../utils.js';

export default function PostCard({ post }) {
  return (
    <article className="post-card">
      <div className="post-card-head">
        <span className="post-card-author">{post.author.name}</span>
        <span className="post-card-date">{formatDate(post.createdAt)}</span>
      </div>
      {post.image && <img className="post-card-img" src={post.image} alt={post.title} />}
      <div className="post-card-body">
        <Link to={`/post/${post.id}`} className="post-card-title">{post.title}</Link>
        <p className="post-card-excerpt">{excerpt(post.content)}</p>
        <div className="post-card-foot">
          <Link to={`/post/${post.id}`} className="btn btn-primary btn-sm">Read More</Link>
          <span className="post-card-stats">
            <span className="stat-like">❤️ {post.likeCount}</span>
            <span className="stat-comment">💬 {post.commentCount}</span>
          </span>
        </div>
      </div>
    </article>
  );
}
