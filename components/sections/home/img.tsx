import { getImageProps } from "next/image";
import { preload } from "react-dom";
import type { ImageRef } from "@/lib/content/types";

type ImgProps = {
  image: Pick<ImageRef, "src" | "alt">;
  /** Rendered width per breakpoint; required so the srcset is right. */
  sizes: string;
  alt?: string;
  className?: string;
  /** LCP image: preload in <head> with high fetch priority. */
  priority?: boolean;
  /** Opt out of the global monochrome grade (shell.css): show the picture in its true colours. */
  color?: boolean;
};

/**
 * Optimised <img> filling its positioned parent, built on the server with getImageProps, so the home page ships
 * no next/image client code (budget: DESIGN.md). Same srcset/sizes/AVIF output as <Image fill>.
 */
export function Img({ image, sizes, alt = image.alt, className, priority, color }: ImgProps) {
  const { props } = getImageProps({ src: image.src, alt, fill: true, sizes, ...(priority && { loading: "eager", fetchPriority: "high" }) });
  if (priority) preload(props.src, { as: "image", imageSrcSet: props.srcSet, imageSizes: sizes, fetchPriority: "high" });
  // eslint-disable-next-line @next/next/no-img-element -- getImageProps output is the optimised next/image markup
  return <img {...props} alt={alt} className={className} data-color={color ? "" : undefined} />;
}
