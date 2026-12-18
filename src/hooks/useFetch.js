import { useCallback, useEffect, useState } from 'react';

/**
 * Custom hook that runs an async API function and tracks
 * its data, loading and error states.
 *
 * Usage: const { data, loading, error, refetch, setData } = useFetch(getCourses);
 */
export default function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetcher();
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, deps);

  useEffect(() => {
    load();
  }, [load]);

  return { data, setData, loading, error, refetch: load };
}
