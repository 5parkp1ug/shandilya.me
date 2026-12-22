export interface HandbookRequest {
  endpoint: string;
  payload: FormData;
}

export async function requestHandbook({ endpoint, payload }: HandbookRequest): Promise<void> {
  if (!endpoint) throw new Error('Handbook delivery is not configured.');

  const response = await fetch(endpoint, {
    method: 'POST',
    body: payload,
    headers: { Accept: 'application/json' },
    credentials: 'omit',
  });
  if (!response.ok) {
    throw new Error(`Handbook request failed with status ${response.status}.`);
  }
}
