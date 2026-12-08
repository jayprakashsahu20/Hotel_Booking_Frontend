import { useEffect } from 'react';

/**
 * Updates document.title while the component is mounted.
 */
export function useDocumentTitle(title) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title ? `${title} | Aurelia Stays` : 'Aurelia Stays — Curated Hotels & Resorts';
    return () => {
      document.title = prevTitle;
    };
  }, [title]);
}
