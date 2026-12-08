import { useState, useEffect } from 'react';
import { ragAPI } from '../api/rag';

export function useChatHistory({ courseId, limit = 20, enabled = true } = {}) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchHistory = async () => {
    if (!enabled) return;
    setLoading(true);
    try {
      const res = await ragAPI.history({ courseId, limit });
      setData(res.data.history || []);
      setError(null);
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load recent questions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [courseId, limit, enabled]);

  return { data, loading, error, refetch: fetchHistory };
}
