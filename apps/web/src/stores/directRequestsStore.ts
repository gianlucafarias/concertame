import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DirectRequestStatus = "pendiente" | "aceptada" | "rechazada";

export interface DirectRequest {
  id: string;
  professionalId: string;
  professionalName: string;
  professionalInitials: string;
  specialty: string;
  customerName: string;
  customerInitials: string;
  customerArea: string;
  date: string;
  time: string;
  description?: string;
  status: DirectRequestStatus;
  createdAt: Date;
}

interface DirectRequestsState {
  requests: DirectRequest[];
  addRequest: (
    request: Omit<DirectRequest, "id" | "status" | "createdAt">,
  ) => string;
  acceptRequest: (id: string) => void;
  rejectRequest: (id: string) => void;
}

export const useDirectRequestsStore = create<DirectRequestsState>()(
  persist(
    (set) => ({
      requests: [],

      addRequest: (request) => {
        const id = `DR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        set((state) => ({
          requests: [
            {
              ...request,
              id,
              status: "pendiente",
              createdAt: new Date(),
            },
            ...state.requests,
          ],
        }));
        return id;
      },

      acceptRequest: (id) => {
        set((state) => ({
          requests: state.requests.map((request) =>
            request.id === id ? { ...request, status: "aceptada" } : request,
          ),
        }));
      },

      rejectRequest: (id) => {
        set((state) => ({
          requests: state.requests.map((request) =>
            request.id === id ? { ...request, status: "rechazada" } : request,
          ),
        }));
      },
    }),
    {
      name: "concertame-direct-requests",
      partialize: (state) => ({ requests: state.requests }),
      merge: (persistedState, currentState) => {
        const persistedRequests =
          (persistedState as Partial<DirectRequestsState> | undefined)?.requests?.map((request) => ({
            ...request,
            createdAt: new Date(request.createdAt),
          })) ?? currentState.requests;

        return {
          ...currentState,
          ...(persistedState as Partial<DirectRequestsState> | undefined),
          requests: persistedRequests,
        };
      },
    },
  ),
);
