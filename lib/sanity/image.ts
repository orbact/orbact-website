import { createImageUrlBuilder } from "@sanity/image-url";
import { sanityConfig } from "./client";

/**
 * Builder for resized CDN URLs, e.g. `imageBuilder?.image(imageRef.src).width(1200).url()` for OG images.
 * ImageRef.src from Sanity is already a full cdn.sanity.io URL, so pages can also use it as-is with next/image.
 */
export const imageBuilder = sanityConfig ? createImageUrlBuilder(sanityConfig) : null;
