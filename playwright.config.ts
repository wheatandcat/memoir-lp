import { defineConfig, devices } from "@playwright/test";

// BASE_URL を指定すると、そのURL（Vercel の Preview / 本番）に対してスモークテストを実行する。
// 未指定の場合はローカルで `yarn build` 済みのアプリを `yarn start` で起動して実行する。
const baseURL = process.env.BASE_URL || "http://localhost:3000";

// Vercel の Deployment Protection がかかった Preview にアクセスするためのバイパス設定
// https://vercel.com/docs/deployment-protection/methods-to-bypass-deployment-protection/protection-bypass-automation
const bypassSecret = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;

export default defineConfig({
    testDir: "./tests/smoke",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    reporter: process.env.CI ? [["list"], ["github"]] : "list",
    use: {
        baseURL,
        trace: "retain-on-failure",
        extraHTTPHeaders: bypassSecret
            ? {
                  "x-vercel-protection-bypass": bypassSecret,
                  "x-vercel-set-bypass-cookie": "true",
              }
            : undefined,
    },
    projects: [
        {
            name: "chromium",
            use: { ...devices["Desktop Chrome"] },
        },
    ],
    webServer: process.env.BASE_URL
        ? undefined
        : {
              command: "yarn start",
              url: baseURL,
              reuseExistingServer: !process.env.CI,
          },
});
