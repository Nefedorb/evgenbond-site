'use strict';
const $=s=>document.querySelector(s);
const all=s=>[...document.querySelectorAll(s)];
const byId=id=>document.getElementById(id);
const task=$('#task'),checks=all('.checks input'),none=checks.at(-1),source=$('#source');
// The explanation is outside the checkbox label, so it never enters a prompt.
let openHelp=null;
function explain(button){
 if(openHelp){
  openHelp.setAttribute('aria-expanded','false');
  byId(openHelp.getAttribute('aria-controls')).hidden=true;
 }
 openHelp=button;
 if(!button)return;
 button.setAttribute('aria-expanded','true');
 const tip=byId(button.getAttribute('aria-controls'));
 tip.hidden=false;
 tip.classList.toggle('below',button.getBoundingClientRect().top-tip.offsetHeight<$('.rail').offsetHeight+8);
}
all('.help').forEach(button=>{
 const choice=button.parentElement;
 button.addEventListener('pointerenter',e=>{
  if(e.pointerType==='mouse')explain(button);
 });
 choice.addEventListener('pointerleave',e=>{
  if(e.pointerType==='mouse' && openHelp===button)explain(null);
 });
 button.addEventListener('click',e=>explain(openHelp===button && e.pointerType!=='mouse'?null:button));
 button.addEventListener('blur',()=>{if(openHelp===button)explain(null)});
});
document.addEventListener('pointerdown',e=>{if(openHelp&&!openHelp.parentElement.contains(e.target))explain(null)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')explain(null)});
const names=Object.fromEntries(checks.map(el=>[el.value,el.parentElement.textContent]));
let chosenFeature=null,timer;
function notice(message){
 $('#toast').textContent=message;
 clearTimeout(timer);
 timer=setTimeout(()=>$('#toast').textContent='',2500);
}
function jump(id){
 const target=byId(id);
 if(!target)return;
 if(target.closest('.feature')?.hidden || target.closest('.group')?.hidden)clearFilters();
 for(let el=target;el;el=el.parentElement)if(el.matches('details'))el.open=true;
 target.scrollIntoView({block:'start'});
 if(target.matches('details'))target.querySelector('summary').focus({preventScroll:true});
}
function website(){
 const field=$('#domain');
 const value=field.value.trim();
 field.setCustomValidity('');
 if(!value)return '[адрес сайта]';
 try{
  const url=new URL(/^https?:\/\//i.test(value)?value:'https://'+value);
  if(!url.hostname.includes('.')||url.username||url.password||url.port||url.search||url.hash||/\s/.test(value))throw Error();
  return url.href;
 }catch{
  field.setCustomValidity('Впиши адрес в виде example.com или example.com/blog/. Убери метки после вопросительного знака и часть после решётки.');
  return '[адрес сайта]';
 }
}
function compose(){
 const selected=checks.filter(i=>i.checked && i!==none).map(i=>i.value);
 none.checked=!selected.length;
 const page=website();
 const region=$('#region').value.trim()||'Россия';
 const days=$('#days').value;
 const block=chosenFeature||byId('task-'+task.value);
 const needs=block.dataset.key||block.dataset.needs;
 const fileNeeded=needs==='files';
 const required=needs.split(' ').map(g=>g.split('/').filter(k=>names[k])).filter(g=>g.length);
 const missing=required.filter(g=>!g.some(k=>selected.includes(k)||(k==='gsc'&&selected.includes('api'))));
 const unavailable=missing.map(g=>g.map(k=>names[k]).join(' или ')).join(', ');
 const ready=selected.map(k=>names[k]).join(', ')||'только открытый сайт и предоставленные файлы';
 const requireBox=$('#required');
 const state=$('#state');
 const valid=$('#domain').validity.valid;
 state.textContent=!valid?'Проверь URL':missing.length?'Нужны данные':fileNeeded?'Нужны файлы':'Можно начать';
 requireBox.replaceChildren();
 if(!valid)requireBox.textContent=$('#domain').validationMessage;
 else if(missing.length){
  requireBox.append('Для полного ответа понадобятся ');
  missing.forEach((g,i)=>{
   if(i) requireBox.append(' и ');
   g.forEach((key,j)=>{
    if(j)requireBox.append(' или ');
    const a=document.createElement('a');
    a.href='#src-'+key;
    a.textContent=names[key];
    requireBox.append(a);
   });
  });
  requireBox.append('. Перейди по ссылке, чтобы узнать, как подготовить данные. Можно скопировать промт сейчас и попросить агента проверить то, что доступно.');
 }else if(fileNeeded) requireBox.textContent='Передай агенту промт и эти файлы. '+block.querySelectorAll('dd')[1].textContent.split(' · ')[0]+'.';
 else requireBox.textContent=page.startsWith('[')?'Введи адрес сайта здесь или замени «[адрес сайта]» после копирования промта.':'Скопируй запрос в агента с установленным навыком.';
 const title=block.querySelector('summary').textContent;
 const job=chosenFeature?block.querySelector('.payload').textContent.replace('[адрес сайта]',page):
  `Используй SEO-BOND для ${page}. Мой вопрос — «${title}» ${block.querySelector('.request').textContent}`;
 const data=`Регион — ${region}. Если нужна статистика за один период, возьми последние ${days} дней, за которые есть полные данные. Если задача требует сравнения, возьми последние ${days} дней, за которые есть полные данные, и предыдущие ${days} дней. Укажи даты обоих периодов и перечисли, какие страницы, регионы и устройства вошли в сравнение, если источник даёт эту детализацию. Доступно по моим сведениям — ${ready}.`;
 const guard=missing.length?`Сначала сообщи, как подготовить недостающие данные (${unavailable}). Выполни только доступную часть. Не подменяй отсутствующие данные оценками.`:'Проверь подключение или формат файлов до расчётов. Запроси недостающие материалы.';
 const result=chosenFeature?'':block.querySelector('.result').textContent;
 $('#answer').textContent=[job,data,guard+(result?' Ожидаю такой результат — '+result[0].toLowerCase()+result.slice(1)+'.':''),'Укажи источники, ограничения и следующий шаг. Не меняй сайт и настройки, не расходуй платные квоты.'].join('\n\n');
 $('.terminal .copy').disabled=!valid;
 $('#after').textContent=chosenFeature?'Когда агент ответит, посмотри, откуда взялся результат и за какую дату. Если данных не хватило, попроси назвать конкретный файл или проверку, которые помогут сделать вывод.':'Следующий шаг — '+block.querySelector('.next').textContent.replace(/^./,s=>s.toLowerCase());
 all('.quick button').forEach(b=>b.setAttribute('aria-pressed',String(!chosenFeature && b.dataset.task===task.value)));
}
function selectTask(value){
 chosenFeature=null;
 task.querySelector('[data-custom]')?.remove();
 task.value=value;
 compose();
}
task.addEventListener('change',()=>selectTask(task.value));
all('.inputs input,.inputs select').forEach(i=>i.addEventListener('input',compose));
checks.forEach(i=>i.addEventListener('change',()=>{
 if(i===none)checks.forEach(el=>el.checked=false);
 compose();
}));
function mode(id){
 for(const el of all('[data-mode]')){
  byId(el.dataset.mode).hidden=el.dataset.mode!==id;
  el.setAttribute('aria-pressed',String(el.dataset.mode===id));
 }
}
async function copyText(node){
 try{
  await navigator.clipboard.writeText(node.textContent);
  notice('Скопировано');
 }catch{
  const range=document.createRange(),selection=getSelection();
  range.selectNodeContents(node);
  selection.removeAllRanges();
  selection.addRange(range);
  notice('Текст выделен. Выбери «Копировать».');
 }
}
const groups=all('.group');
const rows=all('.feature').map(el=>({el,text:normalize(el.querySelector('summary').textContent+' '+el.querySelector('.detail p').textContent+' '+el.parentElement.querySelector('summary').textContent),keys:el.dataset.key.split(/[ /]/)}));
function normalize(s){return s.toLowerCase().replaceAll('ё','е').trim()}
function filter(){
 const q=normalize($('#search').value),key=source.value;
 let count=0;
 for(const {el,text,keys} of rows){
  const found=/^\d+$/.test(q)?el.id==='f-'+Number(q):q.split(/\s+/).every(t=>text.includes(t));
  el.hidden=!found||Boolean(key&&!keys.includes(key));
  if(!el.hidden) count++;
 }
 for(const g of groups){
  const matches=g.querySelectorAll('.feature:not([hidden])').length;
  g.hidden=!matches;
  g.querySelector('summary span').textContent=matches;
  g.open=Boolean(q||key)&&!!matches;
 }
 $('#count').textContent=count?count+' из '+rows.length:'Совпадений нет. Измени запрос или сбрось фильтры.';
}
function clearFilters(){
 $('#search').value='';source.value='';filter();
}
$('#search').addEventListener('input',filter);
source.addEventListener('change',filter);
$('#clear').onclick=clearFilters;
const pageSelect=$('#page');
const sheet=$('#sheet');
const pageImage=sheet.querySelector('img');
function showPage(n){
 const total=pageSelect.length;
 const p=(n+total)%total;
 pageSelect.selectedIndex=p;
 const title=pageSelect.options[p].text;
 $('#caption').textContent=String(p+1).padStart(2,'0')+' / '+title;
 pageImage.src=sheet.dataset.previewDir+'/page-'+(p+1)+'.webp';
 pageImage.alt='Учебный отчёт, страница '+(p+1)+'. '+title;
 sheet.hash=$('#openPdf').hash='page='+(p+1);
}
$('#prev').onclick=()=>showPage(pageSelect.selectedIndex-1);
$('#next').onclick=()=>showPage(pageSelect.selectedIndex+1);
pageSelect.onchange=()=>showPage(pageSelect.selectedIndex);
const steps=all('.steps input'),storageKey='seo-bond:steps:1';
function refresh(save){
 const ids=steps.filter(el=>el.checked).map(el=>el.value);
 $('#done').textContent=ids.length+' из '+steps.length;
 $('progress').value=ids.length;
 if(save)try{localStorage.setItem(storageKey,JSON.stringify(ids))}catch{$('#saved').textContent='Хранилище недоступно. Отметки сохраняются только до перезагрузки.'}
}
try{
 const saved=JSON.parse(localStorage.getItem(storageKey)||'[]');
 if(Array.isArray(saved))steps.forEach(el=>el.checked=saved.includes(el.value));
}catch{}
steps.forEach(el=>el.onchange=()=>refresh(true));
$('#reset').onclick=()=>{steps.forEach(el=>el.checked=false);refresh(true)};
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&byId(a.hash.slice(1))){
  e.preventDefault();
  if(location.hash!==a.hash)history.pushState(null,'',a.hash);
  jump(a.hash.slice(1));return;
 }
 const button=e.target.closest('button');
 if(!button)return;
 const d=button.dataset;
 if('copy'in d)copyText(button.parentElement.querySelector('.payload'));
 if(d.mode)mode(d.mode);
 if(d.page){showPage(+d.page);jump('sheet')}
 if(d.task){
  selectTask(d.task);
  if(!button.closest('.quick'))jump('assistant');
 }
 if(d.connect){
  checks.find(c=>c.value===d.connect).checked=true;
  compose();jump('assistant');
 }
 if(d.feature){
  selectTask('0');
  chosenFeature=byId('f-'+d.feature);
  const label=chosenFeature.querySelector('summary').textContent.replace(/^\d+/,'');
  const option=new Option(d.feature+' · '+label,'feature',true,true);
  option.dataset.custom='true';
  task.prepend(option);task.value='feature';
  compose();jump('assistant');
 }
});
$('#jump').onchange=e=>{
 const id=e.target.value;
 if(id){history.pushState(null,'','#'+id);jump(id);e.target.value=''}
};
mode('agent');refresh(false);compose();
function followHash(){if(location.hash)jump(location.hash.slice(1))}
window.addEventListener('hashchange',followHash);
document.fonts.ready.then(followHash);
const nav=all('.rail a');
const chapters=all('.chapter');
let current=null,scheduled=false;
function indicateSection(){
 scheduled=false;
 const active=chapters.findLast(el=>el.getBoundingClientRect().top<=Math.min(180,innerHeight*.28));
 if(current===active)return;
 current=active;
 $('#jump').options[0].textContent=active?active.querySelector('header .tag').textContent:'Выбери раздел';
 $('#jump').value='';
 for(const a of nav){
  if(active && a.hash==='#'+active.id)a.setAttribute('aria-current','location');
  else a.removeAttribute('aria-current');
 }
}
function schedule(){
 if(!scheduled){scheduled=true;requestAnimationFrame(indicateSection)}
}
window.addEventListener('scroll',schedule,{passive:true});
window.addEventListener('resize',schedule);
indicateSection();
