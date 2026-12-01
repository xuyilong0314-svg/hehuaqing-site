const currentChecks = new WeakMap();

export function hasScoreboardAccess(access) {
  return access?.status === 200 && (
    access.admin === true || access.canCreate === true ||
    (Array.isArray(access.rooms) && access.rooms.length > 0)
  );
}

export async function mountScoreboardEntries(db, root, stillCurrent) {
  const links = [...root.querySelectorAll("[data-scoreboard-access]")];
  if (!links.length) return;
  const check = {};
  currentChecks.set(root, check);
  for (const link of links) {
    link.hidden = true;
    link.style.display = "none";
  }
  try {
    let query = db.rpc("longhubang_call", {action: "access", payload: {}});
    if (typeof AbortSignal.timeout === "function") {
      query = query.abortSignal(AbortSignal.timeout(8000));
    }
    const {data, error} = await query;
    if (error || !hasScoreboardAccess(data) || currentChecks.get(root) !== check || !stillCurrent()) return;
    for (const link of links) {
      if (link.isConnected && (link.dataset.scoreboardAccess !== "admin" || data.admin === true)) {
        link.hidden = false;
        link.style.removeProperty("display");
      }
    }
  } catch {
    // Account and health records still work if the scoring service is unavailable.
  }
}
