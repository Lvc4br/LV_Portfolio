import { useEffect, useState } from "react";
import { projects as localProjects } from "../data/projects.js";
import { fetchPublishedProjects, mergePublishedProjectMetadata } from "../lib/portfolioApi.js";

let publishedCatalogRequest = null;

function loadPublishedCatalog() {
  if (!publishedCatalogRequest) {
    publishedCatalogRequest = fetchPublishedProjects().catch((error) => {
      publishedCatalogRequest = null;
      throw error;
    });
  }
  return publishedCatalogRequest;
}

/**
 * Keep the curated local catalogue as the complete fallback. Public API
 * metadata overlays known slugs and can append complete published projects.
 */
export function useProjectCatalogState() {
  const [catalog, setCatalog] = useState(localProjects);
  const [loading, setLoading] = useState(Boolean(import.meta.env?.VITE_API_BASE_URL?.trim()));

  useEffect(() => {
    let active = true;
    loadPublishedCatalog()
      .then((remoteProjects) => {
        if (!active || remoteProjects.length === 0) return;
        setCatalog(mergePublishedProjectMetadata(localProjects, remoteProjects));
      })
      .catch(() => {
        // The local project catalogue remains available when the API is offline.
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  return { catalog, loading };
}

export default function useProjectCatalog() {
  return useProjectCatalogState().catalog;
}
