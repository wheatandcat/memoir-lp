import type { NextApiRequest, NextApiResponse } from "next";

type Data = {
    // Vercel 上ではデプロイ元のコミットSHA。ローカル等では null
    sha: string | null;
};

// 本番反映後の検証で「今回マージしたコミットがデプロイされているか」を確認するためのエンドポイント
export default function handler(_req: NextApiRequest, res: NextApiResponse<Data>) {
    res.setHeader("Cache-Control", "no-store");
    res.status(200).json({ sha: process.env.VERCEL_GIT_COMMIT_SHA ?? null });
}
