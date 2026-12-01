import { scoreRequest } from "/longhubang/cloud-client.js?v=1";

export async function mountScoreboardAdmin(userId, link) {
  if (!link) return;
  try {
    const {admin} = await scoreRequest("access", userId);
    if (admin && link.isConnected) {
      link.hidden = false;
      link.style.removeProperty("display");
    }
  } catch {
    // The account remains usable when the scoring service is unavailable.
  }
}
