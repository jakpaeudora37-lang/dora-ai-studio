
export default {
  async fetch(request, env) {
    const origin = "https://jakpaeudora37-lang.github.io";

    const cors = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Access-Control-Expose-Headers": "Content-Length, Content-Disposition"
    };

    const json = (data, status = 200) =>
      Response.json(data, { status, headers: cors });

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    const url = new URL(request.url);
    const api = "https://api.magichour.ai/v1";
    const auth = {
      Authorization: `Bearer ${env.MAGIC_HOUR_API_KEY}`
    };

    try {
      // ACCOUNT BALANCE
      if (url.pathname === "/account" && request.method === "GET") {
        const response = await fetch(`${api}/account`, {
          headers: auth
        });

        const data = await response.json();
        return json(data, response.status);
      }

      // GENERATE VIDEO
      if (url.pathname === "/generate-video" && request.method === "POST") {
        const body = await request.json();
        const prompt = body.prompt;

        if (!prompt || typeof prompt !== "string" || prompt.length > 10000) {
          return json({ error: "Please enter a valid video prompt." }, 400);
        }

        const response = await fetch(`${api}/text-to-video`, {
          method: "POST",
          headers: {
            ...auth,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            end_seconds: 3,
            style: { prompt },
            aspect_ratio: "9:16",
            audio: false,
            model: "ltx-2.5",
            resolution: "480p",
            name: "Dora AI Studio Video"
          })
        });

        const data = await response.json();
        return json(data, response.status);
      }

      // CHECK VIDEO STATUS
      if (url.pathname === "/video-status" && request.method === "GET") {
        const id = url.searchParams.get("id");

        if (!id) {
          return json({ error: "Missing video project ID." }, 400);
        }

        const response = await fetch(
          `${api}/video-projects/${encodeURIComponent(id)}`,
          { headers: auth }
        );

        const data = await response.json();
        return json(data, response.status);
      }

      // DOWNLOAD VIDEO
      if (url.pathname === "/download-video" && request.method === "GET") {
        const id = url.searchParams.get("id");

        if (!id) {
          return json({ error: "Missing video project ID." }, 400);
        }

        const projectResponse = await fetch(
          `${api}/video-projects/${encodeURIComponent(id)}`,
          { headers: auth }
        );

        const details = await projectResponse.json();

        if (!projectResponse.ok) {
          return json({
            error: details.message || details.error || "Could not retrieve video."
          }, projectResponse.status);
        }

        const project = details.data || details;
        const status = String(project.status || "").toLowerCase();

        if (!["complete", "completed", "success", "succeeded"].includes(status)) {
          return json({
            error: "Your video is not ready for download yet."
          }, 409);
        }

        const videoUrl =
          project.downloads?.[0]?.url ||
          project.download?.url ||
          details.downloads?.[0]?.url ||
          details.download?.url;

        if (!videoUrl) {
          return json({
            error: "Magic Hour has not provided a download link for this video."
          }, 404);
        }

        const videoResponse = await fetch(videoUrl);

        if (!videoResponse.ok) {
          return json({
            error: "Could not retrieve the video file. Please try again."
          }, 502);
        }

        const headers = new Headers(cors);
        headers.set("Content-Type", "video/mp4");
        headers.set(
          "Content-Disposition",
          'attachment; filename="Dora-AI-Studio-Video.mp4"'
        );

        const length = videoResponse.headers.get("Content-Length");
        if (length) headers.set("Content-Length", length);

        return new Response(videoResponse.body, {
          status: 200,
          headers
        });
      }

      return json({
        name: "Dora AI Studio API",
        status: "online"
      });

    } catch (error) {
      return json({
        error: error.message || "Something went wrong."
      }, 500);
    }
  }
};
