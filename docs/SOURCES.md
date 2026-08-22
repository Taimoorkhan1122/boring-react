# Sources and adaptation policy

This repository synthesizes engineering rules; it does not vendor third-party skills verbatim.

## Agent Skills and harness design

- Agent Skills specification: https://agentskills.io/specification
- OpenAI Skills overview: https://help.openai.com/en/articles/20001066
- OpenAI Academy — Using skills: https://openai.com/academy/skills/
- OpenAI harness engineering: https://openai.com/index/harness-engineering/

Key adaptations:

- `SKILL.md` is the activation-time playbook, not an encyclopedia.
- Detailed knowledge lives in focused `references/` files.
- Scripts are self-contained and fail with actionable diagnostics.
- Important behavior has eval coverage.

## React ecosystem

- React documentation: https://react.dev/
- Vercel agent resources: https://vercel.com/docs/agent-resources/skills
- Next.js documentation: https://nextjs.org/docs
- Vite documentation: https://vite.dev/
- TanStack Query: https://tanstack.com/query/latest
- shadcn/ui: https://ui.shadcn.com/

## Accessibility and web performance

- WCAG 2.2: https://www.w3.org/TR/WCAG22/
- web.dev Core Web Vitals: https://web.dev/articles/vitals

## Testing

- Playwright best practices: https://playwright.dev/docs/best-practices
- Testing Library query priority: https://testing-library.com/docs/queries/about/
- MSW: https://mswjs.io/

## Source skills supplied for review

- LambdaTest/TestMu Playwright skill: https://github.com/LambdaTest/agent-skills/tree/main/playwright-skill
- Google Labs shadcn-ui: https://officialskills.sh/google-labs-code/skills/shadcn-ui
- Google Labs react-components: https://officialskills.sh/google-labs-code/skills/react-components
- Google Labs stitch-loop: https://officialskills.sh/google-labs-code/skills/stitch-loop
- Browserbase ui-test: https://officialskills.sh/browserbase/skills/ui-test
- GSAP React: https://officialskills.sh/greensock/skills/gsap-react
- Microsoft frontend-design-review: https://officialskills.sh/microsoft/skills/frontend-design-review

## Policy

When a fast-moving framework rule matters, the agent should prefer current official documentation over a stale reference. The references here encode durable defaults and decision criteria rather than pretending to freeze every framework API forever.
