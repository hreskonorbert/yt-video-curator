# YouTube Video Curator

Video Curator is a private website that turns a written viewing goal into a filtered watch queue. It can evaluate the content of public videos with Gemini and opens selected videos in your signed-in YouTube browser session. The [feed-tuning plan](tasks/feed-tuning.md) describes how real watches can influence Home.

## Paste Compose into Coolify

1. Push the project changes to the `main` branch on GitHub.
2. In Coolify, create a **Docker Compose Empty** resource. Paste the entire contents of [compose.coolify.yaml](compose.coolify.yaml) and save. This file builds directly from the public GitHub repository.
3. Set the required `APP_PASSWORD` environment variable. Pick a unique password of at least 16 characters. The default username is `curator`. Set `GEMINI_API_KEY` for video evaluation and `YOUTUBE_API_KEY` for automatic discovery if you want those features.
4. Set the `curator` service’s domain to a value such as `https://curator.example.com:3000`, point its DNS to the VPS, and deploy. Visitors use the HTTPS URL without the port suffix.

After future pushes, redeploy the same service to build the latest `main`. The pasted resource has no Git push trigger. For automatic deployments or a private repository, use the Git-linked application setup below. [Coolify Docker Compose options](https://coolify.io/docs/applications/builds/docker-compose).

## Deploy from Git in Coolify

1. Create an application from this Git repository and choose the **Docker Compose** build pack. Use the repository root as the base directory and `compose.yaml` as the Compose file.
2. Set `APP_PASSWORD` in the application's environment variables. The server requires at least 16 characters. Use a unique generated password such as the output of `openssl rand -hex 24`. The default username is `curator`.
3. Set `GEMINI_API_KEY` to enable video analysis and AI-generated search queries. Add `YOUTUBE_API_KEY` from a Google Cloud project with YouTube Data API v3 enabled for automatic candidate discovery. With only Gemini configured, paste candidate links or open the generated searches. A manual queue is available without provider keys.
4. For the `curator` service, set a domain such as `https://curator.example.com:3000` and point that domain's DNS to your VPS. Coolify uses `3000` as the **internal container port** and serves HTTPS at `https://curator.example.com`. The Compose file leaves the host port unpublished. Deploy and sign in with the app credentials. [Coolify Docker Compose guide](https://coolify.io/docs/applications/builds/docker-compose).

Provider keys stay on the server. Set them in Coolify instead of committing `.env`. The app has no database or persistent volume. The goal stays in browser storage, and the queue lasts for the current page session. Each AI run is opt-in and analyzes up to five public videos. Automatic discovery uses the first suggested search, and all suggested searches are available as links.

YouTube serves playback after you click **Watch on YouTube**. The VPS handles the queue and does not handle your YouTube credentials. Gemini analysis is limited to public videos and is subject to provider quotas and charges. With **Hide Shorts** enabled, AI results with uncertain format stay out of the queue. Manual mode can identify `/shorts/` links only. [Gemini video input](https://aistudio.google.com/docs/video-understanding#youtube).

## Run locally

```sh
cp .env.example .env
# Set APP_PASSWORD in .env, and add provider keys if wanted.
HOST=127.0.0.1 node --env-file=.env web/server.mjs
```

Open `http://127.0.0.1:3000`. Node.js 22 or newer works locally and the container uses Node.js 24. Alternatively, run the Compose service with a loopback port for development.

```sh
docker compose run --rm --build -p 127.0.0.1:3000:3000 curator
```

Run `node --test` for the server, provider contract, and extension tests. The service health endpoint is `/healthz`.

## Earlier browser extension prototype

1. Open `chrome://extensions` in desktop Chrome.
2. Turn on **Developer mode**, select **Load unpacked**, and choose this repository’s `extension/` directory.
3. Open **YouTube Video Curator** from the toolbar’s Extensions menu and select **Curator preferences**.
4. Paste a YouTube video link and choose **Show me more like this** or **Show me less like this**. Add a title if you want a label in the list. Save the same video with a different preference to move it.
5. Set **Hide Shorts on Home** to initialize the Shorts toggle in the sample feed.

Examples and the Shorts preference are saved in this browser. The extension uses the storage permission and has no access to YouTube pages. There is no install step, build step, account, or API key.

## Try the sample feed

1. Select **Try the sample feed** in the extension popup. Choose **Prefer documentaries**, **Prefer stunt videos**, or **My saved examples**.
2. Select **Preview**. Switch between the sample preferences to see which recommendations move into or out of the suggestions list. Saved examples need a title or matching synthetic metadata. Link-only examples without either are listed as pending.
3. Turn on **Hide Shorts in this test**, then choose **Apply Shorts filter**. New sample cards loaded with **Load more sample cards** follow the active filter. **Reveal all** restores every card and returns to preview. A 28-second regular upload stays visible throughout.
4. On supported Chrome devices, **Compare with on-device AI** tries the built-in model after an explicit click. Chrome may download its model. Title matching is available without it. Only the explicit Shorts control can hide sample cards. [Chrome Prompt API](https://developer.chrome.com/docs/ai/prompt-api).

## Project documents

- [Project brief](PROJECT.md)
- [Platform, RPA, and model research](docs/research.md)
- [Implementation plan](tasks/plan.md)
- [Implementation checklist](tasks/todo.md)
- [Current project state](docs/agents/current-state.md)
