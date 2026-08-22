# Flaky test diagnosis

Treat flakiness as a signal until proven otherwise; it can reveal real product races.

Investigate in this order:

1. shared/duplicated test data collision;
2. stale or non-semantic selectors;
3. missing readiness assertion/race;
4. animation/transition lifecycle;
5. shared mutable browser/session/account state;
6. nondeterministic clock/randomness;
7. unstable external dependency;
8. overloaded CI/environment issue;
9. actual product race condition.

Do not start by adding sleeps, broad retries, or larger timeouts. Those approaches often hide the root cause and increase suite duration.

After fixing the cause, a small CI retry policy can remain as infrastructure resilience, but it should not be the explanation for a flaky test.
