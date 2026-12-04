import { userOrNull } from "@/server/auth";
import { exportUserData } from "@/server/ops";
import { unauthorized } from "@/server/http";

/** KVKK right of access: everything we hold about the user, as JSON. */
export async function GET() {
  const user = await userOrNull();
  if (!user) return unauthorized();
  const data = exportUserData(user.id);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="fabro-verilerim-${new Date().toISOString().slice(0, 10)}.json"`,
    },
  });
}
