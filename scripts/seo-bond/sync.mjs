// Import only the published numbered catalogue, never a project folder.
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const path = new URL('./features.json', import.meta.url);
const github = 'https://github.com/Nefedorb/SEO-BOND';
const rev = execFileSync('git',['ls-remote',github+'.git','refs/heads/main'],{encoding:'utf8'}).split(/\s/)[0];
if (!/^[\da-f]{40}$/.test(rev)) throw Error('Нет ревизии SEO-BOND');
async function load(file) {
  const response=await fetch(`https://raw.githubusercontent.com/Nefedorb/SEO-BOND/${rev}/${file}`);
  if (!response.ok) throw Error(file+' '+response.status);
  return (await response.text()).replaceAll('\r\n','\n');
}
const readme=await load('README.md');
const version=readme.match(/Версия пакета ([\d.]+)/)[1];
const features=[];
let group;
for (const line of readme.split('\n')) {
  if(line.startsWith('### ')) group=line.slice(4);
  const match=line.match(/^(\d+)\. \*\*(.+?)\*\* (.+)$/);
  if(match) {
    const [,id,name,detail]=match;
    if (+id!==features.length+1 || !group) throw Error(line);
    features.push({id:+id,group,name:name.replace(/\.$/,''),detail});
  }
}
if(!features.length) throw Error('Пустой каталог');
const docs=['README.md','SKILL.md','references/google.md','references/metrica.md','references/growth.md','references/catalog.md','references/conversions.md','references/performance.md','references/yandex.md','references/technical.md','references/recheck.md','references/trust.md','references/full-report.md','references/report-editing.md'];
const hash=createHash('sha256');
for(const text of await Promise.all(docs.map(file=>file==='README.md'?readme:load(file)))) hash.update(text);
const next={version,rev,review:hash.digest('hex'),features};
const old=JSON.parse(await fs.readFile(path,'utf8').catch(()=> '{}'));
const changed=features.filter(f=>JSON.stringify(f)!==JSON.stringify(old.features?.[f.id-1]));
console.log(version,features.length,'функций. Новые или изменённые номера',changed.map(f=>f.id).join(', '),'Убрано в конце',Math.max(0,(old.features?.length||0)-features.length));
if(process.argv.includes('--write')) await fs.writeFile(path, JSON.stringify(next,null,2)+'\n');
else if(old.review!==next.review || old.version!==version || changed.length || old.features?.length!==features.length) {
  throw Error('Сверь изменения README и инструкций. npm run sync:seo-bond, затем проверь сценарии и обнови отметку ревизии.');
}
