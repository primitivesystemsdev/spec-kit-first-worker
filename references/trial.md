# A report that survives the request

**Already tried saving?** [Recover the original forecast](#recover-the-original-forecast)
first. A new directory starts a different queue.

## Check a placement

This part works offline with Node.js and a local copy of this extension.
No installation, project scan or account is needed. Start in the reviewed
extension folder containing `scripts/placement.mjs`. After installation
you can use `.specify/extensions/first-worker/` inside your project.
Review that file before running the check.

A 90-second stock report outlives its 10-second request and must finish
after the tab closes. There is no queue. Both processes can write to the
same private persistent disk. With approval, try those facts in Bash or Zsh.

```sh
node --input-type=module <<'JS'
import { choose } from "./scripts/placement.mjs";
const facts = {
  existingQueueMeetsDeadline: false,
  mayRunInRequest: false,
  mayRunInBrowser: false,
  sharedPrivateDisk: true,
  calculation: "standalone_typescript",
  jobSize: "small",
  data: "non_sensitive",
};
console.log(choose(facts));
console.log(choose({ ...facts, existingQueueMeetsDeadline: true }));
JS
```

Expect `local_worker` and then `existing_queue`, each with a reason and
a failure test. The guide URL in each result is plain text.

For a real decision use just the first call. Set all four booleans above.
A request must fit the time budget and tolerate cancellation to qualify.
A browser calculation must expose only code and data the user may see
and tolerate a closed tab. Shared disk must survive a restart. Confirm
the other values too. Never paste actual job inputs into the script.

- `calculation` is `standalone_typescript` for a pure JSON calculation
  without files, network, native code or side effects. Otherwise use `other`.
- `jobSize` is `small` for at most 256 KiB of wrapped input and 64 KiB
  of output, comfortably under one hour per attempt. Otherwise use
  `large` or `unknown` if unmeasured.
- `data` is `non_sensitive`, `sensitive` or `unknown` for both input and
  result together. Use `sensitive` if either is sensitive.

If a queue already works, test it instead of creating a new one. The rest
of this guide is a separate local exercise.

## Save a new forecast

This optional trial uses npm 11, Bash or Zsh and Node 24.24+ on 24.x
or 26.15.1+ on 26.x. The handler opens no port. Review the
[First Worker package](https://www.npmjs.com/package/@primitivesystemsdev/first-worker/v/0.54.0)
from Primitive Systems. Get permission before downloading or executing
it. Stop on any error or unexpected output.

Use a new private directory outside the project on persistent local disk.
Stop if `forecast-worker/` exists. After approval to generate files, run

```sh
npx --workspaces=false --ignore-scripts --yes @primitivesystemsdev/first-worker@0.54.0 --init --forecast
```

Ignore the printed `demo-1` exercise. This route uses `route-demo-1`.
Enter the generated folder, record its absolute path and review the files.

```sh
cd forecast-worker &&
pwd -P &&
cat forecast.ts sample.json route-demo.mjs first-job/job.json
```

In `first-job/`, review `route.mjs`, `client.mjs` and `worker.mjs` too.
With approval to save the synthetic request, run this once. Expect `202 {"status":"pending"}`.

```sh
node route-demo.mjs save
```

## Recover the original forecast

From another terminal in the original `forecast-worker/` directory,
verify the path and disk. Use the same step if the save reply was lost.
This read never submits work.

```sh
node route-demo.mjs read
```

For 200, skip pickup and verify the result below. On any error or
unexpected response, stop and keep the original files. Only for
202 `pending`, after confirming no active worker and getting approval
to run the calculation, finish this ID.

```sh
node first-job/worker.mjs work-checked route-demo-1 < sample.json
```

After a timeout, use the read step again before deciding anything. On
success read the answer and count the saved jobs.

```sh
node route-demo.mjs read &&
node first-job/worker.mjs summary
```

Expect 200 with `{"status":"succeeded","result":{"trials":10000,"stockouts":623,"totalShortfall":9774}}`
and `{"pending":0,"completed":1}`. Report which steps you actually observed.
Keep the folder until the user is finished with the trial.
