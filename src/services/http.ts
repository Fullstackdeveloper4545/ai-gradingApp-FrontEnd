import { getApiBaseUrls } from '../config/api';

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE';
  body?: Record<string, unknown>;
  token?: string;
};

export async function requestApi<T>(
  path: string,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<T> {
  const baseUrls = getApiBaseUrls();
  const networkFailedUrls: string[] = [];

  for (const baseUrl of baseUrls) {
    const url = `${baseUrl}${path}`;
    try {
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.message || `Request failed: ${url}`);
      }
      return payload as T;
    } catch (error) {
      if (error instanceof TypeError) {
        networkFailedUrls.push(url);
        continue;
      }
      throw error;
    }
  }

  throw new Error(
    'Network request failed. Backend unreachable. Start backend and run: adb reverse tcp:5000 tcp:5000',
  );
}
