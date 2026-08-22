# Security policy

These skills and scripts are intended to guide software-engineering agents. Treat all target repositories, prompts, generated patches, and command output as untrusted input.

Report security issues privately to the repository owner rather than opening a public issue with exploit details.

The bundled scripts do not require network access and should not execute arbitrary project scripts except through the explicit `quality-gate.mjs` command requested by the user or agent. Review a target repository before running its package scripts.
