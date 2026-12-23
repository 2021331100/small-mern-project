import { useEffect, useState } from 'react';
import { api, errorMessage } from '../api';

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    api.get('/posts', { params: { page }, signal: controller.signal })
      .then(({ data }) => {
        setPosts((current) => {
          const known = new Set(current.map((post) => post._id));
          return [...current, ...data.posts.filter((post) => !known.has(post._id))];
        });
        setHasMore(Boolean(data.hasMore));
        setStatus('ready');
      })
      .catch((requestError) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(requestError));
        setStatus('error');
      });
    return () => controller.abort();
  }, [page]);

  const loadMore = () => {
    setStatus('loading');
    setPage((current) => current + 1);
  };

  return (
    <section className="feed-section">
      {posts.map((post) => (
        <article key={post._id} className="post">
          <img src={post.image} alt={post.caption || 'Post image'} loading="lazy" />
          <p>{post.caption}</p>
        </article>
      ))}
      {status === 'loading' && <p>Loading posts…</p>}
      {status === 'error' && <p role="alert">{error}</p>}
      {status === 'ready' && posts.length === 0 && <p>No posts yet.</p>}
      {status === 'ready' && hasMore && (
        <button type="button" className="load-more" onClick={loadMore}>Load more</button>
      )}
    </section>
  );
};

export default Feed;
