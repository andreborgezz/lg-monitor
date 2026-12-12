import type { VercelRequest, VercelResponse } from "@vercel/node";
import { logoutController } from "../lg-monitor-core/src/controllers/auth.controller.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await logoutController(
    {
      method: req.method,
      body: req.body,
      headers: { cookie: req.headers.cookie },
    },
    res
  );
}
