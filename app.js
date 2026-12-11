'use strict';
const $ = s => document.querySelector(s);
const escapeHTML = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dialog = $('#project-dialog');
let lastTrigger;
let activeFilter='all';
const originalURL = p => p.reel ? `https://www.instagram.com/reel/${p.reel}/` : `https://drive.google.com/file/d/${p.drive}/view`;
const embedURL = p => p.reel ? `https://www.instagram.com/reel/${p.reel}/embed/` : `https://drive.google.com/file/d/${p.drive}/preview`;
function tags(p){return p.tags.map(t=>`<span>${escapeHTML(t)}</span>`).join('')}
function cover(p){
 const art = `<div class="reel-art"><span>${escapeHTML(p.label)}</span><strong>${p.reel?escapeHTML(p.tags[2].split(' ')[0]):'✳'}</strong><i>${p.reel?'little stories, lasting feelings':escapeHTML(p.title)}</i></div>`;
 return art + (p.drive ? `<img src="https://drive.google.com/thumbnail?id=${p.drive}&sz=w1000" loading="lazy" alt="${escapeHTML(p.title)} preview" referrerpolicy="no-referrer">` : '');
}
function renderProjects(){
 const items=PROJECTS.filter(p=>activeFilter==='all'||p.category===activeFilter);
 $('#project-grid').innerHTML=items.map(p=>`<article class="project-card"><button type="button" class="project-cover" data-project="${p.id}" aria-label="Preview ${escapeHTML(p.title)}">${cover(p)}<span class="project-format">${p.format==='image'?'ARTWORK':p.format}</span><span class="play-mini" aria-hidden="true">${p.format==='image'?'＋':'▶'}</span></button><div class="project-info"><p>${escapeHTML(p.label)}</p><h3><button type="button" data-project="${p.id}">${escapeHTML(p.title)}</button></h3><small>${escapeHTML(p.role)}</small></div></article>`).join('');
 $('#project-count').textContent=`${items.length} selected pieces`;
 document.querySelectorAll('.project-cover img').forEach(image=>image.addEventListener('error',()=>image.classList.add('failed-thumb'),{once:true}));
}
function openProject(id,trigger){
 const p=PROJECTS.find(item=>item.id===id);if(!p)return;
 lastTrigger=trigger||document.activeElement;
 if($('#featured-screen iframe')) resetFeatured();
 $('#dialog-title').textContent=p.title;$('#dialog-category').textContent=p.label;$('#dialog-description').textContent=p.description;$('#dialog-tags').innerHTML=tags(p);$('#original-link').href=originalURL(p);
 $('#dialog-player').className='dialog-player'+(p.reel?' reel-player':p.format==='9:16'?' portrait':'');
 $('#dialog-player').replaceChildren();
 const frame=document.createElement('iframe');frame.title=`${p.title} ${p.format==='image'?'artwork':'video'} preview`;frame.src=embedURL(p);frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';$('#dialog-player').append(frame);
 dialog.showModal();$('#close-player').focus();
}
function stopPlayer(){ $('#dialog-player').replaceChildren();if(lastTrigger?.isConnected)lastTrigger.focus() }
$('#close-player').addEventListener('click',()=>dialog.close());dialog.addEventListener('close',stopPlayer);
dialog.addEventListener('click',event=>{if(event.target!==dialog)return;const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close()});
document.addEventListener('click',event=>{const b=event.target.closest('[data-project]');if(b)openProject(b.dataset.project,b)});
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{activeFilter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));renderProjects()}));
const featured=PROJECTS[0];$('#featured-description').textContent=featured.description;$('#featured-tags').innerHTML=tags(featured);
function resetFeatured(){
 $('#featured-screen').innerHTML=`<button class="feature-cover" type="button" aria-label="Play Toothbrush video">${cover(featured)}<span class="play-round" aria-hidden="true">▶</span></button>`;
 $('.feature-cover').addEventListener('click',playFeatured);
 $('#featured-screen img')?.addEventListener('error',event=>event.target.classList.add('failed-thumb'),{once:true});
 $('#feature-play').innerHTML='Play featured film <span aria-hidden="true">▶</span>';
}
function playFeatured(){const frame=document.createElement('iframe');frame.src=embedURL(featured);frame.title='Toothbrush featured video';frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';frame.allowFullscreen=true;$('#featured-screen').replaceChildren(frame);$('#feature-play').textContent='Restart preview';frame.focus()}
resetFeatured();$('#feature-play').addEventListener('click',playFeatured);
$('#year').textContent=new Date().getFullYear();renderProjects();
