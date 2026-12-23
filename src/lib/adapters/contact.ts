export interface ContactRequest {
  endpoint: string;
  payload: FormData;
}

export async function submitContactRequest({ endpoint, payload }: ContactRequest): Promise<void> {
  if (!endpoint) throw new Error('Contact delivery is not configured.');
  const response = await fetch(endpoint, {
    method: 'POST',
    body: payload,
    headers: { Accept: 'application/json' },
    credentials: 'omit',
  });
  if (!response.ok) {
    throw new Error(`Contact request failed with status ${response.status}.`);
  }
}
