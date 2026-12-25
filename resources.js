(() => {
  const grid=document.getElementById("resource-grid"), input=document.getElementById("resource-search"), state=document.getElementById("resource-state"), count=document.getElementById("resource-count"), total=document.getElementById("resource-total"), updated=document.getElementById("resource-updated"), buttons=[...document.querySelectorAll("[data-cat]")];
  let items=[], category="all", ready=false, currentData=null, failed=false;
  const zh=()=>document.documentElement.lang.startsWith("zh");
  const labels={fundamentals:["基础与教程","Foundations"],papers:["论文与基准","Papers"],agents:["RUA 与 Harness","RUA & Harness"],tools:["工程工具","Tools"],models:["机器人模型","Models"],marine:["海洋机器人","Marine robotics"],industry:["产业观察","Industry"]};
  const kindEn={"学习路线":"Roadmap","资料索引":"Index","项目":"Project","教程":"Tutorial","论文索引":"Paper index","参考工具":"Reference","行业索引":"Industry directory","平台":"Platform","媒体":"Media","论文追踪":"Paper feed","基准":"Benchmark","机构发布":"Research update","机构":"Organization","经验文章":"Article","开源项目":"Open-source project","论文预印本":"Preprint","官方文档":"Official docs","官方资料":"Official specs"};
  function el(tag, cls, txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;}
  function render(){
    input.placeholder=zh()?"搜索：RUA、ROS、抓取、RL、水下…":"Search: RUA, ROS, grasping, RL, underwater…";
    input.setAttribute("aria-label",zh()?"搜索资料":"Search resources");
    if(!ready){state.textContent=failed?(zh()?"资料载入失败，请刷新页面重试。":"Could not load resources. Refresh to retry."):(zh()?"正在载入资料…":"Loading resources…");return;}
    const terms=input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    const filtered=items.filter(r=>(category==="all"||r.category===category)&&terms.every(term=>[r.title,r.zh,r.en,r.kind,r.url,...r.tags,...(labels[r.category]||[])].join(" ").toLowerCase().includes(term)));
    grid.replaceChildren();
    for(const r of filtered){
      const card=el("a","resource-card");card.href=r.url;card.target="_blank";card.rel="noopener noreferrer";
      const top=el("div","resource-kicker");top.append(el("span",null,(labels[r.category]||[r.category,r.category])[zh()?0:1]),el("span",null,zh()?r.kind:kindEn[r.kind]||r.kind));card.append(top,el("h3",null,r.title),el("p",null,zh()?r.zh:r.en));
      const tags=el("div","resource-tags");r.tags.forEach(tag=>tags.append(el("span",null,tag)));card.append(tags);
      const foot=el("div","resource-footer");const source=r.source==="tracker"?(zh()?"公开科研追踪":"Public research watch"):(zh()?"收藏导入":"Imported bookmark");
      const stamp=zh()?"收录：":"Added: ";foot.append(el("div",null,source+" · "+stamp+r.added));if(r.published)foot.append(el("div",null,(zh()?"发布：":"Published: ")+r.published));foot.append(el("strong",null,zh()?"打开原始资料 ↗":"Open original resource ↗"));card.append(foot);grid.append(card);
    }
    total.textContent=zh()?items.length+" 条资料":items.length+" resources";
    updated.textContent=(zh()?"最后更新：":"Updated: ")+currentData.updated;
    count.textContent=zh()?"显示 "+filtered.length+" / "+items.length+" 条":filtered.length+" / "+items.length+" results";
    state.hidden=filtered.length>0;state.textContent=zh()?"没有匹配的资料，请尝试其他关键词。":"No matching resources. Try a different search.";
  }
  buttons.forEach(button=>button.addEventListener("click",()=>{category=button.dataset.cat;buttons.forEach(b=>b.setAttribute("aria-pressed",String(b===button)));render();}));
  input.addEventListener("input",render);
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:["lang"]});
  fetch("/resources.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw new Error("HTTP");return r.json()}).then(data=>{
    currentData=data;
    const seen=new Set();
    items=data.items.filter(r=>{if(!r||typeof r.url!=="string"||!r.url.startsWith("https://")||seen.has(r.url)||!Array.isArray(r.tags))return false;seen.add(r.url);return true;}).sort((a,b)=>b.added.localeCompare(a.added));
    ready=true;render();
  }).catch(()=>{failed=true;render();});
  render();
})();