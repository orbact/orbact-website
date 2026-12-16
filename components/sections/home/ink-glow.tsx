import { Play } from "./play";
import "./home.css";

/**
 * A soft orange light that drifts slowly across a black section (DESIGN.md: an orange radial glow on black). It sits
 * behind the content (the host needs `isolate`), sticks to the viewport inside tall slabs, and moves only while on
 * screen under full motion; under reduced motion it rests in the top-left corner.
 */
export function InkGlow() {
  return <Play aria-hidden className="ink-glow" />;
}
