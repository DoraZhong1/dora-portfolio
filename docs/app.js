"use strict";
const main = document.getElementById("main-content");
const menuButton = document.querySelector(".menu-toggle");
const nav = document.getElementById("main-nav");
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const present = value => typeof value === "string" && value.trim().length > 0;
const themeOf = p => ["blue","teal","peach","lilac"].includes(p.theme) ? p.theme : "blue";
const routeFor = p => "#/projects/" + encodeURIComponent(p.slug);
const safeURL = value => {
  if (!present(value)) return "";
  const v = value.trim();
  if (v.startsWith("/uploads/")) return "." + v;
  if (/^(?:\.\/)?uploads\/[a-zA-Z0-9_./%() -]+$/.test(v) && !v.split("/").includes("..")) return v;
  try { const u = new URL(v); return ["https:","http:"].includes(u.protocol) ? u.href : ""; }
  catch { return ""; }
};
let about, projects, classes;
function chips(items) {
  return Array.isArray(items) && items.length ? '<ul class="chip-list">'+items.filter(present).map(item=>'<li>'+esc(item)+'</li>').join("")+'</ul>' : "";
}
function art(photo, alt) {
  const url = safeURL(photo);
  return url ? `<div class="hero-visual has-photo"><img src="${esc(url)}" alt="${esc(alt || "Portrait")}"></div>` :
    '<div class="hero-visual" aria-hidden="true"><div class="hero-art"><div class="art-orb"></div><div class="art-sticker"></div><div class="art-spark">✳</div><div class="art-lines"><i></i><i></i><i></i></div></div></div>';
}
function cover(p) {
  const image = safeURL(p.image), theme = themeOf(p);
  if(image) return `<div class="cover cover--${theme}"><img src="${esc(image)}" alt="${esc(p.image_alt || p.title)}" loading="lazy"></div>`;
  const motifs = {
    "conectatutor": "<span>C</span><span>T</span>",
    "young-innovators-lab": "YIL<span>✳</span>",
    "innovation-flex-leader": "IF<span>✦</span>",
    "cooper-hewitt-2024": "<span>✳</span>CH"
  };
  const short = String(p.title || "").split(/\s+/).filter(Boolean).slice(0,3).map(x=>x.charAt(0).toUpperCase()).join("") || "✳";
  return `<div class="cover cover--${theme}" aria-hidden="true"><div class="cover-design"><div class="motif">${motifs[p.slug] || esc(short)}</div></div></div>`;
}
function projectCard(p) {
  return `<a class="project-card" href="${esc(routeFor(p))}">
    ${cover(p)}
    <div class="card-copy">
      <div class="card-copy-top"><div><p class="category">${esc(p.category || "Project")}</p><h3>${esc(p.title)}</h3></div>${present(p.date)?`<span class="card-date">${esc(p.date)}</span>`:""}</div>
      ${present(p.summary)?`<p>${esc(p.summary)}</p>`:""}
      <div class="card-foot">View project</div>
    </div>
  </a>`;
}
const projectGrid = list => list.length ? `<div class="project-grid">${list.map(projectCard).join("")}</div>` : '<div class="empty-note">No projects have been added yet.</div>';
function home() {
  return `<div class="shell">
    <section class="hero">
      <div class="hero-copy">
        <p class="eyebrow">Personal portfolio</p>
        <h1>${esc(about.headline || "Hi, I’m " + about.name + ".")}</h1>
        ${present(about.tagline)?`<p class="hero-tagline">${esc(about.tagline)}</p>`:""}
        ${present(about.intro)?`<p class="lede">${esc(about.intro)}</p>`:""}
        <div class="buttons"><a class="btn" href="#/projects">Explore my projects</a><a class="btn secondary" href="#/about">About me</a></div>
      </div>
      ${art(about.photo,about.photo_alt)}
    </section>
    <section class="section">
      <div class="section-heading"><div><h2>My projects</h2></div><a class="text-link" href="#/projects">All projects</a></div>
      ${projectGrid(projects)}
    </section>
    <section class="about-preview">
      <div><h2>Innovation classes</h2><p>Coursework, skills, and the ideas I’ve explored in class.</p><a href="#/classes" class="text-link">Explore my classes</a></div>
      <div>${chips(classes.map(c=>c.title))}</div>
    </section>
  </div>`;
}
function aboutPage() {
  let contact = "";
  if (present(about.email) && /^[^\s<>@]+@[^\s<>@]+\.[^\s<>@]+$/.test(about.email)) contact += `<a class="btn secondary" href="mailto:${esc(about.email)}">Email me</a>`;
  [["GitHub",about.github],["LinkedIn",about.linkedin]].forEach(([label,value])=>{const url=safeURL(value);if(url)contact+=`<a class="btn secondary" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`;});
  return `<div class="shell"><header class="page-head"><h1>About me</h1><p class="lede">${esc(about.tagline)}</p></header>
    <div class="bio-layout page-content">
      <div class="bio-body"><h2>Hi, I’m ${esc(about.name)}.</h2><p>${esc(about.intro)}</p>
        ${present(about.bio)?`<p>${esc(about.bio)}</p>`:""}
        ${about.interests?.length?`<section class="content-section"><h2>My interests</h2>${chips(about.interests)}</section>`:""}
        ${contact?`<div class="contact-list">${contact}</div>`:""}
        <a class="text-link" href="#/projects">See my work</a>
      </div>
      ${art(about.photo,about.photo_alt)}
    </div></div>`;
}
function projectsPage() {
  return `<div class="shell"><header class="page-head"><h1>Projects</h1><p class="lede">A collection of my work in innovation, design, education, and leadership.</p></header><section class="page-content">${projectGrid(projects)}</section></div>`;
}
function section(title, value) {
  return present(value) ? `<section class="content-section"><h2>${title}</h2><p>${esc(value)}</p></section>` : "";
}
function detailPage(p) {
  let meta = "";
  for(const [label,value] of [["Role",p.role],["Year",p.date],["Focus",p.category]]) if(present(value))meta+=`<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`;
  const sections = [["About the project",p.overview],["The challenge",p.challenge],["My process",p.process],["Outcome",p.outcome],["What I learned",p.reflection]].map(([title,value])=>section(title,value)).join("");
  const gallery = Array.isArray(p.gallery) ? p.gallery.map(safeURL).filter(Boolean).map((url,i)=>`<img src="${esc(url)}" alt="${esc(p.title)} — gallery image ${i+1}" loading="lazy">`).join(""):"";
  const link = safeURL(p.link);
  const next = projects.length > 1 ? projects[(projects.indexOf(p)+1)%projects.length]:null;
  return `<div class="shell detail">
    <a class="breadcrumb" href="#/projects">All projects</a>
    <div class="detail-layout">
      <aside class="detail-sidebar"><h2>Projects</h2>${projects.map(q=>`<a ${q.slug===p.slug?'class="active" aria-current="page"':''} href="${esc(routeFor(q))}">${esc(q.title)}</a>`).join("")}</aside>
      <article class="detail-main">
        <p class="eyebrow">${esc(p.category || "Project")}</p><h1>${esc(p.title)}</h1>
        ${present(p.summary)?`<p class="lede">${esc(p.summary)}</p>`:""}
        ${cover(p)}
        ${meta?`<dl class="meta-grid">${meta}</dl>`:""}
        ${sections || '<p class="empty-note">Project details coming soon.</p>'}
        ${gallery?`<section class="content-section"><h2>Project gallery</h2><div class="project-gallery">${gallery}</div></section>`:""}
        ${link?`<a href="${esc(link)}" class="btn secondary" target="_blank" rel="noopener noreferrer">${esc(p.link_label || "Project website")}</a>`:""}
        <div class="detail-bottom"><a class="text-link" href="#/projects">All projects</a>${next?`<a class="btn" href="${esc(routeFor(next))}">Next: ${esc(next.title)}</a>`:""}</div>
      </article>
    </div></div>`;
}
function classesPage() {
  const courses = classes.map(c=>{
    const image = safeURL(c.image);
    return `<article class="course-card"><div>
      ${present(c.status)||present(c.year)?`<p class="course-status">${[c.status,c.year].filter(present).map(esc).join(" · ")}</p>`:""}
      <h2>${esc(c.title)}</h2>
      ${present(c.summary)?`<p>${esc(c.summary)}</p>`:""}
      ${chips(c.skills)}
      ${present(c.work)?`<section class="content-section"><h3>Class work & projects</h3><p>${esc(c.work)}</p></section>`:""}
    </div>${image?`<img src="${esc(image)}" alt="${esc(c.image_alt || c.title)}" loading="lazy">`:""}</article>`;
  }).join("");
  return `<div class="shell"><header class="page-head"><h1>Innovation classes</h1><p class="lede">My learning journey through design, technology, and innovation.</p></header>
    <div class="page-content"><div class="course-list">${courses || '<p class="empty-note">No classes have been added yet.</p>'}</div></div>
  </div>`;
}
function route() {
  const path = (location.hash.replace(/^#\/?/,"").replace(/\/$/,"") || "");
  let selected = "home", pageTitle = "", content;
  if(path==="about"){selected="about";pageTitle="About me";content=aboutPage();}
  else if(path==="projects"){selected="projects";pageTitle="Projects";content=projectsPage();}
  else if(path.startsWith("projects/")) {
    let slug; try{slug=decodeURIComponent(path.slice(9));}catch{slug="";}
    const p=projects.find(q=>q.slug===slug);selected="projects";
    if(p){pageTitle=p.title;content=detailPage(p);}else{pageTitle="Projects";content='<div class="shell page-head"><h1>Project not found</h1><a class="btn" href="#/projects">All projects</a></div>';}
  } else if(path==="classes"){selected="classes";pageTitle="Innovation classes";content=classesPage();}
  else if(path===""){content=home();}
  else {pageTitle="Page not found";content='<div class="shell page-head"><h1>Page not found</h1><a class="btn" href="#/">Home</a></div>';}
  document.title = (pageTitle ? pageTitle+" | " : "") + (about.name || "My") + " Portfolio";
  main.innerHTML=content;
  nav.querySelectorAll("[data-nav]").forEach(a=>{
    const active=a.dataset.nav===selected;
    a.classList.toggle("active",active);
    if(active)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");
  });
  nav.classList.remove("open");menuButton.setAttribute("aria-expanded","false");
  window.scrollTo(0,0);
}
menuButton.addEventListener("click",()=>{
  const open=nav.classList.toggle("open");menuButton.setAttribute("aria-expanded",String(open));
});
document.querySelector(".skip").addEventListener("click",e=>{e.preventDefault();main.focus();});
async function readContent(name){
  const res=await fetch("content/"+name+".json",{cache:"no-cache"});
  if(!res.ok)throw new Error(name+" content could not load");
  return res.json();
}
Promise.all([readContent("about"),readContent("projects"),readContent("classes")]).then(data=>{
  [about,projects,classes]=data;
  if(!about || !Array.isArray(projects) || !Array.isArray(classes))throw new Error("Invalid portfolio data");
  for(const marker of document.querySelectorAll(".wordmark-name")) marker.textContent=about.name || "Portfolio";
  document.querySelector(".footer-name").innerHTML=esc(about.name || "Portfolio")+'<span class="wordmark-dot">.</span>';
  window.addEventListener("hashchange",()=>{route();main.focus({preventScroll:true});});
  route();
}).catch(error=>{
  console.error(error);
  main.innerHTML='<div class="shell page-head"><h1>Unable to load portfolio</h1><p class="lede">Please refresh the page or check that the content files are published.</p></div>';
});
