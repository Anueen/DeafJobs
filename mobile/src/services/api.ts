const API_URL = process.env.EXPO_PUBLIC_API_URL;

export async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  if (!API_URL) {
    throw new Error("API URL is not configured.");
  }

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 15000);

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      signal: controller.signal,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Request failed.");
    }

    return data as T;

  } catch (error) {
    if (error instanceof Error) {
      if (error.name === "AbortError") {
        throw new Error("Server connection timed out.");
      }

      if (error instanceof TypeError) {
        throw new Error(
          "Cannot connect to DeafJobs server."
        );
      }

      throw error;
    }

    throw new Error("Something went wrong.");

  } finally {
    clearTimeout(timeout);
  }
}

export const checkServer = () =>
  apiRequest<{
    status: string;
    database: string;
    project: string;
  }>("/health");