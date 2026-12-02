import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { compact, errorMessage, fetchMyPosts, getProfile, updateProfile } from '../api.js';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [totalPosts, setTotalPosts] = useState(user?.totalPosts ?? 0);
  const [message, setMessage] = useState(null);

  // Start from the logged-in user (already known from login), then refresh from the API.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      let userId = user?.id;
      let total;
      try {
        const fresh = await getProfile();
        if (cancelled) return;
        updateUser(compact(fresh));
        setName((prev) => fresh.name || prev);
        setAvatar((prev) => fresh.avatar || prev);
        userId = fresh.id || userId;
        total = fresh.totalPosts;
      } catch {
        /* keep showing the stored user */
      }
      if (total === undefined) {
        try {
          total = (await fetchMyPosts(userId)).length;
        } catch {
          /* leave the count as is */
        }
      }
      if (!cancelled && total !== undefined) setTotalPosts(total);
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage(null);
    try {
      const updated = await updateProfile({ name, avatar });
      updateUser({ ...compact(updated), name, avatar });
      setMessage({ type: 'success', text: 'Profile updated successfully' });
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not update profile') });
    }
  };

  return (
    <div className="panel profile-panel">
      <div className="profile-head">
        {user?.avatar ? (
          <img className="profile-avatar" src={user.avatar} alt={user.name} />
        ) : (
          <div className="profile-avatar profile-avatar-fallback">
            {(user?.name || '?').charAt(0).toUpperCase()}
          </div>
        )}
        <h2 className="profile-name">{user?.name}</h2>
        <p className="profile-email">{user?.email}</p>
        <p className="profile-posts"><strong>Total Posts:</strong> {totalPosts}</p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input id="name" name="name" type="text" className="input input-light-border"
            value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="field">
          <label htmlFor="avatar">Avatar URL</label>
          <input id="avatar" name="avatar" type="text" className="input input-light-border"
            value={avatar} onChange={(e) => setAvatar(e.target.value)} />
        </div>
        {message && (
          <p className={message.type === 'success' ? 'form-success' : 'form-error'}>{message.text}</p>
        )}
        <div className="form-actions-right">
          <button type="submit" className="btn btn-primary btn-sm">Update Profile</button>
        </div>
      </form>
    </div>
  );
}
