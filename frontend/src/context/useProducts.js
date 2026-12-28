import { useEffect, useState } from "react";
import API from "../services/api";

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        const { data } = await API.get("/products");
        if (!Array.isArray(data)) {
          throw new Error("The products API returned an invalid response.");
        }

        if (active) setProducts(data);
      } catch (requestError) {
        if (active) {
          setProducts([]);
          setError(
            requestError.response?.data?.message ||
              "The product catalog could not be loaded. Check that the backend and database are running."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();
    return () => {
      active = false;
    };
  }, [reloadKey]);

  return {
    products,
    loading,
    error,
    retry: () => {
      setLoading(true);
      setError("");
      setReloadKey((key) => key + 1);
    },
  };
}
