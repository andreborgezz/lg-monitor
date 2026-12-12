import {
  loginController,
  logoutController,
  sessionController,
  type ControllerRequest,
  type ControllerResponse,
} from "../controllers/auth.controller.js";
import { getUsoController } from "../controllers/uso.controller.js";

export async function rotearApi(
  pathname: string,
  req: ControllerRequest,
  res: ControllerResponse
): Promise<boolean> {
  if (pathname === "/api/login") {
    await loginController(req, res);
    return true;
  }

  if (pathname === "/api/logout") {
    await logoutController(req, res);
    return true;
  }

  if (pathname === "/api/session") {
    await sessionController(req, res);
    return true;
  }

  if (pathname === "/api/uso") {
    await getUsoController(req, res);
    return true;
  }

  return false;
}
