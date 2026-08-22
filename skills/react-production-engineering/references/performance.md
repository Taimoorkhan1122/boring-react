# Performance doctrine

Optimize user-visible bottlenecks in descending order of leverage.

## Priority order

1. request/data waterfalls;
2. JavaScript shipped and parsed;
3. server/client rendering boundary;
4. images, fonts, and third-party scripts;
5. rendering hot paths and DOM size;
6. micro-optimizations.

## Core Web Vitals targets

Use field data when available and evaluate the 75th percentile:

- LCP <= 2.5 s;
- INP <= 200 ms;
- CLS <= 0.1.

Lab tools are regression signals; they do not replace real-user monitoring.

## Practical rules

- Start independent work concurrently.
- Lazy-load non-critical heavy features; do not lazy-load likely LCP content.
- Reserve image/media dimensions to avoid layout shift.
- Prefer smaller/direct imports when barrel imports materially harm tree-shaking/startup.
- Virtualize only genuinely large lists; virtualization adds complexity and accessibility considerations.
- Do not keep thousands of hidden DOM nodes mounted.
- Measure third-party script impact.
- Test important interactions under realistic mobile CPU/network conditions.
- Debounce/throttle only when interaction semantics remain correct.

## Rerenders

Do not infer a performance problem merely from a rerender. Profile. A cheap rerender can be preferable to memoization complexity. Fix ownership and component boundaries first.
