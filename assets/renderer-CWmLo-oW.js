function p(t,n="zh"){return Array.isArray(t)?t.map(e=>u(e,n)).join(`
`):""}function u(t,n){if(!t||!t.type)return"";switch(t.type){case"chapter-header":{const e=n==="zh"?t.number:t.enNumber||t.number,i=n==="zh"?t.title:t.enTitle||t.title,s=n==="zh"?t.subtitle:t.enSubtitle||t.subtitle;return`<div class="chapter-header">
  <div class="chapter-number">${r(e)}</div>
  <h1 class="chapter-title gradient-text">${r(i)}</h1>
  <p class="chapter-subtitle">${r(s)}</p>
</div>`}case"paragraph":{const e=n==="zh"?t.zh:t.en;return`<p class="content-paragraph">${r(e)}</p>`}case"heading":{const e=t.level||2,i=n==="zh"?t.zh:t.en,s=t.id?` id="${r(t.id)}"`:"";return`<h${e}${s} class="content-heading">${r(i)}</h${e}>`}case"callout":{const e=n==="zh"?t.title||"":t.enTitle||t.title||"",i=n==="zh"?t.zh||t.body||"":t.en||t.body||"",s=t.style||"bordered";return`<div class="info-card ${r(s)}">
  ${e?`<strong>${r(e)}</strong>`:""}
  <p>${r(i)}</p>
</div>`}case"formula":return`<div class="formula-box">\\[${n==="zh"?t.latex||t.zh||"":t.latex||t.en||""}\\]</div>`;case"canvas":return`<div class="canvas-container" id="${r(t.id)}" style="height:${t.height||"480px"}"></div>`;case"list":{const e=t.ordered?"ol":"ul",i=(t.items||[]).map(s=>{const a=n==="zh"?s.zh:s.en;return`<li>${r(a)}</li>`}).join(`
`);return`<${e} class="content-list">
${i}
</${e}>`}case"bullet-list":return`<ul class="content-list">
${(t.items||[]).map(i=>{const s=n==="zh"?i.zh:i.en;return`<li>${r(s)}</li>`}).join(`
`)}
</ul>`;case"definition":{const e=n==="zh"?t.term||t.zhTerm:t.enTerm||t.term,i=n==="zh"?t.zh:t.en;return`<div class="definition-box"><span class="term">${r(e)}</span> — ${r(i)}</div>`}case"exercise":{const e=n==="zh"?t.question:t.enQuestion||t.question,i=n==="zh"?t.hint||"":t.enHint||t.hint||"",s=n==="zh"?t.answer||"":t.enAnswer||t.answer||"",a=n==="zh"?"✏️ 练习":"✏️ Exercise",d=n==="zh"?"💡 提示":"💡 Hint",c=n==="zh"?"✅ 答案":"✅ Answer";return`<div class="exercise-card" id="${r(t.id)}">
  <div class="exercise-header">${a}</div>
  <p class="exercise-question">${r(e)}</p>
  ${i?`<details class="exercise-hint"><summary>${d}</summary>${r(i)}</details>`:""}
  ${s?`<details class="exercise-answer"><summary>${c}</summary>${r(s)}</details>`:""}
</div>`}case"code-block":{const e=n==="zh"?t.code||t.zh:t.code||t.en||t.zh,i=t.language||"text";return`<pre class="code-block language-${r(i)}">${r(e)}</pre>`}case"figure":{const e=n==="zh"?t.caption||"":t.enCaption||t.caption||"";return`<figure class="content-figure">
${t.content||""}
${e?`<figcaption>${r(e)}</figcaption>`:""}
</figure>`}case"table":{const e=n==="zh"?t.headers||t.zhHeaders||[]:t.enHeaders||t.headers||[],i=t.rows||[],s=e.length?`<thead>
<tr>${e.map(d=>`<th>${r(d)}</th>`).join("")}</tr>
</thead>`:"",a=i.length?`<tbody>
${i.map(d=>`<tr>${d.map(h=>{const o=typeof h=="object"?n==="zh"?h.zh:h.en:h;return`<td>${r(o)}</td>`}).join("")}</tr>`).join(`
`)}
</tbody>`:"";return`<div class="table-wrapper">
<table class="content-table">
${s}${a}
</table>
</div>`}case"toc":{const e=n==="zh"?"📑 本章目录":"📑 In This Chapter",i=(t.items||[]).map(s=>{const a=n==="zh"?s.zh||s.label:s.en||s.label;return`<li><span onclick="document.getElementById('${r(s.id)}').scrollIntoView({behavior:'smooth'})" class="toc-link">${r(a)}</span></li>`}).join("");return`<div class="chapter-toc"><div class="toc-title">${e}</div><ul class="toc-list">${i}</ul></div>`}case"space":return"<br>";case"notation":{const e=n==="zh"?"📖 符号含义":"📖 Notation",i=(t.symbols||[]).map(s=>{const a=s.symbol||"",d=n==="zh"?s.zh||s.meaning||"":s.en||s.meaning||"";return`<tr><td class="notation-symbol">${r(a)}</td><td class="notation-meaning">${r(d)}</td></tr>`}).join("");return`<div class="notation-box">
  <div class="notation-title">${e}</div>
  <table class="notation-table"><tbody>${i}</tbody></table>
</div>`}default:return""}}function r(t){return typeof t!="string"?"":t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;")}export{p as b};
