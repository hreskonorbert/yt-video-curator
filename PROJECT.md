# YouTube Video Curator

## Purpose

Help people steer their actual YouTube Home recommendations toward a goal they describe in plain language. An AI finds and evaluates videos the person may genuinely want to watch. The person is in control of their YouTube activity.

## Success criteria

- A user can describe the topics, formats, and presentation styles they want and want to avoid. They can supply links as candidates for evaluation.
- The AI proposes a short, diverse watch queue and explains how each video matches the goal. It identifies whether it evaluated the video itself or used title and description only.
- Each watch starts when the person chooses a video. The app gives clear access to YouTube’s native recommendation controls and explains how watch history affects Home.
- The person can compare regular Home against their goal over time. The app reports observations without promising a change or attributing the change to a specific watch.

## Scope

The proposed MVP is a private, self-hosted video discovery site. It starts from a plain-language goal, uses supported discovery sources and video evaluation, and opens selected videos on YouTube for the person to watch. Embedded preview is a possible later addition. YouTube’s native Custom Feed is a first-party option on eligible accounts. The existing desktop Chromium extension holds a separate sample-feed prototype.

The MVP scope excludes simulated watches, unattended playback, automated account actions, mobile, TV, and advertising changes.

## Constraints

Keep preferences private and provider credentials on the server. Evaluate public videos through supported interfaces. Hosted evaluation requires an explicit choice about what to send. See [feed-tuning research and design](tasks/feed-tuning.md).

## Stakeholders

The initial audience is people curating their own desktop YouTube Home. The project owner decides which browsers and languages to support beyond the pilot.

## Current priorities

1. Prototype plain-language goals and a reviewable watch queue.
2. Compare metadata ranking with a public-video multimodal evaluator on close calls.
3. Check queue quality and measure any change in the person’s regular Home recommendations.
