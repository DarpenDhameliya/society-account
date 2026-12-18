import { handler, parseWith, readBody } from "@/lib/api/handler";
import { success } from "@/lib/api/response";
import { authorizeManager } from "@/lib/auth";
import { settingsSchema } from "@/lib/validation";
import { updateSettings } from "@/services/society";

export const PUT = handler(async (request) => {
  const { societyId } = await authorizeManager();
  await updateSettings(
    societyId,
    parseWith(settingsSchema, await readBody(request)),
  );
  return success("Settings saved.");
});
