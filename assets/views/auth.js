import { $, busy, L, sb, t, toast } from "../core.js";

export function renderAuth(view, mode) {
  const titles = { login: t("welcome"), signup: t("signup"), reset: L("Reset password", "重置密码"), "update-password": L("Set a new password", "设置新密码") };
  const showEmail = mode !== "update-password";
  const showPass = mode !== "reset";
  view.innerHTML = `
  <div class="auth card hl">
    <h2>${titles[mode]}</h2>
    <p class="mute small">${t("tagline")}</p>
    <form id="f" autocomplete="on">
      ${showEmail ? `<label>${t("email")}</label><input id="em" type="email" autocomplete="email" required>` : ""}
      ${showPass ? `<label>${mode === "update-password" ? t("new_password") : t("password")}</label><input id="pw" type="password" minlength="8" autocomplete="${mode === "login" ? "current-password" : "new-password"}" required>` : ""}
      ${mode === "signup" ? `<p class="faint small" style="margin-top:10px">${L("By creating an account you agree to the Terms of Service and Privacy Policy.", "注册即表示您同意服务条款与隐私政策。")}</p>` : ""}
      <button class="btn primary block" style="margin-top:18px" id="go">${{ login: t("signin"), signup: t("signup"), reset: t("reset_send"), "update-password": t("save") }[mode]}</button>
    </form>
    <div class="row spread small" style="margin-top:16px">
      ${mode === "login" ? `<a href="#/reset">${t("forgot")}</a><span>${t("no_account")} <a href="#/signup">${t("signup")}</a></span>` : ""}
      ${mode === "signup" ? `<span>${t("have_account")} <a href="#/login">${t("signin")}</a></span>` : ""}
      ${mode === "reset" ? `<a href="#/login">${t("signin")}</a>` : ""}
    </div>
  </div>`;
  $("#f").onsubmit = (e) => {
    e.preventDefault();
    const email = $("#em")?.value.trim().toLowerCase();
    const password = $("#pw")?.value;
    busy($("#go"), async () => {
      if (mode === "login") {
        const { error } = await sb.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else if (mode === "signup") {
        const { data, error } = await sb.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/#/` } });
        if (error) throw error;
        if (!data.session) toast(L("Check your email to confirm your account.", "请查收邮件确认账号。"));
        else toast(L("Account created. Welcome!", "注册成功，欢迎！"));
      } else if (mode === "reset") {
        const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/#/update-password` });
        if (error) throw error;
        toast(L("If this email has an account, a reset link is on its way.", "如该邮箱已注册，重置链接已发送。"));
      } else {
        const { error } = await sb.auth.updateUser({ password });
        if (error) throw error;
        toast(L("Password updated.", "密码已更新。"));
        location.hash = "#/";
      }
    });
  };
}
