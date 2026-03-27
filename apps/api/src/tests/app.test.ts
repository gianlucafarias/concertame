import { createDemoDatabase } from "@concertame/database";
import { beforeEach, describe, expect, it } from "vitest";
import { buildApp } from "../app.js";

describe("ConcertaMe API", () => {
  let app: Awaited<ReturnType<typeof buildApp>>;

  beforeEach(async () => {
    app = await buildApp({ store: createDemoDatabase() });
  });

  it("returns ranked professionals for search", async () => {
    const response = await app.inject({
      method: "GET",
      url: "/v1/search?categoryId=cat-plumbing&neighborhood=Eixample",
    });

    expect(response.statusCode).toBe(200);
    const body = response.json() as { results: Array<{ id: string }> };
    expect(body.results[0]?.id).toBe("pro-1");
  });

  it("runs the request -> accept -> quote -> approve -> booking flow", async () => {
    const created = await app.inject({
      method: "POST",
      url: "/v1/requests",
      headers: {
        "x-demo-user-id": "client-1",
      },
      payload: {
        professionalId: "pro-1",
        categoryId: "cat-plumbing",
        urgency: "today",
        serviceAddress: "Carrer del Consell de Cent 100, Barcelona",
        neighborhood: "Eixample",
        issueTitle: "Grifo roto",
        details: "La llave de paso no corta el agua.",
        intakeSummary: "Cocina, pérdida de agua, acceso inmediato.",
        requestedWindow: "Mañana por la mañana",
      },
    });
    expect(created.statusCode).toBe(200);
    const createdBody = created.json() as { request: { id: string } };

    const accepted = await app.inject({
      method: "POST",
      url: `/v1/requests/${createdBody.request.id}/accept`,
      headers: {
        "x-demo-user-id": "pro-user-1",
      },
    });
    expect(accepted.statusCode).toBe(200);

    const quoted = await app.inject({
      method: "POST",
      url: `/v1/requests/${createdBody.request.id}/quote`,
      headers: {
        "x-demo-user-id": "pro-user-1",
      },
      payload: {
        scope: "Sustitución de grifo y revisión de conexiones",
        expiresAt: "2026-03-10T20:00:00.000Z",
        lineItems: [
          {
            id: "line-1",
            label: "Diagnóstico",
            detail: "Revisión en domicilio",
            amountCents: 2500,
          },
          {
            id: "line-2",
            label: "Sustitución",
            detail: "Cambio de grifo estándar",
            amountCents: 5500,
          },
        ],
      },
    });
    expect(quoted.statusCode).toBe(200);

    const approved = await app.inject({
      method: "POST",
      url: `/v1/requests/${createdBody.request.id}/quote/approve`,
      headers: {
        "x-demo-user-id": "client-1",
      },
    });
    expect(approved.statusCode).toBe(200);

    const booking = await app.inject({
      method: "POST",
      url: `/v1/requests/${createdBody.request.id}/booking`,
      headers: {
        "x-demo-user-id": "client-1",
      },
      payload: {
        slotId: "slot-2",
      },
    });
    expect(booking.statusCode).toBe(200);
    expect(booking.json()).toMatchObject({
      requestId: createdBody.request.id,
      professionalId: "pro-1",
      status: "confirmed",
    });
  });

  it("does not duplicate request creation when idempotency key is reused", async () => {
    const payload = {
      professionalId: "pro-1",
      categoryId: "cat-plumbing",
      urgency: "today",
      serviceAddress: "Carrer d'Aragó 1, Barcelona",
      neighborhood: "Eixample",
      issueTitle: "Fuga en lavabo",
      details: "Pierde agua por el latiguillo.",
      intakeSummary: "Baño, fuga ligera.",
      requestedWindow: "Hoy por la tarde",
    };
    const first = await app.inject({
      method: "POST",
      url: "/v1/requests",
      headers: {
        "x-demo-user-id": "client-1",
        "idempotency-key": "req-key-1",
      },
      payload,
    });
    const second = await app.inject({
      method: "POST",
      url: "/v1/requests",
      headers: {
        "x-demo-user-id": "client-1",
        "idempotency-key": "req-key-1",
      },
      payload,
    });

    expect(first.statusCode).toBe(200);
    expect(second.statusCode).toBe(200);
    expect(second.json()).toMatchObject({
      request: {
        id: first.json().request.id,
      },
      idempotentReplay: true,
    });
  });

  it("rejects booking when the client is not the owner", async () => {
    const response = await app.inject({
      method: "POST",
      url: "/v1/requests/req-1/booking",
      headers: {
        "x-demo-user-id": "pro-user-1",
      },
      payload: {
        slotId: "slot-2",
      },
    });

    expect(response.statusCode).toBe(403);
  });
});
