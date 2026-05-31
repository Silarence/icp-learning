/**
 * Content Builder Renderer
 *
 * Transforms typed content blocks into HTML strings for the ICP interactive textbook.
 * Supports bilingual content (zh/en) inline — no i18n translation keys needed for
 * educational text. Each block carries its own zh and en fields.
 *
 * @module renderer
 */

/**
 * Build HTML from content blocks.
 *
 * @param {Array} blocks  — Array of content block objects
 * @param {string} lang   — 'zh' or 'en'
 * @returns {string} HTML string
 */
export function buildContent(blocks, lang = 'zh') {
  if (!Array.isArray(blocks)) return '';
  return blocks.map(block => renderBlock(block, lang)).join('\n');
}

// ---------------------------------------------------------------------------
// Block renderers
// ---------------------------------------------------------------------------

function renderBlock(block, lang) {
  if (!block || !block.type) return '';

  switch (block.type) {
    // -- chapter-header -------------------------------------------------------
    case 'chapter-header': {
      const number = lang === 'zh' ? block.number : (block.enNumber || block.number);
      const title  = lang === 'zh' ? block.title  : (block.enTitle  || block.title);
      const sub    = lang === 'zh' ? block.subtitle : (block.enSubtitle || block.subtitle);
      return `<div class="chapter-header">
  <div class="chapter-number">${esc(number)}</div>
  <h1 class="chapter-title gradient-text">${esc(title)}</h1>
  <p class="chapter-subtitle">${esc(sub)}</p>
</div>`;
    }

    // -- paragraph ------------------------------------------------------------
    case 'paragraph': {
      const text = lang === 'zh' ? block.zh : block.en;
      return `<p class="content-paragraph">${esc(text)}</p>`;
    }

    // -- heading --------------------------------------------------------------
    case 'heading': {
      const h = block.level || 2;
      const t = lang === 'zh' ? block.zh : block.en;
      const id = block.id ? ` id="${esc(block.id)}"` : '';
      return `<h${h}${id} class="content-heading">${esc(t)}</h${h}>`;
    }

    // -- callout --------------------------------------------------------------
    case 'callout': {
      const title  = lang === 'zh' ? (block.title || '') : (block.enTitle || block.title || '');
      const body   = lang === 'zh' ? (block.zh || block.body || '') : (block.en || block.body || '');
      const style  = block.style || 'bordered';
      return `<div class="info-card ${esc(style)}">
  ${title ? `<strong>${esc(title)}</strong>` : ''}
  <p>${esc(body)}</p>
</div>`;
    }

    // -- formula --------------------------------------------------------------
    case 'formula': {
      const latex = lang === 'zh' ? (block.latex || block.zh || '') : (block.latex || block.en || '');
      // Use \\[ and \\] in the template literal so the *output* string contains
      // literal \[ and \] characters, which MathJax recognises as display math.
      return `<div class="formula-box">\\[${latex}\\]</div>`;
    }

    // -- canvas (3D / interactive visualisation container) --------------------
    case 'canvas': {
      return `<div class="canvas-container" id="${esc(block.id)}" style="height:${block.height || '480px'}"></div>`;
    }

    // -- list (ordered / unordered) -------------------------------------------
    case 'list': {
      const tag   = block.ordered ? 'ol' : 'ul';
      const items = (block.items || []).map(item => {
        const t = lang === 'zh' ? item.zh : item.en;
        return `<li>${esc(t)}</li>`;
      }).join('\n');
      return `<${tag} class="content-list">\n${items}\n</${tag}>`;
    }

    // -- bullet-list (convenience: always unordered) --------------------------
    case 'bullet-list': {
      const items = (block.items || []).map(item => {
        const t = lang === 'zh' ? item.zh : item.en;
        return `<li>${esc(t)}</li>`;
      }).join('\n');
      return `<ul class="content-list">\n${items}\n</ul>`;
    }

    // -- definition -----------------------------------------------------------
    case 'definition': {
      const term = lang === 'zh' ? (block.term || block.zhTerm) : (block.enTerm || block.term);
      const def  = lang === 'zh' ? block.zh : block.en;
      return `<div class="definition-box"><span class="term">${esc(term)}</span> — ${esc(def)}</div>`;
    }

    // -- exercise -------------------------------------------------------------
    case 'exercise': {
      const q     = lang === 'zh' ? block.question : (block.enQuestion || block.question);
      const htext = lang === 'zh' ? (block.hint || '') : (block.enHint || block.hint || '');
      const a     = lang === 'zh' ? (block.answer || '') : (block.enAnswer || block.answer || '');
      const label = lang === 'zh' ? '✏️ 练习' : '✏️ Exercise';
      const hintLabel  = lang === 'zh' ? '💡 提示' : '💡 Hint';
      const answerLabel = lang === 'zh' ? '✅ 答案' : '✅ Answer';
      return `<div class="exercise-card" id="${esc(block.id)}">
  <div class="exercise-header">${label}</div>
  <p class="exercise-question">${esc(q)}</p>
  ${htext ? `<details class="exercise-hint"><summary>${hintLabel}</summary>${esc(htext)}</details>` : ''}
  ${a ? `<details class="exercise-answer"><summary>${answerLabel}</summary>${esc(a)}</details>` : ''}
</div>`;
    }

    // -- code-block -----------------------------------------------------------
    case 'code-block': {
      const code     = lang === 'zh' ? (block.code || block.zh) : (block.code || block.en || block.zh);
      const langAttr = block.language || 'text';
      return `<pre class="code-block language-${esc(langAttr)}">${esc(code)}</pre>`;
    }

    // -- figure ---------------------------------------------------------------
    case 'figure': {
      const cap = lang === 'zh' ? (block.caption || '') : (block.enCaption || block.caption || '');
      return `<figure class="content-figure">\n${block.content || ''}\n${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}\n</figure>`;
    }

    // -- table ----------------------------------------------------------------
    case 'table': {
      const headers = lang === 'zh'
        ? (block.headers || block.zhHeaders || [])
        : (block.enHeaders || block.headers || []);
      const rows = block.rows || [];

      const thead = headers.length
        ? `<thead>\n<tr>${headers.map(h => `<th>${esc(h)}</th>`).join('')}</tr>\n</thead>`
        : '';

      const tbody = rows.length
        ? `<tbody>\n${rows.map(row => {
            const cells = row.map(cell => {
              const t = typeof cell === 'object'
                ? (lang === 'zh' ? cell.zh : cell.en)
                : cell;
              return `<td>${esc(t)}</td>`;
            }).join('');
            return `<tr>${cells}</tr>`;
          }).join('\n')}\n</tbody>`
        : '';

      return `<div class="table-wrapper">\n<table class="content-table">\n${thead}${tbody}\n</table>\n</div>`;
    }

    // -- table of contents (in-page navigation) --------------------------------
    case 'toc': {
      const title = lang === 'zh' ? '📑 本章目录' : '📑 In This Chapter';
      const items = (block.items || []).map(item => {
        const label = lang === 'zh' ? (item.zh || item.label) : (item.en || item.label);
        return `<li><span onclick="document.getElementById('${esc(item.id)}').scrollIntoView({behavior:'smooth'})" class="toc-link">${esc(label)}</span></li>`;
      }).join('');
      return `<div class="chapter-toc"><div class="toc-title">${title}</div><ul class="toc-list">${items}</ul></div>`;
    }

    // -- spacer ---------------------------------------------------------------
    case 'space': {
      return '<br>';
    }

    // -- notation (formula symbol explanation) ---------------------------------
    case 'notation': {
      const title = lang === 'zh' ? '📖 符号含义' : '📖 Notation';
      const rows = (block.symbols || []).map(s => {
        const symbol = lang === 'zh' ? (s.symbol || '') : (s.symbol || '');
        const meaning = lang === 'zh' ? (s.zh || s.meaning || '') : (s.en || s.meaning || '');
        return `<tr><td class="notation-symbol">${esc(symbol)}</td><td class="notation-meaning">${esc(meaning)}</td></tr>`;
      }).join('');
      return `<div class="notation-box">
  <div class="notation-title">${title}</div>
  <table class="notation-table"><tbody>${rows}</tbody></table>
</div>`;
    }

    // -- unknown --------------------------------------------------------------
    default:
      return '';
  }
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/**
 * Escape HTML special characters in a string.
 *
 * @param {*} str — value to escape
 * @returns {string}
 */
function esc(str) {
  if (typeof str !== 'string') return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
