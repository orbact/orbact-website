import Image, { type ImageProps } from "next/image";
import type { ImageRef } from "@/lib/content/types";

type SmartImageProps = Omit<ImageProps, "src" | "alt" | "width" | "height" | "sizes"> & {
  image: ImageRef;
  /** Required: the rendered width per breakpoint, e.g. "(min-width: 1024px) 50vw, 100vw". */
  sizes: string;
  /** Overrides image.alt; pass "" only for decorative images. */
  alt?: string;
};

/** next/image over an ImageRef, so alt and sizes can never be forgotten. */
export function SmartImage({ image, sizes, alt = image.alt, fill, ...rest }: SmartImageProps) {
  const dims = fill ? { fill } : { width: image.width, height: image.height };
  return <Image src={image.src} alt={alt} sizes={sizes} {...dims} {...rest} />;
}
