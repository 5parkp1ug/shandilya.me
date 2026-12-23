export interface EdgeEnvironment {
  TURNSTILE_SECRET?: string;
  UMAMI_API_URL?: string;
  UMAMI_WEBSITE_ID?: string;
  UMAMI_API_KEY?: string;
  UMAMI_TOKEN?: string;
  KIT_API_KEY?: string;
}

const requestCounts = new Map<string, { count: number; expiresAt: number }>();

export async function verifyTurnstile(
  request: Request,
  env: EdgeEnvironment,
): Promise<boolean> {
  if (!env.TURNSTILE_SECRET) return false;
  const form = await request.formData();
  const token = form.get('cf-turnstile-response');
  if (typeof token !== 'string' || !token) return false;
  const honeypot = form.get('website');
  if (typeof honeypot === 'string' && honeypot.trim()) return false;

  const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      secret: env.TURNSTILE_SECRET,
      response: token,
      remoteip: request.headers.get('CF-Connecting-IP') ?? '',
    }),
  });
  if (!response.ok) return false;
  const payload = await response.json() as { success?: boolean };
  return payload.success === true;
}

export function rateLimit(request: Request, limit = 10, windowMs = 60_000): boolean {
  const key = request.headers.get('CF-Connecting-IP') ?? 'unknown';
  const now = Date.now();
  const entry = requestCounts.get(key);
  if (!entry || entry.expiresAt <= now) {
    requestCounts.set(key, { count: 1, expiresAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) return false;
  entry.count += 1;
  return true;
}

export function jsonError(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}
