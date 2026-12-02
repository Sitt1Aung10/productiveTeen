import { useState } from 'react';
import { api } from '../api';
import { useResource } from '../useResource';
import { Banner, BlueMark, Loading, formatWhen } from '../ui';

export default function Posts() {
  const { rows, error, setError, loading, load } = useResource('/posts.php', 'posts');
  const [busyKey, setBusyKey] = useState('');

  const run = async (key, path, body, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusyKey(key);
    setError('');
    try {
      await api(path, { method: 'POST', body });
      await load({ silent: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyKey('');
    }
  };

  return (
    <section>
      <p className="lede">
        Class posts. Delete a post, or ban the class provider profile.
        A ban lasts 7 days unless <code>ban_days</code> is changed, then it clears on its own.
      </p>
      <div className="toolbar">
        <button type="button" className="btn" onClick={() => load()} disabled={loading}>Refresh</button>
      </div>
      <Banner error={error} />
      <Loading loading={loading} empty={!loading && !error && rows.length === 0} emptyLabel="No class posts." />
      {!loading && rows.length > 0 ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Post</th>
                <th>Class provider</th>
                <th>Where</th>
                <th>Posted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((post) => (
                <tr key={post.id}>
                  <td>
                    <strong>{post.title}</strong>
                    <p className="snippet">{post.description}</p>
                    <p className="snippet">{post.class_mode === 'online' ? 'Online' : 'Physical'} · {post.gives_certification ? 'Gives a certification' : 'No certification'}</p>
                  </td>
                  <td>
                    <div className="person">
                      <span>{post.provider_name}</span>
                      {post.bluemark ? <BlueMark /> : null}
                    </div>
                    {post.banned ? <p className="snippet">Banned until {formatWhen(post.banned_until)}</p> : null}
                  </td>
                  <td>{post.state_name && post.region_name ? `${post.state_name} · ${post.region_name}` : (post.location || '—')}</td>
                  <td>{formatWhen(post.created_at)}</td>
                  <td>
                    <div className="actions">
                      <button
                        type="button"
                        className="btn danger"
                        disabled={busyKey === `delete-${post.id}`}
                        onClick={() => run(`delete-${post.id}`, '/posts_delete.php', { id: post.id }, `Delete “${post.title}”?`)}
                      >
                        Delete post
                      </button>
                      <button
                        type="button"
                        className="btn danger"
                        disabled={busyKey === `ban-${post.id}`}
                        onClick={() => run(
                          `ban-${post.id}`,
                          post.banned ? '/unban.php' : '/ban.php',
                          { user_id: post.provider_user_id },
                          post.banned ? `Unban ${post.provider_name}?` : `Ban ${post.provider_name} for 7 days?`,
                        )}
                      >
                        {post.banned ? 'Unban provider' : 'Ban provider'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}
