# Does this feature need a background worker?

A report takes 90 seconds. The request times out in 10. The customer can
close the tab, and the report still needs to finish. Before planning a new
service, decide where the work can run and what the app should do if the
first reply never arrives.

First Worker is a [Spec Kit extension](https://github.com/github/spec-kit/blob/v1.5.1/extensions/README.md)
from Primitive Systems. It adds one planning command and no hooks.
You can use the decision guide without a Primitive account or Node.js.

Already saved the forecast? [Check the owner and changed input](#check-the-owner-and-changed-input)
without a second submission. For Next.js, [test a December report](#from-a-local-worker-plan-to-a-nextjs-report).

## Try the decision offline

With a local checkout and Node.js, [run the two-case check](references/trial.md#check-a-placement)
from the repository root. It needs no packages, network or Spec Kit.
The first case puts the report on a local worker. Changing one fact
keeps an existing queue. The module also covers inline requests, Web
Workers, database queues and when to compare hosted execution.

## Will the queue you have be enough?

Two reports take 90 and 20 seconds. Both are due 100 seconds after arrival.
If they arrive together, the second waits 90 seconds on one worker and
finishes 10 seconds late. If it arrives 90 seconds later, one worker
finishes both on time. [Replay both cases and your own timings](references/trial.md#can-the-queue-meet-the-deadline)
before adding another worker. The replay runs locally.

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

For the [v1.1.0 release](https://github.com/primitivesystemsdev/spec-kit-first-worker/releases/tag/v1.1.0),
use the command below. Specify asks whether you trust the source. Check the
URL and the files above before you confirm.

```sh
specify extension add first-worker --from https://github.com/primitivesystemsdev/spec-kit-first-worker/releases/download/v1.1.0/first-worker.zip &&
specify extension list
```

For development, keep this checkout outside your target project and
substitute its absolute path.

```sh
specify extension add --dev "/absolute/path/to/spec-kit-first-worker" &&
specify extension list
```

Expect First Worker 1.1.0 enabled with one command and zero hooks.
For Copilot skills check `.github/skills/speckit-first-worker-plan/SKILL.md`.
Spec Kit can link the development file to a cache inside the project.
For Claude Code check `.claude/skills/speckit-first-worker-plan/SKILL.md`.
For Codex check `.agents/skills/speckit-first-worker-plan/SKILL.md`.
Look for `references/trial.md` and `scripts/placement.mjs` beside the skill.
If Copilot follows the development link into `.specify-dev/`, the resources
can be missing there. From the project root, use
`.specify/extensions/first-worker/references/trial.md` and
`.specify/extensions/first-worker/scripts/placement.mjs`.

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

## Check the owner and changed input

The plan asks what happens when the customer changes the form or a
different owner visits. Editing `sample.json` stops the demo before the
handler runs. [This check](examples/check-forecast.mjs) changes stock
from 350 to 351 in memory and reads the original ID through the generated
handler. It sends no POST and starts no worker.

Use the unmodified [0.54.0 forecast](references/trial.md#save-a-new-forecast).
If you lost the save reply, [read the original request](references/trial.md#recover-the-original-forecast)
first. Stop on any error. Don't create a second forecast to find the first.

Review `examples/check-forecast.mjs` in this checkout or the extracted v1.1.0 ZIP.
In the original private `forecast-worker/` directory, with no worker active,
review `first-job/route.mjs` and its dependencies. With permission to execute
those files locally, substitute the absolute path to this checkout and run
in Bash or Zsh with Node 24.24+ on 24.x or 26.15.1+ on 26.x.

```sh
node --input-type=module < "/absolute/path/to/spec-kit-first-worker/examples/check-forecast.mjs"
```

Expect the original status (202 pending or 200 succeeded), 409 for the
changed input and 404 for the other owner. The final read checks that
the original still matches. For pending work, [finish only the saved ID](references/trial.md#recover-the-original-forecast)
with separate approval, then repeat the check after restarting your terminal.
Removing the extension leaves this external queue and check usable.

The identities and approval lookup are simulated. Ask for this test in
your feature spec before planning. Give the tasks step the following
acceptance criteria for your own application.

- [ ] T001 [US1] In the report GET handler, authenticate on every lookup. Load the owner's original ID, revision and exact approved input bytes from server storage.
- [ ] T002 [US1] In the route test, drop the 202 reply, reopen the app, check the changed input and a second signed-in owner, then verify the original result. Expect one saved request.

Keep both tasks open until the checks pass in your app.

## From a local worker plan to a Next.js report

After [planning one report](#plan-one-report) with First Worker 1.1.0,
try this if the app and worker can share a private persistent disk.
A customer asks for December, loses the reply and comes back to a form
showing November. Recovery must still produce December. Both files are
4,107 bytes, so checking the size alone would miss a swap.

**Already tried this starter?** Check **Recent exports** in the original
checkout and browser session. [Recover the saved request][lost-reply]
by its ID. **Generate CSV** starts a new request.

### Run a new example

Download [this starter revision][starter] into a fresh private directory
outside your app and npm workspaces. Older copies may only support November.
Review `first-export.mjs` and run `node first-export.mjs` from the starter
root with Node 24.24.0 on macOS or Linux. Two worker threads take turns
reading a temporary SQLite queue. Expect one saved CSV and a second
owner denied. This offline check doesn't run Next.js.

To run the [TypeScript job][report], review the [setup and trust checks][setup]
first. With approval and npm 11, run `node setup.mjs --check` from that
same fresh starter root. It replaces `node_modules`, downloads and verifies
the SDK and CLI, builds the app and runs the tests on loopback. It exits
after the check. No cloud account is needed.

Look for `Verified SDK and CLI 0.2.0`. The [restart test][restart] should
report `"lostResponseRecovered":true`, `"workerWrites":1` and `"bytes":4107`.
To see the [changed-month case][reader] by name after setup, run
`node --test reader.test.mjs`. Look for “a lost December reply stays with
December after changing the picker”.

### Take the result back to Spec Kit

Request this failure test explicitly in your spec. After planning,
give the tasks step (`$speckit-tasks` in Codex) these two examples.
Adapt the IDs and paths to your story.

- [ ] T012 [US1] In `reader.test.mjs` and `verify.mjs`, drop the December reply after acceptance. Reuse the ID for November and expect 409. Recover the original ID after restart and check all 200 rows are December. Expect one saved file and 404 for a different owner.
- [ ] T013 [US1] In `app/api/exports/route.ts`, save owner, request ID, month and job revision before submission. Reuse the idempotency key and saved input for `jobs/report.ts`. Verify the digest for the saved month before serving the file.

Record the starter result separately. Keep your tasks open until the
same test passes in your app with its own authentication and storage.
Measure the real deadline there.

[starter]: https://github.com/primitivesystemsdev/nextjs-background-jobs/tree/1adc9c4250c9dd6bfd389babc398201da7b51d2c
[setup]: https://github.com/primitivesystemsdev/nextjs-background-jobs/blob/1adc9c4250c9dd6bfd389babc398201da7b51d2c/README.md#run-locally
[lost-reply]: https://github.com/primitivesystemsdev/nextjs-background-jobs/blob/1adc9c4250c9dd6bfd389babc398201da7b51d2c/README.md#break-the-connection-after-acceptance
[report]: https://github.com/primitivesystemsdev/nextjs-background-jobs/blob/1adc9c4250c9dd6bfd389babc398201da7b51d2c/jobs/report.ts
[restart]: https://github.com/primitivesystemsdev/nextjs-background-jobs/blob/1adc9c4250c9dd6bfd389babc398201da7b51d2c/verify.mjs
[reader]: https://github.com/primitivesystemsdev/nextjs-background-jobs/blob/1adc9c4250c9dd6bfd389babc398201da7b51d2c/reader.test.mjs

## Source and license

[MIT](LICENSE). The placement module is unchanged from
[First Worker 0.54.0](https://github.com/primitivesystemsdev/examples/blob/5ea4d232906c3a6794bdf3f0a977c5c3f95e3c36/examples/worker-planner/placement.mjs).
Its [original notice](https://github.com/primitivesystemsdev/examples/blob/5ea4d232906c3a6794bdf3f0a977c5c3f95e3c36/LICENSE)
is Copyright (c) 2026 Agentic Commerce Inc. (first-party examples, starters and skills listed in README.md only).
