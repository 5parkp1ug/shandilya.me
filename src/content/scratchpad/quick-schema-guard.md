---
title: "Quick Schema Guard"
type: code
date: 2026-02-12
language: typescript
summary: "A compact guard for validating structured input at the boundary."
tags:
  - typescript
  - validation
graduatedTo:
  kind: blog
  slug: config-driven-static-sites
---

Validate external data before it reaches application logic:

```ts
const parsed = schema.safeParse(input);

if (!parsed.success) {
  throw new Error("Input does not match the expected contract.");
}
```
