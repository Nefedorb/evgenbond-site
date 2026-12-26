import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { ROOT, SITE_URL } from '../scripts/blog/config.mjs';
import { html } from '../scripts/seo-bond/render.mjs';
import { features,version,context } from '../scripts/seo-bond/catalog.mjs';
import { tasks,roles } from '../scripts/seo-bond/tasks.mjs';
import { sources,steps,repo } from '../scripts/seo-bond/guide.mjs';
const page=html();

test('SEO-BOND publishes every feature in HTML without offering private BB commands as public tools',()=>{
 assert.equal(page.match(/class="feature"/g).length,features.length);
 for(const {id,name} of features){
  const block=page.split(`id="f-${id}"`)[1]?.split('</details>')[0];
  assert.ok(block?.includes(name),'missing '+id);
  assert.ok(block.includes('data-copy')&&block.includes('<dt>Результат</dt>'));
  const privateTool=id===110||id>=133;
  assert.equal(context(id)[1]==='bb',privateTool);
  assert.equal(block.includes('data-feature'),!privateTool);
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
test('All eight preview images and the downloadable PDF exist, including the share image',async()=>{
 for(const file of ['cover.png',...Array.from({length:8},(_,i)=>'page-'+(i+1)+'.webp')]){
  assert.ok((await fs.stat(ROOT+'/assets/seo-bond/'+file)).size>5000);
 }
 const pdf=await fs.readFile(ROOT+'/assets/seo-bond/seo-bond-example.pdf');
 assert.equal(pdf.subarray(0,5).toString(),'%PDF-');
 assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,8);
});
