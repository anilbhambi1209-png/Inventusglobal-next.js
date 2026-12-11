interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders JSON-LD structured data cleanly in server components.
 */
export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
