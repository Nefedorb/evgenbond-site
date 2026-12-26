import fs from 'node:fs/promises';
import path from 'node:path';
import { SITE_URL, DIST } from '../blog/config.mjs';
import { catalog,copy,esc,features,num,options,version } from './catalog.mjs';
import { sources,repo,steps,glossary,faq } from './guide.mjs';
import { tasks,roles } from './tasks.mjs';
import { globe } from './art.mjs';

const sections=[
 ['assistant','Помощник','Что проверить?'],
 ['install','Установка','Первый запуск'],
 ['catalog','Функции','Все возможности'],
 ['sources','Подключения','Какие данные нужны'],
 ['prompts','Промты','Библиотека промтов'],
 ['report','Отчёт','Как читать отчёт'],
 ['route','Чек-лист','Аудит за 12 шагов'],
 ['faq','Справка','Если что-то пошло не так']
];
const pageNames=['Главное для владельца','Охват и качество данных','Технические задачи','Потерянные клики','Визиты и обращения','Скорость и доверие','Проверка релиза','План на 30 дней'];
const intro='SEO-BOND — навык для AI-агента. Проверь сайт, разберись в отчётах Яндекса и Google и составь план исправлений. Инструкция, каталог функций и готовые промты.';
const url=SITE_URL+'/seo-bond/';
const schema={
 '@context':'https://schema.org','@graph':[
 {'@type':'WebPage','@id':url+'#page',url,name:'SEO-BOND — руководство по SEO-аудиту с AI-агентом',description:intro,inLanguage:'ru',mainEntity:{'@id':url+'#tool'},breadcrumb:{'@id':url+'#breadcrumbs'},author:{'@id':url+'#author'},image:SITE_URL+'/assets/seo-bond/cover.png'},
 {'@type':'SoftwareSourceCode','@id':url+'#tool',name:'SEO-BOND',version,codeRepository:repo,programmingLanguage:'Python',runtimePlatform:'Python 3.10+',author:{'@id':url+'#author'}},
 {'@type':'Person','@id':url+'#author',name:'Евгений Бондарчук',url:SITE_URL+'/'},
 {'@type':'BreadcrumbList','@id':url+'#breadcrumbs',itemListElement:['Главная','SEO-BOND'].map((name,i)=>({'@type':'ListItem',position:i+1,name,item:i?url:SITE_URL+'/'}))}
 ]};
function start(i){
 const [id,label,heading]=sections[i];
 return `<section class="chapter" id="${id}" aria-labelledby="h-${id}"><header><span class="tag">${num(i+1)} / ${label}</span><h2 id="h-${id}">${heading}</h2></header>`;
}
const code=(text,label='Скопировать')=>`<div class="snippet"><pre class="payload">${esc(text)}</pre>${copy(label)}</div>`;
const list=pairs=>pairs.map(([title,text])=>`<details><summary>${title}</summary><p class="detail">${text}</p></details>`).join('');
const install=`Установи SEO-BOND из ${repo} в .agents/skills/seo-yandex текущего проекта для Codex. Сначала проверь существующую установку и локальные изменения, ничего не перезаписывай. Прочитай SKILL.md, проверь Python 3.10+, создай отдельное виртуальное окружение и установи requirements.txt. Выполни scripts/verify_package.py и scripts/seo.py doctor из папки навыка. Сообщи версию, ошибки и доступные режимы. Без подключения аккаунтов, платных запросов и правок сайта.`;
const first=`Используй SEO-BOND для [адрес сайта]. Спроси, какой результат важен бизнесу. Создай отдельный project.json за пределами навыка. Без авторизации проверь до 25 публичных страниц, robots.txt и Sitemap. Сохрани снимок, REPORT.md и actions.csv в новой папке проекта. Покажи три главных замечания, URL, доказательства и критерии приёмки. Не делай выводов о позициях и заявках без данных. Сайт не меняй.`;
const google=String.raw`$base = "$env:LOCALAPPDATA\SEO-BOND"
python -m venv "$base\gsc-runtime"
$py = "$base\gsc-runtime\Scripts\python.exe"
& $py -m pip install -r requirements-google.txt
& $py scripts/seo.py gsc-status
& $py scripts/seo.py gsc-login --project ../../../project.json
& $py scripts/seo.py gsc-sites --project ../../../project.json`;
const extra={
 api:'<p>В PowerShell из папки навыка, когда файл клиента уже на месте</p>'+code(google)+'<a href="https://console.cloud.google.com/">Открыть Google Cloud ↗</a>',
 met:'<p>Фрагмент project.json. Замени номер счётчика. Переменную со значением задай локально.</p>'+code(JSON.stringify({metrica_counter_id:'12345678',access:{metrica_token_source:{kind:'env',variable:'YANDEX_METRIKA_TOKEN'}}},null,2)),
 crm:code('date,url,region,source,leads\n2026-10-12,https://example.com/kitchens/,all,google_organic,2'),
 logs:code('timestamp,engine,method,url,status,hits\n2026-10-12T10:00:00Z,google,unverified,https://example.com/,200,3')
};
function connections(){
 return Object.entries(sources).map(([key,[name,why,a,b,c,doc,link]],i)=>`<details id="src-${key}"><summary><small>${num(i+1)}</small>${name}<span>${why}</span></summary>
 <div class="detail"><ol><li>${a}</li><li>${b}</li><li>${c}</li></ol>${extra[key]||''}
 <div class="actions"><a href="${repo}/blob/main/${doc}">Инструкция SEO-BOND ↗</a>${link?`<a href="${link}">Источник ↗</a>`:''}<button data-connect="${key}">Отметить в помощнике ↑</button></div></div></details>`).join('');
}
function library(){
 return roles.map((role,i)=>`<details class="role" id="role-${i}"><summary><small>${num(i+1)}</small>${role}<span>07</span></summary>
 ${tasks.slice(i*7,i*7+7).map(([title,needs,request,result,follow],j)=>`<details class="scenario" id="task-${i*7+j}" data-needs="${needs}">
 <summary>${title}</summary><div class="detail"><p class="result">${result}</p><p class="next">${follow}</p><div class="snippet"><p class="payload">Используй SEO-BOND для [адрес сайта]. <span class="request">${request}</span> До анализа проверь источники${needs?' ('+needs.split(' ').map(g=>g.split('/').map(k=>sources[k][0]).join(' или ')).join(', ')+')':''}. Если чего-то не хватает, перечисли пробелы. Ожидаю результат — ${result[0].toLowerCase()+result.slice(1)}. Укажи факты и ограничения. Без публикации и расходов.</p>${copy()}</div>
 <button class="sub" data-task="${i*7+j}">Настроить под свой сайт ↑</button></div></details>`).join('')}</details>`).join('');
}
export function html(){
 return `<!doctype html>
<html lang="ru"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SEO-BOND — SEO-аудит сайта с AI-агентом, инструкция и промты</title>
<meta name="description" content="${intro}"><link rel="canonical" href="${url}">
<meta property="og:url" content="${url}"><meta property="og:type" content="website">
<meta property="og:title" content="SEO-BOND — навык для SEO-аудита"><meta property="og:description" content="${intro}">
<meta property="og:image" content="${SITE_URL}/assets/seo-bond/cover.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg"><link rel="preload" href="/assets/site/fonts/inter-tight-cyrillic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site/base.css"><link rel="stylesheet" href="/assets/seo-bond/guide.css">
<script type="application/ld+json">${JSON.stringify(schema)}</script>
<script defer src="/assets/seo-bond/guide.js"></script></head>
<body><a class="skip" href="#assistant">К помощнику</a>
<div class="master-grid" id="top">
<header class="mast"><nav aria-label="Хлебные крошки"><a href="/" aria-label="Главная · evgenbond.ru"><i aria-hidden="true">✳</i>evgenbond.ru</a><span>/</span><strong>SEO-BOND</strong></nav>
<div><a href="/blog/">Блог</a><a href="${repo}" class="git"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 .7a11.6 11.6 0 0 0-3.66 22.6c.58.1.79-.25.79-.56v-2.16c-3.23.7-3.91-1.37-3.91-1.37-.52-1.34-1.29-1.69-1.29-1.69-1.05-.72.08-.71.08-.71 1.16.08 1.78 1.2 1.78 1.2 1.04 1.77 2.71 1.26 3.37.96.1-.75.41-1.26.74-1.55-2.58-.29-5.29-1.29-5.29-5.74 0-1.27.45-2.3 1.19-3.12-.12-.29-.52-1.48.11-3.08 0 0 .98-.31 3.19 1.19a11 11 0 0 1 5.81 0c2.21-1.5 3.19-1.19 3.19-1.19.64 1.6.24 2.79.12 3.08.74.82 1.18 1.85 1.18 3.12 0 4.46-2.72 5.44-5.3 5.73.42.36.79 1.07.79 2.15v3.18c0 .31.21.67.8.56A11.6 11.6 0 0 0 12 .7Z"/></svg>GitHub ↗</a></div></header>
<main><div class="hero"><div class="lead">
<div class="tag"><b></b> Навык для AI-агента <em>v${version}</em></div>
<h1>SEO-BOND<span>.</span></h1>
<p>Разберись, почему сайт теряет трафик, что мешает индексации и какие страницы приводят клиентов из Яндекса и Google.</p>
<div class="buttons"><a class="btn red" href="#assistant">Подобрать анализ <span>↓</span></a><a class="btn" href="#install">Установить <span>↘</span></a></div>
</div><div class="art">${globe()}<div class="legend"><a href="#catalog">${features.length} функций</a><a href="#prompts">${tasks.length} промта</a></div></div></div>
<nav class="rail" aria-label="Разделы руководства"><label class="compact" for="jump">Разделы <select id="jump"><option value="">Выбери раздел</option>${sections.map(([id,text],i)=>`<option value="${id}">${num(i+1)} / ${text}</option>`).join('')}</select></label>${sections.map(([id,text],i)=>`<a href="#${id}"><small>${num(i+1)}</small>${text}</a>`).join('')}<a href="#top" aria-label="К началу">↑</a></nav>
<noscript><p>Для сборки и копирования промтов включи JavaScript. Каталог, библиотека и инструкции доступны и без него.</p></noscript>
${start(0)}
<p class="intro">Я собрал SEO-BOND, чтобы поручать агенту проверки сайта и получать список конкретных правок. Выбери задачу и отметь, что уже подключено. Помощник соберёт запрос и покажет, каких данных не хватает.</p>
<div class="desk">
<div class="controls">
<label>Задача<select id="task">${roles.map((r,i)=>`<optgroup label="${r}">${tasks.slice(i*7,i*7+7).map(([t],j)=>`<option value="${i*7+j}">${t}</option>`).join('')}</optgroup>`).join('')}</select></label>
<div class="quick">${[1,2,7,6].map((id,i)=>`<button data-task="${id}">${['Упал трафик','Заявки','Индекс Google','Полный аудит'][i]}</button>`).join('')}</div>
<div class="inputs"><label>Сайт<input id="domain" placeholder="example.com" inputmode="url" autocomplete="off" maxlength="180"></label>
<label>Регион<input id="region" placeholder="Россия" maxlength="60" autocomplete="off"></label>
<label>Период<select id="days">${[7,14,28,30].map(n=>`<option ${n===28?'selected':''} value="${n}">${n} дн.</option>`).join('')}</select></label></div>
<fieldset><legend>Что у тебя есть?</legend><div class="checks">${Object.entries(sources).map(([key,[name]])=>`<label><input type="checkbox" value="${key}">${name}</label>`).join('')}<label><input type="checkbox" value="none" checked>Пока ничего</label></div></fieldset>
<p class="muted">Выбери доступные аккаунты и файлы. Здесь не нужны пароли или токены. Поля обрабатываются в браузере.</p><a class="to-prompt" href="#prompt">К готовому промту ↓</a>
</div>
<div class="terminal" id="prompt"><div class="bar"><span class="tag">Готовый промт</span><span id="state" role="status"></span></div>
<div id="required"></div><p class="payload" id="answer"></p>${copy()}
<div id="after"></div></div></div>
<p class="note">Скопируй промт в Codex или другого агента, который умеет работать с файлами и запускать Python. Сама страница не сканирует сайт. Если запускаешь впервые, начни с <a href="#install">установки</a>.</p></section>
${start(1)}
<div class="columns"><div><h3>01. Установи навык</h3><p>SEO-BOND — название проекта. Внутри Codex он называется <code>seo-yandex</code>. Открой папку своего проекта и выбери удобный способ.</p>
<div class="tabs"><button data-mode="agent" aria-pressed="true">Через агента</button><button data-mode="manual" aria-pressed="false">Вручную</button></div>
<div id="agent">${code(install,'Скопировать промт')}</div>
<div id="manual"><p>Нужны Git и Python 3.10 или новее. Из корня проекта в активном виртуальном окружении выполни команды по очереди.</p>${code(`git clone ${repo}.git .agents/skills/seo-yandex
cd .agents/skills/seo-yandex
python -m pip install -r requirements.txt
python scripts/verify_package.py
python scripts/seo.py doctor`)}</div>
<p class="note">В результате verify_package ищи valid со значением true. Команда doctor покажет версию и доступные режимы. Если папка уже существует, смотри <a href="#faq">обновление</a>.</p></div>
<div><h3>02. Получи первый отчёт</h3><p>Перезапусти сессию агента после установки. Замени адрес в квадратных скобках. Начни с одного сайта без подключения аналитики.</p>
${code(first,'Скопировать промт')}
<details><summary>Как запустить аудит вручную</summary><div class="detail"><p>Сохрани в корне проекта файл project.json с данными своего сайта. Замени пример домена, региона и часового пояса.</p>
${code(JSON.stringify({project:'demo',website:'https://example.com/',region:'Россия',timezone:'Europe/Moscow'},null,2))}
<p>Из каталога навыка выполни</p>${code('python scripts/seo.py audit --project ../../../project.json --output ../../../out/first --max-pages 25')}<p>Для следующего замера выбери новую папку.</p></div></details>
<p class="note"><strong>03. Открой REPORT.md.</strong> Сверь охват, посмотри первую задачу в actions.csv и сохрани snapshot.json для сравнения после правки.</p></div></div></section>
${start(2)}<p class="intro">${features.length} пунктов из README. Найди задачу, посмотри, что понадобится, и скопируй запрос. Ссылку на любой пункт можно передать коллеге.</p>${catalog()}</section>
${start(3)}<p class="intro">Подключай источник под задачу. Для битой ссылки достаточно ответа сервера. Для потерянной заявки придётся заглянуть и в аналитику, и в журнал менеджера.</p>
${connections()}<p class="note">Локальная обработка сохранённых файлов не расходует квоты API. Доступность и стоимость внешнего сервиса зависят от твоего аккаунта. Инструкции открываются на GitHub и сайтах соответствующих сервисов.</p></section>
${start(4)}<p class="intro">42 готовых запроса. Выбери свою роль, скопируй текст или передай задачу в помощник, чтобы добавить адрес сайта и источники.</p>
${library()}</section>
${start(5)}<div class="columns report"><div>
<h3>Куда делись 100 кликов?</h3>
<p>У вымышленной мебельной мастерской было 400 кликов из Google за четыре недели. В следующие четыре осталось 300. Открываем отчёт и идём от общей цифры к конкретному URL.</p>
<div class="bars"><span>До <strong>400</strong></span><i></i><span>После <strong>300</strong></span><i></i></div>
<p>90 из 100 потерянных кликов пришлись на страницу кухонь. В HTML нашёлся <code>noindex</code>. Когда он там появился? Пока не знаем. Вот тут обычно и хочется придумать уверенное объяснение. Лучше открыть историю релизов.</p>
<div class="jumps"><button data-page="3">04 / Разбор потерь ↗</button><button data-page="5">06 / Скорость и доверие ↗</button><button data-page="6">07 / Приёмка ↗</button></div>
<a class="btn red" href="/assets/seo-bond/seo-bond-example.pdf" download>Скачать PDF · 8 страниц ↓</a>
<p class="muted">Учебные данные. PDF оформлен в отдельном шаблоне лаборатории. В зависимости от запуска публичный навык сохраняет Markdown, JSON и CSV.</p>
</div>
<figure><div class="flip"><button id="prev" aria-label="Предыдущая страница">←</button><span id="caption" aria-live="polite">01 / Главное для владельца</span><button id="next" aria-label="Следующая страница">→</button></div>
<a id="sheet" href="/assets/seo-bond/seo-bond-example.pdf#page=1" target="_blank" rel="noopener"><img src="/assets/seo-bond/page-1.webp" width="827" height="1170" loading="lazy" alt="Учебный отчёт, страница 1. Главное для владельца"></a>
<figcaption><label>Открыть страницу<select id="page">${options(pageNames)}</select></label><a id="openPdf" href="/assets/seo-bond/seo-bond-example.pdf" target="_blank" rel="noopener">Открыть PDF ↗</a></figcaption></figure></div></section>
${start(6)}<div class="progress"><p id="done" role="status">0 из 12</p><progress value="0" max="12"></progress><button id="reset">Начать заново</button></div>
<div class="steps">${steps.map(([t,h,link],i)=>`<div><label><input type="checkbox" value="${i}"><strong>${num(i+1)}. ${t}</strong></label><p>${h}</p><a href="#${link}">К инструкции ↗</a></div>`).join('')}</div>
<p class="note" id="saved">Отметки сохраняются только в этом браузере для одного текущего аудита. Домен и доступы не запоминаются.</p></section>
${start(7)}<div class="columns"><div><h3>Вопросы и ошибки</h3>${list(faq)}</div><div><h3>Короткий словарь</h3>${list(glossary)}</div></div>
<details class="history"><summary>История версий</summary><div class="detail">${[
 '0.11.0 · Каталоги, логи и выборочная проверка URL',
 '0.10.0 · Журнал внедрения и повторные измерения',
 '0.9.0 · Обращения из поиска и сверка с целями',
 '0.8.0 · Диагностика потери кликов',
 '0.7.0 · Индекс Google, брендовые и ИИ-срезы',
 '0.6.0 · Подключение Google на Windows',
 '0.5.0 · Параметры URL и локальный импорт Google',
 '0.4.0 · Вебмастер и точки роста',
 '0.3.0 · Обработка ошибок Метрики',
 '0.2.0 · Доверие и интервью с экспертом',
 '0.1.0 · Технический аудит и первые импорты'
].map(v=>`<p>${v}</p>`).join('')}<a href="${repo}/blob/main/CHANGELOG.md">Полная история на GitHub ↗</a></div></details></section>
</main>
<footer><span class="tag">Автор SEO-BOND / <a href="/">Евгений Бондарчук</a></span><h2>Разберём твой сайт?</h2>
<p>Я разрабатываю сайты и занимаюсь SEO. Собрал этот навык для своих проверок. Если нужен разбор вместе со мной, пришли адрес сайта и расскажи, что произошло.</p>
<div class="buttons"><a class="btn red" href="https://t.me/nefedor">Обсудить аудит ↗</a><a href="/seo-prodvizhenie/">Как я работаю</a><a href="${repo}">GitHub ↗</a><a href="/cookie-policy/">Cookie</a></div></footer>
</div><div id="toast" role="status"></div>
</body></html>`;
}
export async function writeGuide(){
 const out=path.join(DIST,'seo-bond');
 await fs.mkdir(out,{recursive:true});
 await fs.writeFile(path.join(out,'index.html'),html());
}
