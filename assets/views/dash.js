import { esc, L, sb, state, t } from "../core.js";
import { mountHero } from "../hero3d.js";
import { PLAN_NAME } from "../plans.js";

export async function renderDashboard(view) {
  const ws = state.ws;
  const [brands, scans, contracts, reqs] = await Promise.all([
    sb.from("brands").select("id", { count: "exact", head: true }).eq("workspace_id", ws.id),
    sb.from("scans").select("visibility,created_at,status").eq("workspace_id", ws.id).eq("status", "done").order("created_at", { ascending: false }).limit(1),
    sb.from("contracts").select("status").eq("workspace_id", ws.id),
    sb.from("consulting_requests").select("status").eq("created_by", state.user.id),
  ]);
  const vis = scans.data?.[0]?.visibility;
  const activeC = (contracts.data ?? []).filter((c) => c.status === "active").length;
  const pendingC = (contracts.data ?? []).filter((c) => c.status === "signed").length;
  const planName = PLAN_NAME[ws.plan]?.[state.lang] ?? ws.plan;

  view.innerHTML = `
  <section class="hero" id="hero">
    <div class="txt">
      <span class="pill gold">${esc(ws.name)} · ${L("GEO plan", "GEO 套餐")}: ${esc(planName)}</span>
      <h1 style="margin-top:14px">${L("One console for your", "一个控制台，管理您的")} <span class="gold">${L("compute, visibility and tokens", "算力、可见度与 Token")}</span></h1>
      <p class="mute">${t("tagline")}</p>
    </div>
  </section>

  <div class="grid g3" style="margin-top:22px">
    ${card(1, "consulting", t("svc1"), t("svc1d"), `${(reqs.data ?? []).length} ${L("requests", "个需求")}`)}
    ${card(2, "geo", t("svc2"), t("svc2d"), vis != null ? `${L("Latest visibility", "最新可见度")} ${vis}%` : `${brands.count ?? 0} ${L("brands tracked", "个品牌监测中")}`)}
    ${card(3, "token", t("svc3"), t("svc3d"), activeC ? `${activeC} ${L("active agreements", "份生效合同")}` : pendingC ? `${pendingC} ${L("awaiting activation", "份待生效")}` : L("Choose models to start", "选择模型开始"))}
  </div>`;
  mountHero(document.getElementById("hero"));
  view.querySelectorAll(".svc").forEach((el) => (el.onclick = () => (location.hash = `#/${el.dataset.go}`)));
}

function card(n, go, title, desc, stat) {
  return `<div class="card svc" data-go="${go}">
    <div class="row spread"><span class="num">0${n}</span><span class="pill">${esc(stat)}</span></div>
    <h3 style="margin-top:14px">${esc(title)}</h3>
    <p class="mute small">${esc(desc)}</p>
    <span class="go">${t("open")} →</span>
  </div>`;
}
