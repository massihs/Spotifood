import { isRtl, translator } from "/i18n.js";
import { icon } from "/icons.js";

const $ = (id) => document.getElementById(id);
const s = await window.spotifood.state();
// Before the PC knows the restaurant: Persian (or the language last chosen here), not Windows' language,
// which is often English on Iranian PCs.
const LANGS = { fa: "فارسی", en: "English", fr: "Français" };
const saved = localStorage.getItem("sf-lang");
const locale = LANGS[saved] ? saved : LANGS[s.locale] ? s.locale : "fa";
const t = translator(locale);
document.documentElement.dir = isRtl(locale) ? "rtl" : "ltr";
document.documentElement.lang = locale;
const TILES = ["#f06a0c", "#7c3aed", "#0d9488", "#2563eb"];
$("title").textContent = t("setupTitle");
$("body").textContent = t("setupBody");
$("feats").innerHTML = [
  ["receipt", "featPos"],
  ["wifiOff", "featOffline"],
  ["printer", "featPrint"],
  ["phone", "featPhones"],
]
  .map(([i, k], n) => `<div class="feat"><span class="ico tile3d" style="--tile:${TILES[n]}">${icon(i)}</span><span><b>${t(`${k}Title`)}</b><span>${t(`${k}Body`)}</span></span></div>`)
  .join("");
$("formTitle").textContent = t("setupFormTitle");
$("serverLabel").innerHTML = `${icon("server")}${t("server")}`;
$("go").innerHTML = `${t("signIn")}${icon("arrow", { cls: "flip" })}`;
$("hint").textContent = t("setupHint");
$("version").textContent = t("version", { v: s.version });
$("secure").innerHTML = `${icon("shield")} HTTPS`;
$("langs").innerHTML = Object.entries(LANGS)
  .map(([k, v]) => `<button type="button" data-lang="${k}" aria-pressed="${k === locale}">${v}</button>`)
  .join("");
for (const btn of document.querySelectorAll("[data-lang]"))
  btn.onclick = () => {
    localStorage.setItem("sf-lang", btn.dataset.lang);
    location.reload();
  };
$("server").value = s.serverUrl;
$("go").onclick = async () => {
  $("err").textContent = "";
  try {
    await window.spotifood.action("setServer", $("server").value);
    await window.spotifood.action("login");
  } catch {
    $("err").textContent = "https://…";
  }
};
