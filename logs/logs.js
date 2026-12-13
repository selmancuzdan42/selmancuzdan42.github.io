'use strict';
const $ = id => document.getElementById(id);
const icon = id => '<svg aria-hidden="true"><use href="#'+id+'"/></svg>';
const esc = str => String(str).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const baseCats = [...new Set(['CTF','Projeler','Siber güvenlik','Kişisel', ...examples.map(p=>p.category)])];
const cats=baseCats;
const covers = ['Kupa','Bilgisayar sınıfı','Bayrak','Robot','İstanbul','Masaüstü'];
function get(key) {
  try {return JSON.parse(localStorage.getItem('s3lm4n.logs.'+key))||[]} catch {return []}
}
function save(key,value) {
  try {localStorage.setItem('s3lm4n.logs.'+key,JSON.stringify(value)); return true} catch {return false}
}
let drafts=[], saved=get('saved'), category='Tümü', current=null, editing=null, selected=0;
function filters() {
  const visible=cats.filter(name=>baseCats.includes(name)||drafts.some(p=>p.category===name));
  if(!visible.includes(category))category='Tümü';
  $('categories').replaceChildren(...['Tümü',...visible].map(name=>{
    const button=document.createElement('button');button.textContent=name;return button;
  }));
}
let lastY=0, toastTimer=0;
const all = () => [...drafts,...examples].sort((a,b)=>b.date.localeCompare(a.date));
const isDraft = p => p.id.startsWith('taslak-');
const slug = s=>s.toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
function toast(msg) {
  const t=document.querySelector('.toast'); t.innerText=msg;t.hidden=false;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,2300);
}
function meta(p,reading=false) {
  const date = new Date(p.date+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'});
  const mins=Math.max(1,Math.ceil(p.body.trim().split(/\s+/).length/195));
  return '<div class="meta"><span class="tag cat'+(cats.indexOf(p.category)%6)+'">'+esc(p.category)+'</span><time>'+date+'</time><span class="time">'+icon('clock')+mins+' dk</span>'+'</div>';
}
function cover(n){return typeof n==='string'?'<img class="cover uploaded" src="/logs/'+esc(n)+'" alt="">':n==null?'':'<div class="cover c'+Number(n)+'" aria-hidden="true"></div>'}
function saveButton(p){
  const active=saved.includes(p.id);
  return '<button class="save" aria-pressed="'+active+'" data-save="'+esc(p.id)+'" title="'+(active?'Yer imini kaldır':'Kaydet')+'" aria-label="'+esc(p.title)+' için yer imi">'+icon('bookmark')+'</button>';
}
function card(p,i){
  const excerpt=p.body.replace(/!\[.*?\]\(.*?\)/g,'').trim().split(/\n\s*\n/)[0].replace(/\[(.*?)\]\([^)]*\)/g,'$1').replace(/[*#\x60]/g,'');
  return '<article class="card" style="--wait:'+Math.min(i*45,200)+'ms"><a href="/logs/'+esc(p.slug)+'/">'+cover(p.cover)+(isDraft(p)?'<span class="draft">Taslak</span>':'')+'<div class="cardBody">'+meta(p)+'<h2>'+esc(p.title)+'</h2><p>'+esc(excerpt)+'</p></div></a>'+saveButton(p)+'</article>';
}
const isSaved=()=>location.hash==='#kaydedilenler';
function list(){
  filters();
  const needle=slug($('query').value);
  const matches=all().filter(p=>(!isSaved()||saved.includes(p.id))&&(category==='Tümü'||category===p.category)&&slug([p.title,p.category,p.body].join(' ')).includes(needle));
  for(const b of $('categories').children)b.setAttribute('aria-pressed',b.textContent===category);
  $('grid').innerHTML=matches.map(card).join('');
  $('empty').hidden=!!matches.length;
  const blank=isSaved()&&!all().some(x=>saved.includes(x.id));$('reset').hidden=!all().length;
  $('empty').querySelector('h2').textContent=!all().length?'Henüz yazı yok':blank?'Henüz yer imi yok':'Yazı bulunamadı';
  $('empty').querySelector('p').textContent=!all().length?'İlk yazı burada görünecek.':blank?'Bir yazıyı saklamak için kapağındaki yer imi simgesini kullan.':'Farklı bir kelime veya kategori dene.';
  $('notice').hidden=!isSaved();
  $('notice').innerHTML='<strong>Kaydedilenler ('+matches.length+')</strong><button id="allPosts">Tüm yazılar</button>';
}
function resetFilters(){category='Tümü';$('query').value=''}
function reset(){resetFilters();if(location.hash==='#logs')list();else location.hash='logs'}
$('categories').onclick=e=>{if(e.target.tagName==='BUTTON'){category=e.target.textContent; list()}};
$('query').oninput=list;$('reset').onclick=reset;$('notice').onclick=e=>{if(e.target.id==='allPosts')reset()};
let returnTo='#logs';
function updateProgress(){
  const h=document.documentElement.scrollHeight-innerHeight;
  $('progress').style.width=(current&&h>0?Math.min(100,scrollY/h*100):0)+'%';
}
function route(){
  const old=current;
  const id=location.pathname.split('/')[2];
  current=all().find(p=>p.slug===id);
  if(current&&!old) lastY=window.scrollY;
  document.title=current?current.title+' · ~/logs':'~/logs · s3lm4n';
  $('library').hidden=!!current;$('reading').hidden=!current;
  $('navLogs').removeAttribute('aria-current');$('navSaved').removeAttribute('aria-current');
  $(isSaved()?'navSaved':'navLogs').setAttribute('aria-current','page');
  if(current){
    const p=current, next=all().find(row=>row.id!==p.id && row.category===p.category)||all().find(row=>row.id!==p.id);
    $('reading').innerHTML='<div class="readingTools"><a href="/logs/'+returnTo+'">~/logs</a>'+saveButton(p)+'</div><article>'+meta(p,true)+'<h1>'+esc(p.title)+'</h1>'+cover(p.cover)+'<div class="prose">'+p.html+'</div>'+'</article><div class="next"><a href="/logs/'+returnTo+'">Listeye dön</a>'+(next?'<a href="/logs/'+esc(next.slug)+'/">'+esc(next.title)+'</a>':'')+'</div>';
    scrollTo(0,0);
  }else{
    if(!old) resetFilters();
    returnTo=isSaved()?'#kaydedilenler':'#logs';
    list();scrollTo(0,old?lastY:0);
  }
  updateProgress();
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('hashchange',route);
window.addEventListener('scroll',updateProgress,{passive:true});
window.addEventListener('resize',updateProgress);
function menu(open){$('menu').classList.toggle('open',open);$('mobile').setAttribute('aria-expanded',open)}
$('mobile').onclick=()=>menu(!$('menu').classList.contains('open'));
document.addEventListener('keydown',e=>{
 
 if(e.key==='Escape')menu(false);
 if(e.key==='/'&&!current&&e.target!==$('query')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();$('query').focus()}
});
document.addEventListener('click',e=>{
 if(!$('mobile').contains(e.target))menu(false);
 const a=e.target.closest('a');
 if(a&&a.closest('header')&&a.getAttribute('href')?.startsWith('#')){
   resetFilters();if(location.hash===a.hash){list();scrollTo(0,0)}
 }
 const b=e.target.closest('[data-save]');
 if(b){
  const id=b.dataset.save, active=!saved.includes(id);
  saved=active?[...saved,id]:saved.filter(x=>x!==id);
  const ok=save('saved',saved);
  b.setAttribute('aria-pressed',active);b.title=active?'Yer imini kaldır':'Kaydet';
  if(isSaved()&&!active)list();
  toast(ok?(active?'Yer imlerine eklendi':'Yer imi kaldırıldı'):'Yalnızca bu oturum için değiştirildi.');
 }

});
route();
