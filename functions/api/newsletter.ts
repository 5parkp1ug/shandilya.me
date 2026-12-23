import { jsonError, rateLimit, verifyTurnstile, type EdgeEnvironment } from '../_lib/security';

export const onRequestPost: PagesFunction<EdgeEnvironment> = async (context) => {
  if (!rateLimit(context.request, 5)) return jsonError('Too many subscription requests.', 429);
  if (!await verifyTurnstile(context.request.clone(), context.env)) {
    return jsonError('Turnstile or honeypot validation failed.', 400);
  }
  return Response.json({ ok: true });
};
