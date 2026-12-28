import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { ROOT, SITE_URL } from '../scripts/blog/config.mjs';
import { html } from '../scripts/seo-bond/render.mjs';
import { features,version,context } from '../scripts/seo-bond/catalog.mjs';
import { tasks,roles } from '../scripts/seo-bond/tasks.mjs';
import { hints,sources,steps,repo } from '../scripts/seo-bond/guide.mjs';
const page=html();

test('SEO-BOND publishes every feature in HTML without offering private BB commands as public tools',()=>{
 assert.equal(page.match(/class="feature"/g).length,features.length);
 for(const {id,name} of features){
  const block=page.split(`id="f-${id}"`)[1]?.split('</details>')[0];
  assert.ok(block?.includes(name),'missing '+id);
  assert.ok(block.includes('data-copy')&&block.includes('<dt>Результат</dt>'));
  const privateTool=id===110||(id>=133&&id<=140);
  assert.equal(context(id)[1]==='bb',privateTool);
  assert.equal(block.includes('data-feature'),!privateTool);
 }
});
test('Full audits can start with a URL and describe missing inputs in the finished report',()=>{
 const [,required,request,,follow]=tasks[6];
 assert.equal(required,'');
 for(const phrase of ['Метрики','Search Console','ЭПОС','E-E-A-T','coverage.json','full-report','карту целевых страниц','подтверждённые обращения','каждую строку','нужное доказательство','причину неприменимости','trust-review.json','seo-bond/full-report/2','вычитай обложку','статусы и ссылки с доказательствами']){
  assert.ok(request.toLowerCase().includes(phrase.toLowerCase()),phrase);
 }
 assert.match(follow,/PDF.*Markdown/);
 assert.match(follow,/переносы чисел/);
 const report=page.split('id="report"')[1].split('</section>')[0];
 assert.match(report,/id="full-report"/);
 for(const id of [141,142,143,144,145,146]) assert.ok(report.includes(`href="#f-${id}"`));
 assert.match(report,/checks\.trust\.review/);
 assert.match(report,/В PDF видна сводка доверия/);
 assert.match(report,/references\/report-editing\.md/);
 for(const option of ['--output checked','--report checked/REPORT.md']){
  assert.ok(report.includes('full-report --input coverage.json '+option));
 }
});
test('Every prompt is addressable, has a useful next step and refers to documented sources',()=>{
 assert.equal(new Set(tasks.map(([title])=>title)).size,roles.length*7);
 for (const [i,[,required,request,result,follow]] of tasks.entries()){
  assert.ok(request.length>60&&result&&follow&&page.includes('id="task-'+i+'"'));
  for(const key of required.split(/[ /]/).filter(Boolean)){
    assert.ok(Object.hasOwn(sources,key)&&page.includes(`id="src-${key}"`));
  }
 }
 assert.equal(steps.length,12);
 const ids=Array.from(page.matchAll(/\sid="([^"]+)"/g),m=>m[1]);
 assert.equal(new Set(ids).size,ids.length);
 for(const [,anchor] of page.matchAll(/href="#([^"]+)"/g))assert.ok(ids.includes(anchor),anchor);
});
test('Canonical, structured data and public links describe the same version and site',async()=>{
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
 const url=SITE_URL+'/seo-bond/';
 assert.ok(page.includes('rel="canonical" href="'+url+'"'));
 assert.equal(graph.filter(n=>n['@type']==='SoftwareSourceCode').length,1);
 assert.equal(graph[0].mainEntity['@id'],graph[1]['@id']);
 assert.equal(graph[1].codeRepository,repo);
 assert.equal(graph[1].version,version);
 assert.equal(graph.at(-1).itemListElement.at(-1).item,url);
 for(const source of ['index.html','seo-prodvizhenie/index.html']){
  assert.ok((await fs.readFile(ROOT+'/'+source,'utf8')).includes('href="/seo-bond/"'));
 }
});
test('The full audit download, preview assets and shortcuts match the PDF pagination',async()=>{
 const [,pdfUrl,previewDir]=page.match(/id="sheet" href="([^"]+)#page=1" data-preview-dir="([^"]+)"/);
 const [,pageOptions]=page.match(/<select id="page">(.+?)<\/select>/);
 const count=pageOptions.match(/<option /g).length;
 assert.ok(page.includes(`href="${pdfUrl}" download>Скачать PDF · ${count} страниц`));
 for(const [,index] of page.matchAll(/data-page="(\d+)"/g)){
  assert.ok(Number(index)>0&&Number(index)<count);
 }
 for(let i=1;i<=count;i++){
  assert.ok((await fs.stat(ROOT+previewDir+'/page-'+i+'.webp')).size>5000);
 }
 assert.ok((await fs.stat(ROOT+'/assets/seo-bond/cover.png')).size>5000);
 const pdf=await fs.readFile(ROOT+pdfUrl);
 assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
 assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,count);
});

test('Guide header matches the service page and navigation only links to guide sections',async()=>{
 const service=await fs.readFile(ROOT+'/seo-prodvizhenie/index.html','utf8');
 const header=s=>s.match(/<header class="development-nav">[\s\S]*?<\/header>/)[0];
 assert.equal(header(page),header(service));
 assert.ok(page.includes('href="/assets/site/service.css"'));
 const rail=page.match(/<nav class="rail"[\s\S]*?<\/nav>/)[0];
 assert.ok(!rail.includes('#top'));
 const ids=[...rail.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(ids,[...rail.matchAll(/option value="([^"]+)"/g)].map(m=>m[1]));
});

test('Explain each data source separately from the value copied to the prompt',()=>{
 assert.deepEqual(Object.keys(hints).sort(),Object.keys(sources).sort());
 for(const key of Object.keys(sources)){
  assert.ok(page.includes(`aria-controls="hint-${key}"`));
  assert.ok(page.includes(`id="hint-${key}" hidden>${hints[key]}</div>`));
 }
 assert.match(sources.crux[0],/реальных посетителей/);
 assert.match(sources.lh[0],/Тест скорости/);
 assert.equal(page.match(/data-copy>/g).length,page.match(/src="\/assets\/seo-bond\/copy.svg"/g).length);
});

test('The page title, social preview and schema describe the same SEO audit skill',()=>{
 const title=page.match(/<title>(.+?)<\/title>/)[1];
 assert.ok(title.includes(tasks.length+' промта'));
 assert.ok(page.includes(`property="og:title" content="${title}"`));
 assert.match(page.replaceAll('<br>',''),/<h1>Скилл для SEO-аудита сайта/);
 const graph=JSON.parse(page.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])['@graph'];
 assert.equal(graph[0].name,title);
 assert.ok(page.includes(`name="description" content="${graph[0].description}"`));
});
