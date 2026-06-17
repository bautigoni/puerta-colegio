import type { Request, Response } from "express";
import type { RuntimeStateService } from "../services/runtimeStateService.js";

export const createHealthController = (state: RuntimeStateService) => ({
  health: (_request: Request, response: Response) => {
    response.json({
      ok: true,
      uptime: process.uptime(),
      presence: state.getPresence(),
    });
  },
});
