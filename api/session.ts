import type { VercelRequest, VercelResponse } from "@vercel/node";
import { sessionController } from "../lg-monitor-core/src/controllers/auth.controller.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await sessionController(
    {
      method: req.method,
      headers: { cookie: req.headers.cookie },
    },
    res
  );
}
