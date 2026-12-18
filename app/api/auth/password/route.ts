import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeUser } from "@/lib/auth";
import { passwordChangeSchema } from "@/lib/validation";
import { changePassword } from "@/services/auth";

export const PUT = handler(async (request) => {
  const user = await authorizeUser();
  const input = parseWith(passwordChangeSchema, await readBody(request));
  await changePassword(user.id, input);
  return success("Password changed.");
});
