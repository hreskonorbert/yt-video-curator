# Feed tuning from a plain-language goal

## What the assistant does

The user describes the feed they want, including topics, preferred depth and length, presentation style, and exclusions. The AI turns that description into search queries and a brief, editable rubric. For example, “I want in-depth engineering walkthroughs with real demonstrations. Skip Shorts, giveaway challenges and exaggerated thumbnails.” Example video links can refine the goal.

The assistant discovers candidates through supported search, evaluates which ones fit, and suggests three to five diverse videos with specific reasons. Each item opens on YouTube when the user chooses to watch it. The assistant can suggest using **Not interested** or **Don’t recommend channel** where appropriate, with feedback submitted through YouTube’s own UI. Watch history is the main signal YouTube says it uses for regular Home, and search history and native feedback can also influence recommendations. The weight and timing of these effects are outside the app’s control. [How YouTube recommendations work](https://support.google.com/youtube/answer/16089387?hl=en).

## Self-hosted site

The first surface is a private website for personal use on a VPS. It serves a goal editor and a filtered watch queue. The default **Watch on YouTube** action opens a standard watch page in the viewer’s existing browser. When the viewer is signed in and watch history is enabled, a real watch can contribute to the signals used by regular Home. The VPS serves the curator interface and candidate data. Video playback goes directly between the viewer and YouTube.

An optional **Play here** action can use YouTube’s official embedded player for eligible videos. Its account attribution and effect on regular Home are unverified. YouTube specifically says privacy-enhanced embeds are excluded from personalization, so embedded playback cannot be the site’s primary feed-tuning path. Always offer the YouTube watch link and preserve the official player, controls, ads, and attribution. [YouTube embed guidance](https://support.google.com/youtube/answer/171780?hl=en) · [YouTube player requirements](https://developers.google.com/youtube/terms/required-minimum-functionality).

The site adds a personal viewing goal, style exclusions, transparent evaluations, and a private queue. Its interface should make the YouTube source clear. Use HTTPS and private access for the VPS deployment. Keep optional provider keys on the server and let the existing browser session handle YouTube sign-in. The MVP requires no account cookie access or video proxy. [YouTube developer policy guide](https://developers.google.com/youtube/terms/developer-policies-guide).

## Native option

YouTube’s **Custom Feed** on Home accepts a written goal and produces a dedicated feed. YouTube’s desktop Help currently lists availability in English in the United States. It requires signing in and enabling watch and search history. Videos the person watches from a Custom Feed enter standard watch history and may influence regular Home. Account availability should be checked in YouTube’s UI. [YouTube Custom Feeds on desktop](https://support.google.com/youtube/answer/17081258?co=GENIE.Platform%3DDesktop&hl=en-eu).

Use the native option when the account has it and it meets the goal. The assistant’s job is to add better candidate evaluation, visibility into why a video fits, and a way to see whether regular Home improves.

## Candidate discovery and evaluation

1. **Interpret the goal.** A small language model produces a few editable search queries and a structured rubric with desired topics, style cues, and hard exclusions. Distinguish the subject from how the video presents it.
2. **Collect candidates.** Start with user-supplied links and AI-generated search queries. The YouTube Data API is a candidate for in-site discovery. Its developer policies restrict derived data from API data, so review proposed ranking and AI use before feeding API-sourced metadata to a model. Deduplicate candidate links by video ID. Keep confirmed format exclusions ahead of scoring and treat ambiguous Shorts classification as unknown. Duration alone cannot determine the format. [YouTube search API](https://developers.google.com/youtube/data/reference/rest/v3/search/list) · [YouTube developer policies](https://developers.google.com/youtube/terms/developer-policies).
3. **Evaluate candidates.** Use independently supplied descriptions for a cheap first pass, then optionally analyze the actual video for the closest calls. Gemini’s video-understanding API accepts public YouTube URLs and can return evidence tied to timestamps. Distinguish **Video analyzed** from **Metadata only** and abstain when evidence is weak. Jev is a candidate for fixed-label text classification. A generative model can turn the user’s prose into a search plan, and a video-capable model can judge actual content. [Gemini video understanding](https://aistudio.google.com/docs/video-understanding#youtube) · [TypeSafe quickstart](https://docs.typesafe.ai/introduction/quickstart).
4. **Present the watch queue.** Show the match reasons and evidence level for each candidate. Let the user skip, refine the goal, or open a video with a normal YouTube link.

## Account and privacy boundary

Playback is user-initiated. Simulated watches and invisible autoplay can generate artificial engagement, which YouTube’s policy prohibits. Public YouTube Data API operations for candidate discovery are independent of the user’s account session. The assistant needs no account cookies, watch-history OAuth access, broad site permissions, or playback automation. Store the goal locally by default and obtain explicit consent before sending a goal or public video URLs for hosted analysis. Keep any service credentials outside the extension. [YouTube fake engagement policy](https://support.google.com/youtube/answer/3399767?hl=en) · [YouTube Terms](https://www.youtube.com/t/terms).

## Implementation sequence

1. **Goal to ranked queue.** The standalone web app has a goal input, review rubric, and queue with standard YouTube watch links. An authenticated public-video trial and preference quality comparison remain open.
2. **Supported discovery.** AI-generated search links are available with Gemini. Optional in-site discovery requests only candidate IDs through the Data API. The server uses bounded requests, server-side credentials, and a manual candidate fallback.
3. **Actual video evaluation.** Trial a video-capable model on a small public sample after opt-in. Verify that evidence is grounded and that unattended playback and account actions are absent. Compare rankings to human judgments and the metadata baseline.
4. **Check regular Home.** Let the user manually rate the first 20 eligible cards before and after several genuine viewing sessions. Report how many fit the goal and how many were uncertain. Treat the comparison as descriptive because other activity and YouTube changes can also affect the feed.
5. **Package for a personal VPS.** The root Dockerfile and Compose file define a private service with a health check. The README covers local setup, Coolify HTTPS, and optional provider configuration.
