import { useEffect, useState } from "react";
import API from "../services/api";

export function useCategories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    API.get("/categories")
      .then(({ data }) => {
        if (!Array.isArray(data)) throw new Error("The categories API returned an invalid response.");
        if (active) setCategories(data);
      })
      .catch((requestError) => {
        if (active) {
          setCategories([]);
          setError(requestError.response?.data?.message || requestError.message || "Categories could not be loaded.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return {
    categories,
    loading,
    error,
    retry: () => {
      setLoading(true);
      setError("");
      setReloadKey((key) => key + 1);
    },
  };
}
