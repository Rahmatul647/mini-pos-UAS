import { Request, Response } from "express";
import { authService } from "../container";

export class AuthController {
  public static login(req: Request, res: Response): void {
    const { username, password } = req.body as { username: string; password: string };
    const user = authService.login(username, password);
    res.json(user.toJSON());
  }
}
