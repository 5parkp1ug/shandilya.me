declare module 'cloudflare:workers' {
  export const env: Record<string, unknown>;
}

declare module '*.yaml?raw' {
  const contents: string;
  export default contents;
}
