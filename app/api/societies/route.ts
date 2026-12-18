import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeAdmin } from "@/lib/auth";
import { societySchema } from "@/lib/validation";
import { createSociety, getSocietySummaries } from "@/services/societies";

export const GET = handler(async () => {
  await authorizeAdmin();
  return success("Societies loaded.", await getSocietySummaries());
});

export const POST = handler(async (request) => {
  await authorizeAdmin();
  const id = await createSociety(parseWith(societySchema, await readBody(request)));
  return success("Society and pramukh created.", { id }, 201);
});
