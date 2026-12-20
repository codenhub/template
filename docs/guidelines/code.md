---
status: APPROVED
last_updated: 2026-12-19
scope: Coding conventions for every part of the project, in any language.
---

# Coding guidelines

This document holds the coding conventions for every language in the project. The [testing specification](../specs/tests.md) owns how tests are organized and run, and the [security guidelines](security.md) own how code keeps the project's security commitments. The [stack guidelines](stack.md) add the conventions of the project's languages and the tools that check them, such as casing and the format of API documentation.

## Naming

- Casing: each language's convention, which the [stack guidelines](stack.md#naming) name.
- Booleans: prefixed with is, has, can, or should (`isLoading`, `hasPermission`).
- Arrays: plural nouns (`users`, `items`).
- Functions: verb phrases (`calculateTotal`, `fetchUser`).

Name by domain intent. Avoid names that say only the type or the mechanism, such as `data`, `item`, `manager`, or `helper`, unless the scope makes the meaning obvious.

## Architecture and design

- Prefer dependency injection to hard-coding. Whatever makes code hard to test or tied to one environment, such as the clock, randomness, the network, and storage, arrives as a dependency.
- Keep each package's public surface small and intentional.
- Keep dependency direction clear: shared code does not import app-specific code.
- Do not add compatibility layers unless there is a real consumer, persisted data, shipped behavior, or explicit requirement that needs one.
- Do not add a dependency unless simple in-house code is clearly worse.

<!-- Where the project's architecture is recorded (for example `docs/architecture.md`), its layout and dependency direction, runtime boundaries, and what code must do to cross them. -->

### Fix it upstream

When a dependency lacks something or gets it wrong, the fix goes upstream, and the project takes it from a release; a local workaround names the issue it waits on, as [a defect found mid-task](../../CONTRIBUTING.md#a-defect-found-mid-task) describes. That holds for a third-party dependency too, where the project reports the issue rather than fixing it.

## Code

Extract a magic number or string to a named constant when it has domain meaning or is reused. Literal values MAY stay inline when extraction makes code worse, such as protocol literals, header names, package names, CSS selectors, event names, SQL, test fixtures, one-off validation messages, and external API values used once near their boundary.

A function with three or more parameters takes an options object instead, except framework callbacks, test helpers, tiny local functions, and APIs where an object parameter would hide meaning instead of improving it.

## Concurrency and errors

- Run independent asynchronous work concurrently. Waiting for each in turn needs a reason, given where the code does it.
- Do not swallow errors silently.
- Throw or return errors with enough context to debug them.
- Logging is not a substitute for error handling.

## Inputs, failures, and state

Most review findings that hold up are about these, not about style: a [study of the review threads in codenhub/codenhub](https://github.com/codenhub/codenhub/blob/37b44e7adc31f628c94fb9ff8bd257c869f64996/packages/skills/docs/internal/coding-skill-research.md), a monorepo whose code agents wrote, records the evidence.

- Validate input from outside the code's control after it is converted, against the limits of what consumes it: `--timeout 1e308` passes "positive number" and then overflows the timer, which fires almost immediately. Reject empty, whitespace-only, NaN, Infinity, and partial numbers such as `10s`.
- When required input is missing or matches nothing, fail with a message naming it. A run whose required input was absent never reports success.
- Hold unsaved changes in memory freely; that needs no write. Mark them as saved, such as a record's saved status or a cache entry's committed flag, only after the write succeeds, and never swallow a write error. A record shown as saved whose write failed is lost the next time the process restarts, and nobody was told.
- Apply a new option or fix to every path the same input or behavior flows through: each source of the value, sync and async variants, create and update, and every caller. Name any path left out, with the reason.
- A hand-written parser rejects syntax it does not support, naming the file and line, instead of reading it as data.
- Keep input order and any order a contract defines; sort output whose order is unspecified by a defined key with a tie-breaker.

## Testing

- One behavior per test, named by the behavior it proves, as a sentence (`returns an empty list when the input is null`).
- Mock the network, timers, and browser APIs. Test code whose job is file or database access against a real temporary directory or database where practical, and mock them elsewhere. Pure logic is tested directly.
- Give each behavior decision a test that fails when the decision is reversed, and see a new test fail before keeping it.
- A test that writes files uses its own directory under the system temporary directory, never the package or the current directory, and removes it afterwards.
- Poll for a condition instead of sleeping a fixed time.
- A change in behavior changes its tests in the same change.

Rejected: mocking the filesystem and storage everywhere, because a mock answers only what the test tells it, so it cannot show containment, symlink, and stale-output bugs, such as those found in review threads on [codenhub/codenhub#24](https://github.com/codenhub/codenhub/pull/24#discussion_r3875960231), [#25](https://github.com/codenhub/codenhub/pull/25#discussion_r3888570403), and [#293](https://github.com/codenhub/codenhub/pull/293#discussion_r4304630356); a real temporary directory does.

## Documentation in code

- Comments explain why, not what or how.
- Remove redundant comments, decorations, and outdated docs, in the change that makes them outdated.

Every symbol a published package exports is that package's API and MUST have API documentation in source, even when a README also documents it, in the format the [stack guidelines](stack.md) give. A private package's exports SHOULD have it too: their callers are the project's own code, which a reviewer can read, so a missing entry costs less there. The documentation describes the caller-facing purpose, important inputs, return values or side effects, and observable failure, including the states a caller must handle and the conditions under which it fails. It MUST NOT restate the type signature in prose or describe private implementation details. An example in it MUST be realistic and work against the current API.

When a change touches a package's exports or its observable behavior or failures, it updates the API documentation and every README or document describing them in the same change. Whether every export is documented, and how well, is a review responsibility unless the project enforces it, as the stack guidelines then record.

## Formatting, linting, and type checking

- Code MUST pass `{{verify}}`. [Workspace](../workspace.md) lists what it runs.
- Do not fight the formatter's output.
- Lint rules are enforceable project policy. Change the rule, or add a scoped override with its reason recorded, rather than ignoring it broadly. A local suppression comment says why it is there.

<!-- Conventions that hold across the project's languages and are not in the stack guidelines. A second language with its own naming, formatter, and linter goes in the stack guidelines. -->
