import { redis, redisReady, type Visit } from "@/lib/visits";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) return Response.json({ error: "ADMIN_PASSWORD is not set on Vercel yet." }, { status: 503 });
  const { password } = (await req.json().catch(() => ({}))) as { password?: string };
  if (password !== pw) return Response.json({ error: "Wrong password." }, { status: 401 });
  if (!redisReady()) return Response.json({ error: "The Redis database is not connected yet." }, { status: 503 });
  const raw = (await redis(["LRANGE", "visits", 0, 19999])) as string[];
  const visits = raw.map((s) => JSON.parse(s) as Visit);
  return Response.json({ visits });
}
