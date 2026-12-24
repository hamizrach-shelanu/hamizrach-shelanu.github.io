// keep the phone on the newest version: when the page that is online loads a newer bundle than the one running here, reload once.
// (the phone keeps an old copy of the page; this checks when the app opens and whenever it comes back to the front)
const mine = (document.querySelector('script[src*="bundle.js?v="]')?.getAttribute("src") || "").split("v=")[1] || "";
const check = async () => {
  if (!mine) return;
  try {
    const r = await fetch(location.href.split("#")[0], { cache: "no-store", credentials: "same-origin" });
    if (!r.ok) return;
    const m = (await r.text()).match(/bundle\.js\?v=([\w-]+)/);
    if (!m || m[1] === mine) return;
    const k = "gdUpd:" + m[1];
    if (sessionStorage.getItem(k)) return;          // tried already in this session: don't loop
    sessionStorage.setItem(k, "1");
    const busy = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (busy) return;
    location.reload();
  } catch (e) {}
};
if (!window.__updWired) { window.__updWired = true; setTimeout(check, 3000); document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); }); }
return "upd " + mine;
