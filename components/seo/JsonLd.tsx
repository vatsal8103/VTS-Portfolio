'use client';

import { useEffect } from 'react';

interface JsonLdProps {
  data: Record<string, unknown>;
  id?: string;
}

/**
 * Component to inject JSON-LD structured data into the page head
 */
export function JsonLd({ data, id }: JsonLdProps) {
  useEffect(() => {
    const scriptId = id || 'json-ld';
    const existingScript = document.getElementById(scriptId);

    if (existingScript) {
      existingScript.textContent = JSON.stringify(data);
    } else {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(data);
      document.head.appendChild(script);

      return () => {
        document.head.removeChild(script);
      };
    }
  }, [data, id]);

  return null;
}

/**
 * Server-side JSON-LD component that renders as a script tag
 */
export function JsonLdScript({ data, id }: JsonLdProps) {
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}