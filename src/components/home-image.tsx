import { existsSync, readFileSync } from "node:fs";
import { getImageProps } from "next/image";

// npm run build generates these from the originals. Direct Next.js runs
// without the manifest still use the standard responsive image optimizer.
const manifest = "public/optimized/images.json";
const variants: Record<string, string> = existsSync(manifest)
  ? JSON.parse(readFileSync(manifest, "utf8")) : {};

export function HomeImage({ src, sizes, alt = "", priority = false }: {
  src: string; sizes: string; alt?: string; priority?: boolean;
}) {
  const { props } = getImageProps({
    src, sizes, alt, fill: true,
    loading: priority ? "eager" : "lazy",
    fetchPriority: priority ? "high" : "low",
  });
  return (
    <picture className="contents">
      {variants[src] && <source type="image/avif" srcSet={variants[src]} sizes={sizes} />}
      <img {...props} alt={alt} />
    </picture>
  );
}
