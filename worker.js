
export default {
  async fetch(request, env) {
    const origin = "https://jakpaeudora37-lang.github.io";

    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
      "Content-Type": "application/json"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers });
    }

    const url = new URL(request.url);

    // GET REAL MAGIC HOUR CREDIT BALANCE
    if (url.pathname === "/account" && request.method === "GET") {
      try {
        const response = await fetch(
          "https://api.magichour.ai/v1/account",
          {
            headers: {
              "Authorization": `Bearer ${env.MAGIC_HOUR_API_KEY}`
            }
          }
        );

        const result = await response.json();

        return Response.json(result, {
          status: response.status,
          headers
        });

      } catch (error) {
        return Response.json(
          { error: "Unable to retrieve account balance." },
          { status: 500, headers }
        );
      }
    }

    // GENERATE VIDEO
    if (url.pathname === "/generate-video" && request.method === "POST") {
      try {
        const body = await request.json();
        const prompt = body.prompt;

        if (!prompt || typeof prompt !== "string" || prompt.length > 10000) {
          return Response.json(
            { error: "Please enter a valid video prompt." },
            { status: 400, headers }
          );
        }

        const response = await fetch(
          "https://api.magichour.ai/v1/text-to-video",
          {
            method: "POST",
            headers: {
              "Authorization": `Bearer ${env.MAGIC_HOUR_API_KEY}`,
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
          }
        );

        const result = await response.json();

        return Response.json(result, {
          status: response.status,
          headers
        });

      } catch (error) {
        return Response.json(
          { error: "Video request failed." },
          { status: 500, headers }
        );
      }
    }

    // CHECK VIDEO STATUS
    if (url.pathname === "/video-status" && request.method === "GET") {
      const id = url.searchParams.get("id");

      if (!id) {
        return Response.json(
          { error: "Missing video project ID." },
          { status: 400, headers }
        );
      }

      const response = await fetch(
        `https://api.magichour.ai/v1/video-projects/${encodeURIComponent(id)}`,
        {
          headers: {
            "Authorization": `Bearer ${env.MAGIC_HOUR_API_KEY}`
          }
        }
      );

      const result = await response.json();

      return Response.json(result, {
        status: response.status,
        headers
      });
    }

    return Response.json(
      { name: "Dora AI Studio API", status: "online" },
      { headers }
    );
  }
};
