import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { memberSchema, readMemberBody } from "@/lib/validation";
import { getMembers, saveMember } from "@/services/members";

export const GET = handler(async () => {
  const actor = await authorizeManager();
  return success("Members loaded.", await getMembers(actor.societyId));
});

export const POST = handler(async (request) => {
  const actor = await authorizeManager();
  const body = readMemberBody(await readBody(request));
  await saveMember(actor, parseWith(memberSchema, body));
  return success("Member added.", null, 201);
});
