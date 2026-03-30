"use client";

import { useCallback, useEffect, useState } from "react";

export function useApi(loader, dependencies = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const run = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const next = await loader();
      setData(next);
      return next;
    } catch (err) {
      setError(err.message || "Something went wrong");
      return null;
    } finally {
      setLoading(false);
    }
  }, dependencies);

  useEffect(() => {
    run().catch(() => {});
  }, [run]);

  return { data, setData, loading, error, refresh: run };
}
