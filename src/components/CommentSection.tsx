import { useState, type FormEvent } from 'react';
import { useComments } from '../hooks/useComments';

interface Props {
  placeId: string;
}

export default function CommentSection({ placeId }: Props) {
  const { comments, loading, addComment } = useComments(placeId);
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!author.trim() || !content.trim()) return;
    if (content.length > 1000) { setError('Comment must be under 1000 characters.'); return; }
    setError('');
    setSubmitting(true);
    const ok = await addComment(author.trim(), content.trim());
    if (ok) { setContent(''); }
    else { setError('Failed to post comment. Please try again.'); }
    setSubmitting(false);
  }

  return (
    <section className="comments">
      <h2 className="comments-title">Comments</h2>

      <form className="comment-form" onSubmit={handleSubmit}>
        <input
          className="comment-input"
          placeholder="Your name"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          maxLength={80}
          required
        />
        <textarea
          className="comment-textarea"
          placeholder="Share your thoughts about this place…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          maxLength={1000}
          required
        />
        {error && <p className="comment-error">{error}</p>}
        <button className="btn btn-primary comment-submit" type="submit" disabled={submitting}>
          {submitting ? 'Posting…' : 'Post comment'}
        </button>
      </form>

      {loading && <p className="comments-loading">Loading comments…</p>}

      <ul className="comment-list">
        {comments.map((c) => (
          <li key={c.id} className="comment-item">
            <div className="comment-meta">
              <span className="comment-author">{c.author_name}</span>
              <span className="comment-date">
                {new Date(c.created_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
            <p className="comment-content">{c.content}</p>
          </li>
        ))}
      </ul>

      {!loading && comments.length === 0 && (
        <p className="comments-empty">No comments yet. Be the first!</p>
      )}
    </section>
  );
}
