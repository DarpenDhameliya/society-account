import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { loginSchema } from "@/lib/validation";
import { signIn } from "@/services/auth";

export const POST = handler(async (request) => {
  const { mobile, password } = parseWith(loginSchema, await readBody(request));
  await signIn(mobile, password);
  return success("Signed in.");
});
