declare module 'cloudflare:workers' {
  export const env: Record<string, unknown>;
}

declare module '*.yaml?raw' {
  const contents: string;
  export default contents;
}

declare type PagesFunction<Env = unknown> = (context: {
  request: Request;
  env: Env;
  params: Record<string, string>;
  waitUntil(promise: Promise<unknown>): void;
  next(): Promise<Response>;
}) => Response | Promise<Response>;
