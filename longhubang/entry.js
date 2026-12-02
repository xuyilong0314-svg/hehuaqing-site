const sharedBoard = "234d99b8-5e7d-4cad-bc05-dc4bb9fd9a7c";
const boardPattern = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const current = new URL(location.href);
const fragment = new URLSearchParams(current.hash.slice(1));

function previousBoard() {
  try { return localStorage.getItem("longhubang:website:v1:selected"); }
  catch { return null; }
}

const requested = current.searchParams.get("board");
const screen = fragment.has("screen");
const board = boardPattern.test(requested ?? "") ? requested : screen ? null : previousBoard();
const explicitRestore = fragment.has("restore");
const openSharedBoard = board === sharedBoard;
const openOnlineLobby = !boardPattern.test(board ?? "") && !screen;

if (!explicitRestore && (openSharedBoard || openOnlineLobby)) {
  const destination = new URL("/longhubang/online/", current);
  if (openSharedBoard) destination.searchParams.set("board", sharedBoard);
  if (openSharedBoard && screen) {
    const view = new URLSearchParams({screen: sharedBoard});
    if (fragment.get("mode") === "race") view.set("mode", "race");
    destination.hash = view.toString();
  }
  location.replace(destination.href);
} else {
  await import("./workspace-v3.js?v=3.1");
}
