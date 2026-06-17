import { PRESET_MESSAGES } from "@school-door/shared";
import type { Request, Response } from "express";
import type { RuntimeStateService } from "../services/runtimeStateService.js";

export const createMessageController = (state: RuntimeStateService) => ({
  listMessages: (_request: Request, response: Response) => {
    response.json({
      messages: PRESET_MESSAGES,
    });
  },

  listHistory: (_request: Request, response: Response) => {
    response.json({
      history: state.getHistory(),
    });
  },
});
