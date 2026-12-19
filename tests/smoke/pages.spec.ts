import { expect, test, type Page } from "@playwright/test";

type Target = {
    path: string;
    // ページが正しく描画されていることを確認する要素
    check: (page: Page) => Promise<void>;
};

const targets: Target[] = [
    {
        path: "/",
        check: async (page) => {
            await expect(page.locator("header")).toBeVisible();
            await expect(page.locator("footer")).toBeVisible();
            // お問い合わせフォーム（表示確認のみ。送信はしない）
            await expect(page.locator('form input[name="name"]')).toBeVisible();
            await expect(page.locator('form input[name="email"]')).toBeVisible();
            await expect(page.locator('form textarea[name="body"]')).toBeVisible();
        },
    },
    {
        path: "/privacy",
        check: async (page) => {
            await expect(page.getByRole("heading", { level: 1, name: "プライバシーポリシー" })).toBeVisible();
        },
    },
    {
        path: "/privacy/app",
        check: async (page) => {
            await expect(page.getByRole("heading", { name: "第1条（個人情報）" })).toBeVisible();
        },
    },
    {
        path: "/terms",
        check: async (page) => {
            await expect(page.getByRole("heading", { level: 1, name: "利用規約" })).toBeVisible();
        },
    },
    {
        path: "/terms/app",
        check: async (page) => {
            await expect(page.getByRole("heading", { name: "第1条（適用）" })).toBeVisible();
        },
    },
    {
        path: "/thanks?name=smoke",
        check: async (page) => {
            await expect(page.getByText("お問い合わせ", { exact: true })).toBeVisible();
            await expect(page.getByRole("link", { name: "トップに戻る" })).toBeVisible();
        },
    },
];

for (const target of targets) {
    test(`${target.path} が表示できる`, async ({ page, baseURL }) => {
        const origin = new URL(baseURL!).origin;
        const errors: string[] = [];

        // 未捕捉の例外は常にエラー扱い
        page.on("pageerror", (err) => errors.push(`pageerror: ${err.message}`));
        // console.error はサイト自身のオリジン由来のみ対象にする
        // （Google Fonts や Vercel Preview のツールバー等、外部要因でのフレークを避ける）
        page.on("console", (msg) => {
            if (msg.type() !== "error") return;
            const url = msg.location().url;
            if (url && !url.startsWith(origin)) return;
            errors.push(`console.error: ${msg.text()}`);
        });

        const response = await page.goto(target.path, { waitUntil: "load" });
        expect(response, "レスポンスがない").not.toBeNull();
        expect(response!.status(), "HTTPステータス").toBeLessThan(400);

        await target.check(page);
        await page.waitForLoadState("networkidle").catch(() => undefined);

        expect(errors, "ブラウザでエラーが発生している").toEqual([]);
    });
}

test("/api/version がコミットSHAを返す", async ({ request }) => {
    const res = await request.get("/api/version");
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty("sha");
});
