import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getUsoController } from "../lg-monitor-core/src/controllers/uso.controller.js";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await getUsoController(
    {
      method: req.method,
      headers: { cookie: req.headers.cookie },
    },
    res
  );
}
