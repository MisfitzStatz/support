(() => {
"use strict";
const LANGS=["en","de","es","fr","ru"];
const labels={
en:{back:"← Support",search:"Search support...",empty:"No articles found.",notFound:"Article not found.",loading:"Loading article...",missing:"This article is not available yet.",home:"Misfitz Support"},
de:{back:"← Support",search:"Support durchsuchen...",empty:"Keine Artikel gefunden.",notFound:"Artikel nicht gefunden.",loading:"Artikel wird geladen...",missing:"Dieser Artikel ist noch nicht verfügbar.",home:"Misfitz Support"},
es:{back:"← Soporte",search:"Buscar en soporte...",empty:"No se encontraron artículos.",notFound:"Artículo no encontrado.",loading:"Cargando artículo...",missing:"Este artículo aún no está disponible.",home:"Soporte de Misfitz"},
fr:{back:"← Assistance",search:"Rechercher...",empty:"Aucun article trouvé.",notFound:"Article introuvable.",loading:"Chargement de l’article...",missing:"Cet article n’est pas encore disponible.",home:"Assistance Misfitz"},
ru:{back:"← Поддержка",search:"Поиск...",empty:"Статьи не найдены.",notFound:"Статья не найдена.",loading:"Загрузка статьи...",missing:"Эта статья пока недоступна.",home:"Поддержка Misfitz"}
};
const routeParam=new URLSearchParams(location.search).get("route");
if(routeParam){history.replaceState(null,"",routeParam+location.hash)}
const parts=location.pathname.replace(/\/$/,"").split("/").filter(Boolean);
let lang="en";
const $=s=>document.querySelector(s);
const t=k=>labels[lang]?.[k]||labels.en[k];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function readLang(){const h=location.hash.slice(1).toLowerCase();if(LANGS.includes(h))return h;try{const v=localStorage.getItem("misfitz-support-language");if(LANGS.includes(v))return v}catch{}return"en"}
function setLang(v){if(!LANGS.includes(v))return;lang=v;try{localStorage.setItem("misfitz-support-language",v)}catch{};history.replaceState(null,"",location.pathname+location.search+"#"+v);render()}
function inline(text){
 let s=esc(text);
 s=s.replace(/\\(https?:\/\/[^\s)]+)\\/g,'$1');
 s=s.replace(/\(([^)]+)\)\[(https?:\/\/[^\]]+)\]/g,(_,label,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>');
 s=s.replace(/!\[([^\]]*)\]\((https?:\/\/[^ )]+)\)/g,(_,alt,url)=>'<img loading="lazy" src="'+esc(url)+'" alt="'+alt+'">');
 s=s.replace(/\[(!?https?:\/\/[^\]]+)\]/g,(_,url)=>'<img loading="lazy" src="'+esc(url.replace(/^!/,""))+'" alt="Article image">');
 s=s.replace(/\[([^\]]+)\]\((https?:\/\/[^ )]+)\)/g,(_,label,url)=>'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+label+'</a>');
 s=s.replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>").replace(/\*(.+?)\*/g,"<em>$1</em>").replace(/__(.+?)__/g,"<u>$1</u>").replace(/~~(.+?)~~/g,"<del>$1</del>").replace(/`([^`]+)`/g,"<code>$1</code>");
 return s;
}
function markdown(source){
 const lines=String(source||"").replace(/\r/g,"").split("\n");let html="",paragraph=[],list=null;
 const flush=()=>{if(paragraph.length){html+="<p>"+paragraph.map(inline).join("<br>")+"</p>";paragraph=[]}};
 const closeList=()=>{if(list){html+="</"+list+">";list=null}};
 for(let i=0;i<lines.length;i++){
  const line=lines[i],trim=line.trim();let m;
  if(!trim){flush();closeList();continue}
  if((m=trim.match(/^(NOTE|WARNING|DANGER):\s*(.*)$/i))){
   flush();closeList();const kind=m[1].toLowerCase(),body=[];
   if(m[2])body.push(m[2]);
   while(i+1<lines.length&&!/^(#{1,3}\s+|NOTE:|WARNING:|DANGER:|[-*]\s+|\d+\.\s+|\[https?:)/i.test(lines[i+1].trim()))body.push(lines[++i]);
   const title=kind.toUpperCase();
   const icon=kind==="note"
    ? '<svg class="md-callout-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.5h.01"/></svg>'
    : kind==="warning"
     ? '<svg class="md-callout-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.7 3h15.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"/><path d="M12 9v4M12 17h.01"/></svg>'
     : '<svg class="md-callout-icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m5 5 14 14"/></svg>';
   html+='<aside class="md-callout '+kind+'"><div class="md-callout-title">'+icon+'<span>'+title+(body.length&&m[2]?" "+inline(body.shift()):"")+'</span></div>'+(body.length?'<div class="md-callout-body">'+body.map(line=>line.trim()?'<p>'+inline(line)+'</p>':"").join("")+'</div>':"")+'</aside>';
   continue;
  }
  if((m=trim.match(/^(#{1,3})\s+(.+)$/))){flush();closeList();const level=m[1].length;html+='<h'+level+'>'+inline(m[2])+'</h'+level+'>';continue}
  if((m=trim.match(/^[-*]\s+(.+)$/))){flush();if(list!=="ul"){closeList();list="ul";html+="<ul>"}html+="<li>"+inline(m[1])+"</li>";continue}
  if((m=trim.match(/^\d+\.\s+(.+)$/))){flush();if(list!=="ol"){closeList();list="ol";html+="<ol>"}html+="<li>"+inline(m[1])+"</li>";continue}
  if((m=trim.match(/^>\s?(.*)$/))){flush();closeList();html+="<blockquote>"+inline(m[1])+"</blockquote>";continue}
  if((m=trim.match(/^\`\`\`(.*)$/))){flush();closeList();const code=[];while(i+1<lines.length&&!/^\`\`\`/.test(lines[i+1]))code.push(lines[++i]);if(i+1<lines.length)i++;html+='<pre><code>'+esc(code.join("\n"))+'</code></pre>';continue}
  if(/^\[(https?:\/\/[^\]]+)\]$/.test(trim)){flush();closeList();html+='<figure class="md-image">'+inline(trim)+'</figure>';continue}
  paragraph.push(trim);
 }
 flush();closeList();return html;
}
function categoryPage(c){
 document.title=(c.titles?.[lang]||c.titles?.en)+" - Misfitz Support";
 $("#app").innerHTML='<section class="page-header"><a href="/#'+lang+'">'+t("back")+'</a><h1>'+esc(c.titles?.[lang]||c.titles?.en)+'</h1><p>'+esc(c.descriptions?.[lang]||c.descriptions?.en||"")+'</p></section><section class="article-list">'+c.articles.map(id=>{const a=SUPPORT_ARTICLES[c.id]?.[id];return a?'<a class="article-card" href="/'+c.id+'/'+id+'#'+lang+'"><h2>'+esc(a.title?.[lang]||a.title?.en||id)+'</h2><p>'+esc(a.description?.[lang]||a.description?.en||"")+'</p></a>':""}).join("")+'</section>';
}
async function articlePage(c,id){
 const a=SUPPORT_ARTICLES[c.id]?.[id];if(!a){notFound();return}
 const title=a.title?.[lang]||a.title?.en||id,description=a.description?.[lang]||a.description?.en||"";
 document.title=title+" - Misfitz Support";
 $("#app").innerHTML='<article class="article"><a href="/'+c.id+'/#'+lang+'">'+esc(c.titles?.[lang]||c.titles?.en)+'</a><h1>'+esc(title)+'</h1><p class="article-intro">'+esc(description)+'</p><div class="article-content">'+t("loading")+'</div></article>';
 const box=$(".article-content");let content="",used=lang;
 try{const response=await fetch('/content/'+c.id+'/'+id+'/'+lang.toUpperCase()+'.md',{cache:"no-cache"});if(response.ok)content=await response.text();else if(lang!=="en"){const fallback=await fetch('/content/'+c.id+'/'+id+'/EN.md',{cache:"no-cache"});if(fallback.ok){content=await fallback.text();used="en"}}}catch(e){console.error("Markdown loading failed",e)}
 if(!content){box.innerHTML='<p>'+t("missing")+'</p>';return}
 const parsed=markdown(content);
 // The first H1 in the Markdown file is the article's canonical headline; avoid duplicating the metadata heading.
 box.innerHTML=parsed;
 const first=box.querySelector("h1");if(first){first.remove()}
 box.querySelectorAll(".md-image img").forEach(img=>{img.addEventListener("click",()=>openImage(img.src,img.alt))});
 box.querySelectorAll("img:not(.md-image img)").forEach(img=>{img.addEventListener("click",()=>openImage(img.src,img.alt))});
 if(used!==lang){const note=document.createElement("p");note.className="language-fallback";note.textContent=lang.toUpperCase()+" version unavailable. Showing English.";box.prepend(note)}
}
function openImage(src,alt){const overlay=document.createElement("div");overlay.className="md-lightbox";overlay.innerHTML='<button type="button" aria-label="Close">×</button><img src="'+esc(src)+'" alt="'+esc(alt)+'">';overlay.addEventListener("click",()=>overlay.remove());document.body.append(overlay)}
function notFound(){document.title="404 - Misfitz Support";$("#app").innerHTML='<section class="article"><a href="/#'+lang+'">'+t("back")+'</a><h1>'+t("notFound")+'</h1></section>'}
function home(){
 document.title=t("home");
 const intro={en:"Find answers and information about Misfitz.",de:"Finde Antworten und Hilfe zu Misfitz.",es:"Encuentra respuestas e información sobre Misfitz.",fr:"Trouvez des réponses et des informations sur Misfitz.",ru:"Найдите ответы и информацию о Misfitz."};
 $("#app").innerHTML='<section class="hero"><h1>'+t("home")+'</h1><p>'+intro[lang]+'</p><div class="search"><input id="searchInput" type="search" placeholder="'+t("search")+'" aria-label="'+t("search")+'"><div id="searchResults" class="search-results" hidden></div></div></section><section class="category-grid">'+SUPPORT_CATEGORIES.map(c=>'<a class="category-card" href="/'+c.id+'/#'+lang+'"><h2>'+esc(c.titles?.[lang]||c.titles?.en)+'</h2><p>'+esc(c.descriptions?.[lang]||c.descriptions?.en||"")+'</p></a>').join("")+'</section>';
 search();
}
function search(){const input=$("#searchInput"),results=$("#searchResults");if(!input||!results)return;input.addEventListener("input",()=>{const q=input.value.trim().toLowerCase();if(!q){results.hidden=true;return}const hits=[];SUPPORT_CATEGORIES.forEach(c=>c.articles.forEach(id=>{const a=SUPPORT_ARTICLES[c.id]?.[id];if(!a)return;const hay=[a.title?.[lang],a.title?.en,a.description?.[lang],a.description?.en,a.keywords].join(" ").toLowerCase();if(q.split(/\s+/).every(w=>hay.includes(w)))hits.push('<a class="search-result" href="/'+c.id+'/'+id+'#'+lang+'">'+esc(a.title?.[lang]||a.title?.en)+'</a>')}));results.innerHTML=hits.slice(0,8).join("")||'<div class="search-empty">'+t("empty")+'</div>';results.hidden=false})}
function header(){if(window.MisfitzSite)window.MisfitzSite.render();const select=$("#languageSelect");if(select){select.value=lang;select.onchange=()=>setLang(select.value)}}
function render(){lang=readLang();document.documentElement.lang=lang;header();if(!parts.length)home();else{const c=SUPPORT_CATEGORIES.find(x=>x.id===parts[0]);if(!c){notFound();return}if(parts.length===1)categoryPage(c);else if(parts.length===2)articlePage(c,parts[1]);else notFound()}}
window.addEventListener("hashchange",()=>{lang=readLang();render()});
render();
})();