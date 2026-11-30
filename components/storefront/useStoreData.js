"use client";

import { useEffect, useState } from "react";

// Tiny shared cache so the header, footer and pages don't each refetch
// the same category / tag lists on every navigation.
const cache = new Map();

function load(key, url, pick) {
  if (!cache.has(key)) {
    const p = fetch(url)
      .then((r) => r.json())
      .then((d) => {
        // don't cache a failed response — let the next mount retry
        if (!d?.success) throw new Error(d?.error || "request failed");
        return pick(d);
      })
      .catch((err) => {
        console.error(`Failed to load ${key}`, err);
        cache.delete(key);
        return [];
      });
    cache.set(key, p);
  }
  return cache.get(key);
}

function useList(key, url, pick) {
  const [list, setList] = useState([]);
  useEffect(() => {
    let cancelled = false;
    load(key, url, pick).then((data) => {
      if (!cancelled) setList(data);
    });
    return () => {
      cancelled = true;
    };
  }, [key, url, pick]);
  return list;
}

const pickCategories = (d) => (d?.success ? d.data.filter((c) => c.is_active !== false) : []);
const pickTags = (d) => (d?.success ? d.data : []);

/** Active categories, sorted by admin position. */
export function useCategories() {
  return useList("categories", `${process.env.API}/category`, pickCategories);
}

/** Top-level categories only (no parent). */
export function useTopCategories() {
  return useCategories().filter((c) => !c.parent_id);
}

/** Active tags — shown on the storefront as "occasions". */
export function useOccasions() {
  return useList("tags", `${process.env.API}/tags`, pickTags);
}
