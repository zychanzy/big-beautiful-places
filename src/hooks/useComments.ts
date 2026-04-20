import { useState, useEffect, useCallback } from 'react';
import type { Comment } from '../types';
import { supabase } from '../lib/supabase';

export function useComments(placeId: string | null) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchComments = useCallback(async () => {
    if (!placeId || !import.meta.env.VITE_SUPABASE_URL) return;
    setLoading(true);
    const { data } = await supabase
      .from('comments')
      .select('*')
      .eq('place_id', placeId)
      .order('created_at', { ascending: true });
    if (data) setComments(data as Comment[]);
    setLoading(false);
  }, [placeId]);

  useEffect(() => {
    setComments([]);
    fetchComments();
  }, [fetchComments]);

  const addComment = useCallback(
    async (authorName: string, content: string): Promise<boolean> => {
      if (!placeId) return false;

      if (!import.meta.env.VITE_SUPABASE_URL) {
        // Demo mode: fake local comment
        const fake: Comment = {
          id: crypto.randomUUID(),
          place_id: placeId,
          author_name: authorName,
          content,
          created_at: new Date().toISOString(),
        };
        setComments((prev) => [...prev, fake]);
        return true;
      }

      const { error } = await supabase
        .from('comments')
        .insert({ place_id: placeId, author_name: authorName, content });
      if (error) return false;
      await fetchComments();
      return true;
    },
    [placeId, fetchComments]
  );

  return { comments, loading, addComment };
}
