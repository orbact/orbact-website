import { headers } from "next/headers";
import "./loader.css";

// Runs while the body parses, after the head's motion script has set data-motion, so a skipped loader never paints.
// The session flag is written on every first view, so the loader shows at most once per tab session.
const loaderScript = `try{var d=document.documentElement,k="orbact-loaded";if(d.getAttribute("data-motion")==="full"&&!sessionStorage.getItem(k))d.setAttribute("data-loader","");sessionStorage.setItem(k,"1")}catch(e){}`;

/**
 * First-visit loader (DESIGN.md §5.16): the ring draws, its gap opens (700ms), then the overlay fades (300ms).
 * Pure CSS once shown. pointer-events: none and no text, so the page underneath paints (and counts for LCP)
 * from the first frame. Skipped under reduced motion and Save-Data (both resolve to data-motion="reduced").
 */
export async function Loader() {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <>
      <script nonce={nonce} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: loaderScript }} />
      <div aria-hidden="true" className="site-loader">
        <svg viewBox="0 0 200 200" width="64" height="64">
          {/* Centre radius and stroke match the logo's annulus (r 54.8–96); the start sits at the gap's leading edge. */}
          <circle className="site-loader-ring" cx="100" cy="100" r="75.4" pathLength="100" transform="rotate(-160 100 100)" />
          <circle className="site-loader-node" cx="46.7" cy="46.7" r="9" />
        </svg>
      </div>
    </>
  );
}
