import { handler } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { deleteSession } from "@/lib/session";

export const POST = handler(async () => {
  await deleteSession();
  return success("Signed out.");
});
