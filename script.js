function getPreference(key, fallback) {
  try { return localStorage.getItem(key) || fallback; } catch (_) { return fallback; }
}
function setPreference(key, value) {
  try { localStorage.setItem(key, value); } catch (_) {}
}
function applyLanguage(lang) {
  document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
  document.querySelectorAll("[data-zh][data-en]").forEach(element => {
    element.textContent = lang === "zh" ? element.dataset.zh : element.dataset.en;
  });
  const toggle = document.querySelector("#langToggle");
  if (toggle) toggle.textContent = lang === "zh" ? "English" : "中文";
  const menu = document.querySelector("#menuToggle");
  if (menu) menu.setAttribute("aria-label", lang === "zh" ? "打开导航菜单" : "Toggle navigation");
  const theme = document.querySelector("#themeToggle");
  if(theme) theme.setAttribute("aria-label", lang === "zh" ? "切换明暗主题" : "Toggle light or dark theme");
  setPreference("preferredLang",lang);
}
function setupLanguageToggle() {
  const toggle=document.querySelector("#langToggle");
  let lang=getPreference("preferredLang","zh")==="en"?"en":"zh";
  applyLanguage(lang);
  if(toggle) toggle.addEventListener("click",()=> {lang=lang==="zh"?"en":"zh";applyLanguage(lang);});
}
function setupTheme(){
  const actions=document.querySelector(".nav-actions");
  if(!actions)return;
  const button=document.createElement("button");
  button.type="button";button.id="themeToggle";button.className="theme-toggle";
  actions.prepend(button);
  let theme=getPreference("portfolioTheme","dark")==="light"?"light":"dark";
  const apply=()=>{
    document.documentElement.dataset.theme=theme;
    button.textContent=theme==="dark"?"☼":"☾";
    button.setAttribute("aria-pressed",String(theme==="light"));
    setPreference("portfolioTheme",theme);
  };
  button.addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";apply();});
  apply();
}
function setupMobileMenu() {
  const button=document.querySelector("#menuToggle");
  const nav=document.querySelector("#navLinks");
  if (!button || !nav) return;
  button.type="button";button.setAttribute("aria-controls","navLinks");button.setAttribute("aria-expanded","false");
  const close=()=>{nav.classList.remove("open");button.setAttribute("aria-expanded","false");};
  button.addEventListener("click",()=>{const open=nav.classList.toggle("open");button.setAttribute("aria-expanded",String(open));});
  nav.querySelectorAll("a").forEach(link=>link.addEventListener("click",close));
  document.addEventListener("keydown",e=>{if(e.key==="Escape")close();});
}
function setupProjectFilters(){
  const buttons=[...document.querySelectorAll("[data-filter]")];
  const cards=[...document.querySelectorAll(".project-card[data-category]")];
  if(!buttons.length||!cards.length)return;
  buttons.forEach(button=>button.addEventListener("click",()=>{
    const filter=button.dataset.filter;
    buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));
    cards.forEach(card=>{card.hidden=filter!=="all"&&card.dataset.category!==filter;});
  }));
}
setupTheme();
setupLanguageToggle();
setupMobileMenu();
setupProjectFilters();
