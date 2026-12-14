import { useState } from 'react';

/**
 * Page text. The page copy lives in each page's data.js for now; the database holds the
 * content that changes (projects, categories, FAQs, profile, CV, clients). Keeping this
 * hook means a page can switch to database text later without changing its layout.
 */
export default function useContent(page, fallback) {
  const [content] = useState(fallback);
  return { content, source: 'local' };
}
