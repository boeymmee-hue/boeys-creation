'use strict';
const $=s=>document.querySelector(s);
const escapeHTML=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dialog=$('#project-dialog');let lastTrigger;
const originalURL=p=>p.reel?`https://www.instagram.com/reel/${p.reel}/`:`https://drive.google.com/file/d/${p.drive}/view`;
const embedURL=p=>p.reel?`https://www.instagram.com/reel/${p.reel}/embed/?hl=en`:`https://drive.google.com/file/d/${p.drive}/preview`;
function tags(p){return p.tags.map(t=>`<span>${escapeHTML(t)}</span>`).join('')}
function platformBadge(p){
 if(p.reel){const views=p.tags[2].split(' ')[0];return '<span class="platform-badge"><svg viewBox="0 0 24 24" aria-label="Instagram" role="img"><rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.2" fill="currentColor"/></svg><span>'+escapeHTML(views)+' views</span></span>'}
 if(p.id==='social-twins')return '<span class="platform-badge"><svg viewBox="0 0 28 22" aria-label="YouTube" role="img"><rect x="1" y="2" width="26" height="18" rx="5" fill="currentColor"/><path d="m11 7 8 4-8 4Z" fill="var(--cream)"/></svg><span>3M+ channel views</span></span>';
 return '<span class="project-label">'+escapeHTML(p.label)+'</span>';
}
function cover(p){
 const art=`<div class="reel-art"><span>${escapeHTML(p.label)}</span><strong aria-hidden="true">▶</strong></div>`;
 const image=p.poster|| (p.drive?`https://drive.google.com/thumbnail?id=${p.drive}&sz=w1000`:null);
 return art+(image?`<img src="${image}" loading="lazy" alt="${escapeHTML(p.title)} preview" referrerpolicy="no-referrer">`:'');
}
const GROUPS=[{id:'film',title:'Film & cinematic stories',description:'Concept, narrative and the rhythm of an edit.'},{id:'social',title:'Social stories',description:'YouTube entertainment and short-form Instagram stories.'},{id:'ads',title:'Performance creatives',description:'Hook-led drama edits made for a vertical screen.'},{id:'ai',title:'AI films',description:'Experiments in imagination, creation and generation.'}];
$('#project-groups').innerHTML=GROUPS.map((g,i)=>{const items=PROJECTS.filter(p=>p.category===g.id);return `<details class="project-group" ${i<2?'open':''}><summary><div class="group-heading"><h3>${g.title}</h3></div><span class="group-plus" aria-hidden="true">+</span></summary><div class="project-grid">${items.map((p,n)=>`<article class="project-card" style="--order:${n}"><button type="button" class="project-cover" data-project="${p.id}" aria-label="Preview ${escapeHTML(p.title)}">${cover(p)}<span class="project-format">${p.format}</span><span class="play-mini" aria-hidden="true">▶</span></button><div class="project-info"><div class="project-platform">${platformBadge(p)}</div><h3><button type="button" data-project="${p.id}">${escapeHTML(p.title)}</button></h3><small>${escapeHTML(p.role)}</small></div></article>`).join('')}</div></details>`}).join('');
document.querySelectorAll('.project-cover img').forEach(img=>{img.addEventListener('error',()=>img.classList.add('failed-thumb'),{once:true})});
// Broadcast credits have no media identifiers or preview controls in the public collection.
function openProject(id,trigger){const p=PROJECTS.find(x=>x.id===id);if(!p)return;lastTrigger=trigger||document.activeElement;const opening=document.querySelector(".stage iframe");if(opening){opening.dataset.restoreSrc=opening.src;opening.removeAttribute("src");}$('#dialog-title').textContent=p.title;$('#dialog-category').innerHTML=platformBadge(p);$('#dialog-tags').innerHTML=tags(p);$('#original-link').href=originalURL(p);$('#dialog-player').className='dialog-player'+(p.reel?' reel-player':p.format==='9:16'?' portrait':'');const frame=document.createElement('iframe');frame.src=embedURL(p);frame.title=`${p.title} video preview`;frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';$('#dialog-player').replaceChildren(frame);dialog.showModal();$('#close-player').focus()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-project]');if(b)openProject(b.dataset.project,b)});
$('#close-player').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',()=>{$('#dialog-player').replaceChildren();lastTrigger?.isConnected&&lastTrigger.focus()});dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()});
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');let userPaused=false;try{userPaused=localStorage.getItem('boey-cinema-motion')==='paused'}catch{}
function applyMotion(){const paused=userPaused||reducedMotion.matches;document.body.classList.toggle('motion-paused',paused);$('#motion-toggle').setAttribute('aria-pressed',String(paused));$('#motion-toggle').textContent=reducedMotion.matches?'Reduced motion':paused?'Resume animation':'Pause animation';$('#motion-toggle').disabled=reducedMotion.matches;$('#replay-opening').disabled=paused;$('#replay-opening').title=paused?'Enable animation to replay the opening':''}
$('#motion-toggle').addEventListener('click',()=>{userPaused=!userPaused;try{localStorage.setItem('boey-cinema-motion',userPaused?'paused':'playing')}catch{}applyMotion()});reducedMotion.addEventListener('change',applyMotion);applyMotion();
function replayOpening(){if(userPaused||reducedMotion.matches)return;const stage=$('.theatre-house');stage.classList.remove('opening');requestAnimationFrame(()=>requestAnimationFrame(()=>stage.classList.add('opening')))}
$('#replay-opening').addEventListener('click',replayOpening);replayOpening();
if('IntersectionObserver' in window){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');observer.unobserve(entry.target)}})},{threshold:.1});document.querySelectorAll('.reveal').forEach(el=>{el.classList.add('revealing');observer.observe(el)})}
$('#year').textContent=new Date().getFullYear();

dialog.addEventListener("close",()=>{const opening=document.querySelector(".stage iframe");if(opening?.dataset.restoreSrc){opening.src=opening.dataset.restoreSrc;delete opening.dataset.restoreSrc;}});
