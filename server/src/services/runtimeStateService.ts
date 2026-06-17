import { randomUUID } from "node:crypto";
import type {
  ActionHistoryEntry,
  ClientRegistration,
  PresenceState,
  PortalRole,
} from "@school-door/shared";

interface RegisteredClient extends ClientRegistration {
  socketId: string;
  registeredAt: string;
}

export class RuntimeStateService {
  private readonly clients = new Map<string, RegisteredClient>();
  private history: ActionHistoryEntry[] = [];
  private liveVoiceSessions = new Set<string>();

  register(socketId: string, registration: ClientRegistration) {
    const client: RegisteredClient = {
      ...registration,
      name: registration.name?.trim() || this.defaultName(registration.role),
      socketId,
      registeredAt: new Date().toISOString(),
    };

    this.clients.set(socketId, client);
    return client;
  }

  unregister(socketId: string) {
    this.clients.delete(socketId);
  }

  countByRole(role: PortalRole) {
    let count = 0;
    for (const client of this.clients.values()) {
      if (client.role === role) {
        count += 1;
      }
    }
    return count;
  }

  getPresence(): PresenceState {
    const receiverCount = this.countByRole("receiver");

    return {
      receiverOnline: receiverCount > 0,
      receiverCount,
      operatorCount: this.countByRole("operator"),
      liveVoice: this.liveVoiceSessions.size > 0,
      updatedAt: new Date().toISOString(),
    };
  }

  getHistory() {
    return this.history;
  }

  addHistory(entry: Omit<ActionHistoryEntry, "id" | "createdAt"> & Partial<ActionHistoryEntry>) {
    const item: ActionHistoryEntry = {
      id: entry.id ?? randomUUID(),
      createdAt: entry.createdAt ?? new Date().toISOString(),
      type: entry.type,
      label: entry.label,
      status: entry.status,
      actor: entry.actor,
      detail: entry.detail,
    };

    this.history = [item, ...this.history].slice(0, 30);
    return item;
  }

  updateHistoryStatus(id: string, status: ActionHistoryEntry["status"], detail?: string) {
    this.history = this.history.map((item) =>
      item.id === id
        ? {
            ...item,
            status,
            detail: detail ?? item.detail,
          }
        : item,
    );
  }

  setLiveVoice(sessionId: string, live: boolean) {
    if (live) {
      this.liveVoiceSessions.add(sessionId);
      return;
    }

    this.liveVoiceSessions.delete(sessionId);
  }

  getClient(socketId: string) {
    return this.clients.get(socketId);
  }

  private defaultName(role: PortalRole) {
    return role === "operator" ? "Operador" : "PC receptora";
  }
}
