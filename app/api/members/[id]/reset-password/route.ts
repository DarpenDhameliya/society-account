import { handler } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { resetMemberPassword } from "@/services/members";

export const POST = handler<{ id: string }>(async (_request, { id }) => {
  const actor = await authorizeManager();
  await resetMemberPassword(actor, id);
  return success("Password is now the mobile number.");
});
