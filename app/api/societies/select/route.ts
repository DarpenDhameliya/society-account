import { z } from "zod";
import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeAdmin } from "@/lib/auth";
import { httpError } from "@/lib/http-error";
import { selectSociety } from "@/lib/session";
import { societyExists } from "@/services/societies";

/** The admin opens a society, and then sees it the way its pramukh does. */
export const POST = handler(async (request) => {
  await authorizeAdmin();
  const { societyId } = parseWith(
    z.object({ societyId: z.string() }),
    await readBody(request),
  );
  if (!(await societyExists(societyId))) {
    throw httpError(404, "This society was not found.");
  }
  await selectSociety(societyId);
  return success("Society opened.");
});
