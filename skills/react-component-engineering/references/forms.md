# Form engineering

## Tool choice

Simple forms can use platform/framework primitives directly. For non-trivial client forms, React Hook Form plus the repository's runtime schema validator is a good default; Zod is a common greenfield choice.

## Field requirements

- visible label by default;
- correct `name`, input `type`, and `autocomplete`;
- instructions only when they help completion;
- explicit required/optional semantics;
- programmatically associated errors;
- preserve entered data after recoverable server failure.

## Validation timing

Validate on submit by default. Add blur/change validation where it helps users correct input earlier without producing noisy errors on every keystroke.

Client validation improves UX but the server remains authoritative.

## Submission

Show a specific pending state and prevent harmful duplicate submissions. Do not disable unrelated parts of the page. For destructive actions, make the consequence clear and use confirmation proportional to impact.

## Authentication forms

Do not block paste/password managers. Use appropriate autocomplete values and avoid clever input transformations that interfere with credential tools.
