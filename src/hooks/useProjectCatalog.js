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
 * metadata only overlays known slugs; it cannot invent project status,
 * disciplines, tools, galleries or case-study evidence.
 */
export default function useProjectCatalog() {
  const [catalog, setCatalog] = useState(localProjects);

  useEffect(() => {
    let active = true;
    loadPublishedCatalog()
      .then((remoteProjects) => {
        if (!active || remoteProjects.length === 0) return;
        setCatalog(mergePublishedProjectMetadata(localProjects, remoteProjects));
      })
      .catch(() => {
        // The local project catalogue remains available when the API is offline.
      });
    return () => { active = false; };
  }, []);

  return catalog;
}
