import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function estAutorise(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return process.env.NODE_ENV === "development";
  }
  const auth = request.headers.get("authorization");
  return auth === `Bearer ${secret}`;
}

/**
 * Job de relances automatiques (factures en retard).
 * Planifiez un appel POST quotidien à 9h00 (cron système, Vercel Cron, etc.).
 *
 * Exemple curl :
 * curl -X POST http://localhost:3000/api/cron/relances \
 *   -H "Authorization: Bearer $CRON_SECRET"
 */
export async function POST(request: Request) {
  if (!estAutorise(request)) {
    return NextResponse.json({ error: "Non autorisé." }, { status: 401 });
  }

  try {
    const { executerRelancesCronJob } = await import(
      "@/lib/cron/executer-relances-cron"
    );
    const result = await executerRelancesCronJob();
    return NextResponse.json(result);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Échec du job de relances.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
