interface Env {
  GITHUB_TOKEN: string;
}

const dispatchUrl =
  "https://api.github.com/repos/wangchong201-source/ai-daily/actions/workflows/daily.yml/dispatches";

export default {
  async scheduled(_controller: ScheduledController, env: Env): Promise<void> {
    const response = await fetch(dispatchUrl, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${env.GITHUB_TOKEN}`,
        "Content-Type": "application/json",
        "X-GitHub-Api-Version": "2026-03-10",
      },
      body: JSON.stringify({ ref: "main" }),
    });

    if (!response.ok) {
      throw new Error(`GitHub workflow dispatch failed: ${response.status}`);
    }
  },

  fetch(): Response {
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
