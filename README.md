# Does this feature need a background worker?

A report takes 90 seconds. The request times out in 10. The customer can
close the tab, and the report still needs to finish. Before planning a new
service, decide where the work can run and what the app should do if the
first reply never arrives.

First Worker is a [Spec Kit extension](https://github.com/github/spec-kit/blob/v1.5.1/extensions/README.md)
from Primitive Systems. It adds one planning command and no hooks.
You can use the decision guide without a Primitive account or Node.js.

## Try the decision offline

With a local checkout and Node.js, [run the two-case check](references/trial.md#check-a-placement)
from the repository root. It needs no packages, network or Spec Kit.
The first case puts the report on a local worker. Changing one fact
keeps an existing queue. The module also covers inline requests, Web
Workers, database queues and when to compare hosted execution.

## Install in a Spec Kit project

Use [Specify CLI 1.5.1](https://github.com/github/spec-kit/releases/tag/v1.5.1)
with Python 3.11 or newer. Review [the manifest](extension.yml),
[the command](commands/plan.md), [the placement module](scripts/placement.mjs)
and [the optional trial](references/trial.md).

Already using Spec Kit with Claude Code, Copilot skills or Codex?
Skip initialization.
For a disposable Copilot skills project, start in a private directory
where `report-demo` does not exist.

```sh
specify init report-demo --integration copilot --integration-options="--skills" --ignore-agent-tools --non-interactive &&
cd report-demo
```

From the target project root, run `specify extension list` and check your
skills directory for `speckit-first-worker-plan`. Stop if that skill or
the `first-worker` extension is already present. Choose one install method.

For the [v1.0.0 release](https://github.com/primitivesystemsdev/spec-kit-first-worker/releases/tag/v1.0.0),
use the command below. Specify asks whether you trust the source. Check the
URL and the files above before you confirm.

```sh
specify extension add first-worker --from https://github.com/primitivesystemsdev/spec-kit-first-worker/releases/download/v1.0.0/first-worker.zip &&
specify extension list
```

For development, keep this checkout outside your target project and
substitute its absolute path.

```sh
specify extension add --dev "/absolute/path/to/spec-kit-first-worker" &&
specify extension list
```

Expect First Worker 1.0.0 enabled with one command and zero hooks.
For Copilot skills check `.github/skills/speckit-first-worker-plan/SKILL.md`.
Spec Kit can link the development file to a cache inside the project.
For Claude Code check `.claude/skills/speckit-first-worker-plan/SKILL.md`.
For Codex check `.agents/skills/speckit-first-worker-plan/SKILL.md`.
Look for `references/trial.md` and `scripts/placement.mjs` beside the skill.

## Plan one report

Use the command in your agent chat after specifying a feature. For Claude
Code or Copilot skills, try this example.

```text
/speckit-first-worker-plan A 90-second stock report must finish within five minutes even if the customer closes the tab. Our request limit is 10 seconds. We have no queue. The app and a Node process share one private persistent disk. Plan only.
```

In Codex, use `$speckit-first-worker-plan` with the same request. Take the
proposal from chat into Spec Kit's planning step. Look for these details.

- **Technical Context** — one separate process can read a SQLite queue
  after the request ends. Verify both processes use the same disk.
- **Acceptance Scenario** — save a request for one owner and return 202.
  Lose the reply, restart the app and retrieve the result under the same
  request ID. Another owner cannot read it.
- **Evidence** — demonstrate one saved job after the restart. Measure the
  five-minute deadline separately on a representative workload.

If the current queue already meets the deadline, keep it. For a new local
worker, [try a synthetic forecast](references/trial.md#save-a-new-forecast)
with npm 11 and Node 24.24+ on 24.x or 26.15.1+ on 26.x. This optional
exercise downloads a package and writes a local queue after approval.

To remove the extension, review local changes first and run
`specify extension remove first-worker`. Keep the original forecast folder
if you need to [check an earlier save](references/trial.md#recover-the-original-forecast).

## Source and license

[MIT](LICENSE). The placement module is unchanged from
[First Worker 0.54.0](https://github.com/primitivesystemsdev/examples/blob/5ea4d232906c3a6794bdf3f0a977c5c3f95e3c36/examples/worker-planner/placement.mjs).
Its [original notice](https://github.com/primitivesystemsdev/examples/blob/5ea4d232906c3a6794bdf3f0a977c5c3f95e3c36/LICENSE)
is Copyright (c) 2026 Agentic Commerce Inc. (first-party examples, starters and skills listed in README.md only).
