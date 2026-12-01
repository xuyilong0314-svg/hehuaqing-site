import { getClient, sessionUserId } from "/account/client.js?v=20261121-gender-1";

export class ScoreSyncError extends Error {
  constructor(status, reason) {
    const messages = {
      401: "请先登录独立站账号。",
      403: reason === "verify_email" ? "请等对方完成独立站邮箱验证，再开通权限。" : "当前账号没有这项权限。",
      404: reason === "member" ? "未找到已验证邮箱的网站账号。" : "找不到您有权访问的场次。",
      409: "另一台设备刚保存了记录，请核对更新后的比分。",
      422: "计分内容未通过核对，请检查后重试。",
      503: "云端暂未响应，请检查网络后重试。",
    };
    super(messages[status] ?? messages[503]);
    this.status = status;
  }
}

export async function currentScorer() {
  if (!sessionUserId()) throw new ScoreSyncError(401);
  const client = await getClient();
  const { data, error } = await client.auth.getSession();
  if (error) throw new ScoreSyncError(503);
  if (!data.session?.user) throw new ScoreSyncError(401);
  return data.session.user.id;
}

export function scorerStillActive(userId) {
  return userId === sessionUserId();
}

export async function scoreRequest(action, userId, payload = {}) {
  if (!scorerStillActive(userId)) throw new ScoreSyncError(401);
  const client = await getClient();
  const request = client.rpc("longhubang_call", {action, payload});
  const {data, error, status} = await request.abortSignal(AbortSignal.timeout(8000));
  if (!scorerStillActive(userId)) throw new ScoreSyncError(401);
  if (error || !data) throw new ScoreSyncError(status === 401 || status === 403 ? 401 : 503);
  if (data.status < 200 || data.status >= 300) throw new ScoreSyncError(data.status, data.error);
  return data;
}
