import { describe, expect, it } from "vitest";
import {
  acceptServiceRequest,
  approveQuote,
  canOpenConversation,
  confirmBooking,
  createQuote,
  createServiceRequest,
  type BookingSlot,
} from "./index.js";

const baseRequest = createServiceRequest({
  id: "req-1",
  clientUserId: "client-1",
  professionalId: "pro-1",
  categoryId: "cat-plumbing",
  urgency: "urgent",
  serviceAddress: "Carrer de Mallorca 10, Barcelona",
  neighborhood: "Eixample",
  issueTitle: "Fuga de agua",
  details: "Pierde agua debajo del lavabo.",
  intakeSummary: "Urgente, cocina, posible fuga en sifón.",
  requestedWindow: "Hoy por la tarde",
}).request;

describe("service request lifecycle", () => {
  it("opens conversation only after the request is accepted", () => {
    expect(canOpenConversation(baseRequest)).toBe(false);
    const accepted = acceptServiceRequest(baseRequest, "pro-1", "conv-1").request;
    expect(canOpenConversation(accepted)).toBe(true);
  });

  it("rejects quote approval outside the quoted state", () => {
    const accepted = acceptServiceRequest(baseRequest, "pro-1", "conv-1").request;
    const quote = createQuote(
      accepted,
      {
        id: "quote-1",
        requestId: accepted.id,
        professionalId: accepted.professionalId,
        expiresAt: "2026-03-12T18:00:00.000Z",
        scope: "Revisión y sustitución de sifón",
        lineItems: [
          {
            id: "line-1",
            label: "Mano de obra",
            detail: "1 visita urgente",
            amountCents: 9000,
          },
        ],
      },
      "pro-1",
    ).quote;

    expect(() => approveQuote(baseRequest, quote, "client-1")).toThrow("Invalid service request transition");
  });

  it("prevents overbooking when confirming a booking", () => {
    const accepted = acceptServiceRequest(baseRequest, "pro-1", "conv-1").request;
    const quoted = createQuote(
      accepted,
      {
        id: "quote-1",
        requestId: accepted.id,
        professionalId: accepted.professionalId,
        expiresAt: "2026-03-12T18:00:00.000Z",
        scope: "Revisión y sustitución de sifón",
        lineItems: [
          {
            id: "line-1",
            label: "Mano de obra",
            detail: "1 visita urgente",
            amountCents: 9000,
          },
        ],
      },
      "pro-1",
    );
    const approved = approveQuote(quoted.request, quoted.quote, "client-1").request;
    const slot: BookingSlot = {
      id: "slot-1",
      professionalId: "pro-1",
      startAt: "2026-03-10T14:00:00.000Z",
      endAt: "2026-03-10T15:00:00.000Z",
      timezone: "Europe/Madrid",
      available: true,
      label: "Martes 15:00",
    };

    expect(() =>
      confirmBooking(
        approved,
        slot,
        [
          {
            startAt: "2026-03-10T14:30:00.000Z",
            endAt: "2026-03-10T15:30:00.000Z",
          },
        ],
        "client-1",
        "booking-1",
        "client-1",
      ),
    ).toThrow("conflicts");
  });
});
