import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { memberSchema, readMemberBody } from "@/lib/validation";
import { removeMember, saveMember } from "@/services/members";

export const PUT = handler<{ id: string }>(async (request, { id }) => {
  const actor = await authorizeManager();
  const body = readMemberBody(await readBody(request));
  await saveMember(actor, parseWith(memberSchema, body), id);
  return success("Member updated.");
});

export const DELETE = handler<{ id: string }>(async (_request, { id }) => {
  const actor = await authorizeManager();
  await removeMember(actor, id);
  return success("Member removed.");
});
