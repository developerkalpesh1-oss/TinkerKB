# Desktop release performance notes

Analysis date: 2026-09-26. Source baseline: `4542e07c66c279edd919f3df346c751259f8948c`. This document records release orchestration and dependency-cache optimizations; install formats and signing policy are unchanged. Desktop runtime changes on the same branch are documented in the desktop README.

## Measured baseline

Data comes from GitHub Actions job/step timings and macOS job logs.

| Metric | [v1.8.10](https://github.com/Zleap-AI/SAG/actions/runs/35707841464) | [v1.8.11](https://github.com/Zleap-AI/SAG/actions/runs/35809234000) |
| --- | --- | --- |
| Workflow create to last update | 22:23 | 24:08 |
| Slowest quality gate (backend tests job) | 3:49 | 4:20 |
| macOS backend dependency install | 1:27 | 1:27 |
| macOS compile and asset prep | 3:34 | 4:00 |
| macOS package, sign, notarize | 10:35 | 12:07 |
| Final release job | 1:05 | 0:35 |

Both macOS logs showed `npm cache is not found` and `No GitHub Actions cache found`. The uv cache key matched but still had no cross-release hits.

Time from signing start to `notarization successful` was about 8:52 and 10:33. Logs lack signing end timestamps, so the full span cannot be attributed entirely to Apple notarization wait. v1.8.11 macOS artifact upload took only 8 seconds; upload was not the main bottleneck.

## Changes in this round

1. **Parallel orchestration.** macOS/Windows builds still depend on version validation but no longer wait for the full quality gate. The release job explicitly depends on quality checks, version validation, and both platform builds while keeping default success semantics. Signing credentials still flow only into credential checks and final signing steps.
2. **Warm caches on the default branch.** A main-only native warmup reuses the dependency install action and stores npm/uv download caches. Per [GitHub cache scope rules](https://docs.github.com/en/actions/reference/workflows-and-actions/dependency-caching#restrictions-for-accessing-a-cache), tags can read default-branch caches but not another tag’s cache. Cold caches still perform full installs; signed apps are neither cached nor reused.
3. **Split build timing.** The former sequential `prepare:release` commands are separate steps with the same order and commands for easier bottleneck hunting.

Parallel benefit model (historical job durations unchanged, ignoring queue/scheduling overhead):

```text
Before: max(quality, version) + max(macOS, Windows) + release
After:  max(quality, version + max(macOS, Windows)) + release
```

For the two historical runs, estimated savings are 222s and 253s (~17% of modeled total). This is a scheduling estimate, not a post-change measurement. Cache benefit is excluded and depends on warmup timing, retention, toolchain versions, and download speed.

Cost: two extra platform warmup jobs when dependencies change; if quality fails, native builds that already started may keep running. The goal is shorter release wait, not guaranteed lower total Actions compute.

## Acceptance

- Run `node --test scripts/tests/*.test.mjs` locally for release gates, immutable tags, update channels, and release retries; lint workflows with actionlint.
- After merging to main, confirm Desktop Dependency Cache succeeds on both platforms and caches originate from main.
- Manual acceptance on main via Actions → Desktop Release → Run workflow: quality and native builds overlap, dependency cache restores, both platform artifacts validate; manual runs do not create public releases.
- Record the same job/step timings on the next formal release and compare actual totals and cache hits. Runner queue, environment approvals, and Apple notarization variance should be noted separately.

Local script tests cannot verify real GitHub cache hits, native installers, macOS signing/notarization, or true post-optimization durations. Those require controlled pipeline acceptance after merge; this round did not trigger a production release.
