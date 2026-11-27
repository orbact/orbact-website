import { draftMode } from "next/headers";
import { redirect } from "next/navigation";

// GET because Presentation's "disable preview" opens it as a link; the only effect is leaving preview.
export async function GET() {
  (await draftMode()).disable();
  redirect("/");
}
