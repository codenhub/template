---
status: IMPLEMENTED
last_updated: 2026-12-19
scope: The CI workflow, the shared setup action, action pinning, dependency updates, and branch protection.
---

# Continuous integration

`.github/workflows/ci.yml` verifies every pull request, every merge-queue check, and, unless the project requires a merge queue, every push to `main`. It runs the same gate a contributor runs locally, `{{verify}}`, so a green run means the gate passed rather than that some CI-only approximation of it did. [Workspace](workspace.md) says what each check guarantees.

## Toolchain

CI reads the versions [Workspace](workspace.md#toolchain) declares rather than repeating them, so local and CI runs resolve the same ones.

Setup, the toolchain and an install from the lockfile, lives in the composite action `.github/actions/setup`, so every job that needs the project sets it up the same way. A lockfile that disagrees with the manifests fails the install rather than being rewritten in CI.

## The workflow

<!-- The workflow's jobs. A project that adds jobs or changes what `Verify` runs updates the table. -->

| Job      | Runner          | Runs                                                |
| -------- | --------------- | --------------------------------------------------- |
| `Verify` | `ubuntu-latest` | `{{verify}}`, then the `Working tree is clean` step |

By default there is no change-based selection: every run checks the whole workspace. A check that skips part of the workspace on a pull request lets that part reach `main` unverified, and a selection has to be maintained and can be wrong in ways a green run hides. A project whose full run grows too slow to wait for adds selection then, under three rules:

- **The whole workspace is checked before the merge lands.** A merge queue does that: it runs the full check on the merge result and drops a pull request that fails it. A push run on `main` only reports afterwards, once the failure is already there. Without a queue, pull requests go green on their own packages while their merges fail on `main`, in packages those pull requests never touched ([codenhub/codenhub@702af904](https://github.com/codenhub/codenhub/commit/702af904)).
- **A change to `.github/` runs everything.** A workflow or the setup action belongs to no package, so a selection by changed package selects nothing, and the run passes without exercising the change it was opened for ([codenhub/codenhub@3d9bfe8a](https://github.com/codenhub/codenhub/commit/3d9bfe8a)).
- **The run asserts the ref it compares against.** A selection that compares against the base branch needs that ref in the checkout (`fetch-depth: 0`), and the job checks the ref exists before selecting: a tool that falls back to working-tree changes when the ref is missing would, in CI, check nothing and report success.

`Working tree is clean` fails when a check has left a tracked or untracked file changed. A check that writes has changed what it was checking, so it is reported rather than passing.

Runs for the same pull request cancel each other, because only the newest push is worth a verdict. A merge-queue run or a push to `main` is never cancelled: each is the authoritative check of a commit, so it is grouped by commit rather than branch, since GitHub cancels a group's pending run when another arrives, whatever `cancel-in-progress` says. A project that requires a merge queue removes the `push` trigger, since the queue lands the exact commit it checked. The workflow's token is read-only (`permissions: contents: read`); a job that needs more asks for it on that job alone.

<!-- Project-specific jobs, such as browser suites, a native build, a container image, or a database service, with what each runs and why it is a job of its own. -->

## Changing the workflow

Prefer adding a check to the gate over adding a step to the workflow. A step only CI can run is a step nobody can reproduce before pushing, and that is how CI turns into a second build system.

### Pinning third-party actions

Every action from another repository is referenced by full commit SHA, with the release it corresponds to in a trailing comment:

```yaml
uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
```

A tag is a mutable pointer. `@v7` resolves to whatever its owner last pointed it at, so a compromised or simply retagged release changes what runs here without any change landing in this repository. A SHA cannot move, which turns an action upgrade into a reviewable diff. The comment carries the human-readable version, because a bare SHA says nothing about how far behind it is.

The rule is all or nothing on purpose. Pinning some actions and not others is worse than pinning none: a reader cannot tell a reference that was reviewed from one that was missed. Adding an action means resolving its SHA in the same change. The repository's Actions settings can enforce the rule, refusing any workflow that references another repository's action by anything but a full SHA; that setting is dashboard state, so turn it on when the repository is created.

`./.github/actions/setup` is deliberately not pinned. It is a path in this repository, already versioned by the commit under test.

For a hand upgrade, resolve the new SHA with `gh` and update the comment alongside it:

```sh
gh api repos/actions/checkout/commits/v7.0.1 --jq .sha
```

## Dependency updates

`.github/dependabot.yml` proposes weekly updates for the GitHub Actions, including the composite actions under `.github/actions/`, and for the stack's dependencies, as [Workspace](workspace.md#versions) describes. It moves an action's SHA and its version comment together, so a pin and its label cannot drift apart. Every update pull request is labelled `type:chore`.

The groups take minor and patch updates only, one pull request a week per ecosystem and listed directory, so the workflows and `.github/actions/*` can each get one. A major update arrives as a pull request of its own: it is a decision that may need code changes, and inside a group it would hold the routine updates back.

A dependency held back for a known breakage gets an `ignore` entry with the reason and the condition for removing it.

Renovate does the same job, and was rejected: it runs as a GitHub App with a configuration of its own, while Dependabot is built into GitHub and already raises the repository's security updates.

## Branch protection

The workflow reports; it does not block on its own. What blocks is a branch protection rule or a ruleset on `main`, repository settings no file here can enforce. A ruleset does the same job with more control, and either works if nobody can bypass it. The recommended configuration:

| Setting                | Value                                 |
| ---------------------- | ------------------------------------- |
| Required status checks | `Verify`, from the GitHub Actions app |
| Pull request required  | Yes                                   |
| Enforced for admins    | Yes, with no bypass actors            |
| Force pushes, deletion | Refused                               |

Binding the checks to the GitHub Actions app stops any other integration from reporting a passing check under the same name. Admin enforcement is what makes the rest hold: without it, a maintainer's direct push to `main` is stopped only by the `pre-push` hook, which `--no-verify` skips.

Turn on "Automatically delete head branches" in the repository's general settings too; it is available on every plan. Deleting a merged branch is what makes GitHub retarget a pull request built on it to that branch's own base. With the branch left behind, the next pull request merges into it and never reaches `main`.

<!-- The project's actual branch protection, if it differs from the recommendation above, and why: required reviews, extra required checks, up-to-date branches. -->

## Other workflows

The workflow above verifies; it does not deploy, release or publish. A project that does adds a workflow of its own and documents it here. The one below reviews, on request.

<!-- Release, publish, and deployment workflows, with their triggers and credentials, and what CI still does not cover. -->

### Claude review

`.github/workflows/claude-review.yml` runs `anthropics/claude-code-action` when a pull request comment mentions `@claude`, such as `@claude review`. It is one of the on-demand reviewers [Contributing](../CONTRIBUTING.md#ai-review) lists, and never a required check. Each run spends the maintainer's Claude subscription and holds a secret, which shapes the rest:

- **Only maintainers start a run.** The action ignores a mention from anyone without write access, and from bots, since `allowed_non_write_users` and `allowed_bots` are unset. The job's condition also skips a comment from anyone who is not an owner, member, or collaborator before the job joins its per-pull-request queue: a newer pending run replaces a queued one, so a mention the action would reject could otherwise discard a maintainer's review. Rejected: a label as the trigger, which takes triage access, a gate no stronger in practice, and cannot carry instructions or ask again without being removed first.
- **A pull request from a fork is refused** in the first step, since its text could steer Claude toward the token. One worth a review is pushed to a branch here first. CodeQL's `actions/untrusted-checkout` and `actions/untrusted-checkout-toctou` alerts on the head checkout are dismissed as won't fix: only a commenter with write access starts a run, nothing in the run executes the checkout, and the action restores `.claude/` and `.mcp.json` from a trusted branch before Claude reads them.
- **Agent mode, not tag mode.** The workflow passes a `prompt`, so the run posts only what the prompt asks for: one inline comment per finding and a summary of a fixed shape. Tag mode would post a progress comment and grant `git add`, `commit`, `push`, and `rm` wrappers that push with the app's token whatever `contents: read` says. `--disallowedTools` still denies edits and those commands, in case a later version grants them, and `--permission-mode default` keeps Claude to the allowed list and Claude Code's read-only commands, such as `cat` and `grep`, where the action's default, auto mode, may run anything.
- **The app's token is readable during a run.** Claude comments as the Claude GitHub App, reached through the run's OIDC token (`id-token: write`). That token is in Claude's environment, where `gh` needs it, and in the `origin` URL the action writes into `.git/config`, as the action's `docs/security.md` describes; it stops working when the run ends. Anyone can comment on a public repository, so the prompt tells Claude to read only the diff, the description, and the mention, never the comments, and never to print a token: instructions it usually follows, not a guarantee. The checkout saves no token of its own (`persist-credentials: false`). Rejected: denying reads of `.git` tool by tool, which any read-only command left off the list gets past.

The mention reaches Claude through an environment variable and is the only comment it reads, so a focus or context from the conversation goes in it, as in `@claude review, focus on the cache`.

The one secret, `CLAUDE_CODE_OAUTH_TOKEN`, is made with `claude setup-token` while signed in to the Claude account the reviews bill to; which account installed the GitHub App does not matter. Replace it at once if a run's log ever shows it, and revoke it when the workflow is removed.
