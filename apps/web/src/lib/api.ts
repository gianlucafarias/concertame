import { ApiClient, RequestsClient, SearchClient } from "@concertame/sdk";
import { mockSearchApi } from "./mock-api";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? "http://127.0.0.1:3001";
const demoUserId = import.meta.env.VITE_DEMO_USER_ID ?? "client-1";
// Default to mock data for the investor demo. Opt out explicitly with VITE_FORCE_MOCK_API=false.
const forceMockApi = import.meta.env.VITE_FORCE_MOCK_API !== "false";

let hasWarnedAboutMockFallback = false;

const warnAboutMockFallback = (reason: string): void => {
  if (hasWarnedAboutMockFallback) {
    return;
  }
  hasWarnedAboutMockFallback = true;
  console.warn(`[concertame] Using mock catalog fallback (${reason}).`);
};

const isBackendUnavailableError = (error: unknown): boolean => {
  if (error instanceof TypeError) {
    return true;
  }
  if (!(error instanceof Error)) {
    return false;
  }
  const message = error.message.toLowerCase();
  return (
    message.includes("failed to fetch") ||
    message.includes("fetch failed") ||
    message.includes("networkerror") ||
    message.includes("load failed")
  );
};

const withMockFallback = async <T>(operation: string, task: () => Promise<T>, fallback: () => Promise<T>): Promise<T> => {
  if (forceMockApi) {
    warnAboutMockFallback(
      import.meta.env.VITE_FORCE_MOCK_API === "true" ? "VITE_FORCE_MOCK_API=true" : "demo mode",
    );
    return fallback();
  }

  try {
    return await task();
  } catch (error) {
    if (!isBackendUnavailableError(error)) {
      throw error;
    }
    warnAboutMockFallback(`${operation} could not reach ${apiBaseUrl}`);
    return fallback();
  }
};

export const apiClient = new ApiClient({
  baseUrl: apiBaseUrl,
  headers: {
    "x-demo-user-id": demoUserId,
  },
});

const networkSearchClient = new SearchClient(apiClient);

export const searchClient = {
  listCategories: () => withMockFallback("listCategories", () => networkSearchClient.listCategories(), () => mockSearchApi.listCategories()),
  searchProfessionals: (query: Parameters<SearchClient["searchProfessionals"]>[0]) =>
    withMockFallback("searchProfessionals", () => networkSearchClient.searchProfessionals(query), () => mockSearchApi.searchProfessionals(query)),
  listProfessionals: () => withMockFallback("listProfessionals", () => networkSearchClient.listProfessionals(), () => mockSearchApi.listProfessionals()),
  getProfessional: (slug: string) =>
    withMockFallback("getProfessional", () => networkSearchClient.getProfessional(slug), () => mockSearchApi.getProfessional(slug)),
  getAvailability: (professionalId: string) =>
    withMockFallback("getAvailability", () => networkSearchClient.getAvailability(professionalId), () => mockSearchApi.getAvailability(professionalId)),
};

export const requestsClient = new RequestsClient(apiClient);
