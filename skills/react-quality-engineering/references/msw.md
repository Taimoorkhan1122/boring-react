# MSW and network behavior

Mock Service Worker intercepts at the network boundary, keeping components/data clients closer to production behavior than mocking `fetch` or Axios methods directly.

## Useful scenarios

Test only states that change user behavior:

- normal success;
- empty result;
- validation/business error;
- auth/permission error;
- server/dependency failure;
- meaningful slow response;
- mutation success/failure;
- optimistic update rollback;
- refetch/stale state when product behavior depends on it.

## Handler discipline

Keep handlers deterministic. Use shared baseline handlers plus test-local overrides for exceptional cases. Reset overrides between tests.

Do not call public internet services from deterministic frontend tests.

## Contract limits

MSW proves frontend behavior against the HTTP contract you model; it does not prove the real backend implements that contract. Pair with backend contract/API tests where the risk warrants it.
