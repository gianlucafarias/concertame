import type {
  AuthIdentity,
  Booking,
  BookingSlot,
  ClientProfile,
  Conversation,
  Message,
  Notification,
  ProfessionalProfile,
  ProfessionalSummary,
  Quote,
  RequestTimelineEntry,
  ServiceCategory,
  ServiceRequest,
} from "@concertame/domain";

type HttpMethod = "GET" | "POST";

export interface ApiClientOptions {
  baseUrl: string;
  fetchFn?: typeof fetch;
  headers?: HeadersInit;
}

export interface ChatRealtimeOptions {
  WebSocketImpl?: typeof WebSocket;
  headers?: Record<string, string>;
}

export interface UserEventsClientOptions {
  EventSourceImpl?: typeof EventSource;
  headers?: Record<string, string>;
}

export interface UserEventEnvelope {
  type: string;
  emittedAt: string;
  payload: Record<string, unknown>;
}

interface ApiErrorPayload {
  message: string;
}

const withQuery = (path: string, query?: Record<string, string | number | boolean | undefined>): string => {
  if (!query) return path;
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined) {
      searchParams.set(key, String(value));
    }
  }
  const queryString = searchParams.toString();
  return queryString ? `${path}?${queryString}` : path;
};

export class ApiClient {
  private readonly baseUrl: string;
  private readonly fetchFn: typeof fetch;
  private readonly headers?: HeadersInit;

  constructor(options: ApiClientOptions) {
    this.baseUrl = options.baseUrl.replace(/\/$/, "");
    this.fetchFn = options.fetchFn ?? fetch;
    this.headers = options.headers;
  }

  async get<TResponse>(path: string, query?: Record<string, string | number | boolean | undefined>): Promise<TResponse> {
    return this.request<TResponse>("GET", withQuery(path, query));
  }

  async post<TResponse>(path: string, body?: unknown, headers?: HeadersInit): Promise<TResponse> {
    return this.request<TResponse>("POST", path, body, headers);
  }

  private async request<TResponse>(
    method: HttpMethod,
    path: string,
    body?: unknown,
    headers?: HeadersInit,
  ): Promise<TResponse> {
    const response = await this.fetchFn(`${this.baseUrl}${path}`, {
      method,
      headers: {
        "content-type": "application/json",
        ...this.normalizeHeaders(this.headers),
        ...this.normalizeHeaders(headers),
      },
      body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      const errorBody = (await response.json()) as ApiErrorPayload;
      throw new Error(errorBody.message);
    }

    return response.json() as Promise<TResponse>;
  }

  private normalizeHeaders(headers?: HeadersInit): Record<string, string> {
    if (!headers) return {};
    if (headers instanceof Headers) {
      const normalized: Record<string, string> = {};
      headers.forEach((value, key) => {
        normalized[key] = value;
      });
      return normalized;
    }
    if (Array.isArray(headers)) {
      return Object.fromEntries(headers);
    }
    return headers;
  }
}

export class AuthSession {
  constructor(private readonly api: ApiClient) {}

  getSession(): Promise<{ identity: AuthIdentity }> {
    return this.api.get("/v1/auth/session");
  }

  getCurrentUser(): Promise<{ identity: AuthIdentity; clientProfile?: ClientProfile }> {
    return this.api.get("/v1/me");
  }
}

export class SearchClient {
  constructor(private readonly api: ApiClient) {}

  listCategories(): Promise<ServiceCategory[]> {
    return this.api.get("/v1/categories");
  }

  searchProfessionals(query: {
    categoryId?: string;
    neighborhood?: string;
    radiusKm?: number;
    urgency?: string;
    maxStartingPriceCents?: number;
    minRating?: number;
    onlyAvailableToday?: boolean;
  }): Promise<{ results: ProfessionalSummary[] }> {
    return this.api.get("/v1/search", query);
  }

  listProfessionals(): Promise<ProfessionalSummary[]> {
    return this.api.get("/v1/professionals");
  }

  getProfessional(slug: string): Promise<ProfessionalProfile> {
    return this.api.get(`/v1/professionals/${slug}`);
  }

  getAvailability(professionalId: string): Promise<BookingSlot[]> {
    return this.api.get(`/v1/professionals/${professionalId}/availability`);
  }
}

export class RequestsClient {
  constructor(private readonly api: ApiClient) {}

  listRequests(): Promise<ServiceRequest[]> {
    return this.api.get("/v1/requests");
  }

  createRequest(input: {
    professionalId: string;
    categoryId: string;
    urgency: "urgent" | "today" | "scheduled";
    serviceAddress: string;
    neighborhood: string;
    issueTitle: string;
    details: string;
    intakeSummary: string;
    requestedWindow: string;
  }, options?: { idempotencyKey?: string }): Promise<{
    request: ServiceRequest;
    timelineEntry: RequestTimelineEntry;
    idempotentReplay: boolean;
  }> {
    return this.api.post("/v1/requests", input, options?.idempotencyKey ? { "idempotency-key": options.idempotencyKey } : undefined);
  }

  getRequest(requestId: string): Promise<{ request: ServiceRequest; timeline: RequestTimelineEntry[] }> {
    return this.api.get(`/v1/requests/${requestId}`);
  }

  acceptRequest(requestId: string): Promise<ServiceRequest> {
    return this.api.post(`/v1/requests/${requestId}/accept`);
  }

  rejectRequest(requestId: string): Promise<ServiceRequest> {
    return this.api.post(`/v1/requests/${requestId}/reject`);
  }

  getQuote(requestId: string): Promise<Quote> {
    return this.api.get(`/v1/requests/${requestId}/quote`);
  }

  createQuote(requestId: string, input: {
    scope: string;
    notes?: string;
    expiresAt: string;
    lineItems: Array<{
      id: string;
      label: string;
      detail: string;
      amountCents: number;
    }>;
  }): Promise<Quote> {
    return this.api.post(`/v1/requests/${requestId}/quote`, input);
  }

  approveQuote(requestId: string): Promise<Quote> {
    return this.api.post(`/v1/requests/${requestId}/quote/approve`);
  }

  confirmBooking(requestId: string, slotId: string): Promise<Booking> {
    return this.api.post(`/v1/requests/${requestId}/booking`, { slotId });
  }

  getConversation(requestId: string): Promise<Conversation> {
    return this.api.get(`/v1/requests/${requestId}/conversation`);
  }

  listMessages(conversationId: string): Promise<Message[]> {
    return this.api.get(`/v1/conversations/${conversationId}/messages`);
  }

  sendMessage(conversationId: string, body: string): Promise<Message> {
    return this.api.post(`/v1/conversations/${conversationId}/messages`, { body });
  }

  listNotifications(): Promise<Notification[]> {
    return this.api.get("/v1/notifications");
  }
}

export class ChatRealtimeClient {
  private readonly WebSocketImpl: typeof WebSocket;
  private readonly headers?: Record<string, string>;

  constructor(private readonly baseUrl: string, options: ChatRealtimeOptions = {}) {
    this.WebSocketImpl = options.WebSocketImpl ?? WebSocket;
    this.headers = options.headers;
  }

  connect(conversationId: string, onMessage: (message: Message) => void): WebSocket {
    const websocketUrl = this.baseUrl
      .replace(/^http/, "ws")
      .replace(/\/$/, "");
    const socket = new this.WebSocketImpl(`${websocketUrl}/v1/ws/conversations/${conversationId}`, {
      headers: this.headers,
    } as unknown as string[]);

    socket.addEventListener("message", (event) => {
      const decoded = JSON.parse(String(event.data)) as { payload?: Message };
      if (decoded.payload) {
        onMessage(decoded.payload);
      }
    });

    return socket;
  }
}

export class UserEventsClient {
  private readonly EventSourceImpl: typeof EventSource;
  private readonly headers?: Record<string, string>;

  constructor(private readonly baseUrl: string, options: UserEventsClientOptions = {}) {
    this.EventSourceImpl = options.EventSourceImpl ?? EventSource;
    this.headers = options.headers;
  }

  subscribe(onEvent: (event: UserEventEnvelope) => void): EventSource {
    const url = `${this.baseUrl.replace(/\/$/, "")}/v1/events`;
    const source = new this.EventSourceImpl(url, {
      withCredentials: true,
      headers: this.headers,
    } as unknown as EventSourceInit);
    source.addEventListener("message", (event) => {
      onEvent(JSON.parse(event.data) as UserEventEnvelope);
    });
    source.addEventListener("request_status_changed", (event) => {
      onEvent(JSON.parse((event as MessageEvent).data) as UserEventEnvelope);
    });
    source.addEventListener("quote.created", (event) => {
      onEvent(JSON.parse((event as MessageEvent).data) as UserEventEnvelope);
    });
    source.addEventListener("quote.approved", (event) => {
      onEvent(JSON.parse((event as MessageEvent).data) as UserEventEnvelope);
    });
    source.addEventListener("booking.confirmed", (event) => {
      onEvent(JSON.parse((event as MessageEvent).data) as UserEventEnvelope);
    });
    source.addEventListener("message.sent", (event) => {
      onEvent(JSON.parse((event as MessageEvent).data) as UserEventEnvelope);
    });
    return source;
  }
}
