/* itspage — маленький безопасный Markdown → HTML (без зависимостей).
   Поддержка: # ## ### · **жирный** · *курсив* · ~~зачёркнутый~~ · `код` · [ссылка](https://…)
   списки (- и 1.) · цитаты (>) · линия (---) · блоки кода (```). Экранирование: \* \_ \# и т.д. */
(function (g) {
  'use strict';

  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

  function inlineMd(src) {
    const stash = [];
    const keep = (h) => '\u0000' + (stash.push(h) - 1) + '\u0000';
    let s = esc(src);

    // экранированные символы: \* \_ \# …
    s = s.replace(/\\(&gt;|[\\`*_{}\[\]()#+\-.!~])/g, (m, c) => keep(c));
    // код
    s = s.replace(/`([^`\n]+)`/g, (m, c) => keep('<code>' + c + '</code>'));
    // ссылки (только http/https/mailto; url уже прошёл через esc)
    s = s.replace(/\[([^\]\n]+)\]\(((?:https?:\/\/|mailto:)[^\s)]+)\)/g, (m, txt, url) =>
      keep('<a href="' + url + '" target="_blank" rel="noopener noreferrer">') + txt + keep('</a>'));

    s = s.replace(/\*\*(?=\S)([^\n]+?)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/(^|[^\w])__(?=\S)([^\n]+?)__(?!\w)/g, '$1<strong>$2</strong>');
    s = s.replace(/~~(?=\S)([^\n]+?)~~/g, '<del>$1</del>');
    s = s.replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?!\*)/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^_\w])_(?!\s)([^_\n]+?)_(?!\w)/g, '$1<em>$2</em>');

    return s.replace(/\u0000(\d+)\u0000/g, (m, i) => stash[+i]);
  }

  const HR = /^\s*([-*_])(\s*\1){2,}\s*$/;
  const UL = /^\s*[-*+]\s+/;
  const OL = /^\s*\d+[.)]\s+/;
  const BQ = /^>\s?/;
  const BLOCK_START = /^(```|#{1,6}\s|>|\s*[-*+]\s+|\s*\d+[.)]\s+)/;

  function mdToHtml(md) {
    const lines = String(md || '').replace(/\r/g, '').split('\n');
    const n = lines.length;
    let out = '', i = 0;

    while (i < n) {
      const l = lines[i];
      if (!l.trim()) { i++; continue; }
      let m;

      if (/^```/.test(l)) {
        const code = [];
        i++;
        while (i < n && !/^```/.test(lines[i])) code.push(lines[i++]);
        i++;
        out += '<pre><code>' + esc(code.join('\n')) + '</code></pre>';
        continue;
      }
      if ((m = l.match(/^(#{1,6})\s+(.*)$/))) {
        const lv = Math.min(3, m[1].length);
        out += `<h${lv}>${inlineMd(m[2].trim())}</h${lv}>`;
        i++; continue;
      }
      if (HR.test(l)) { out += '<hr>'; i++; continue; }
      if (BQ.test(l)) {
        const q = [];
        while (i < n && BQ.test(lines[i])) q.push(lines[i++].replace(BQ, ''));
        out += '<blockquote>' + q.map(inlineMd).join('<br>') + '</blockquote>';
        continue;
      }
      if (UL.test(l)) {
        const items = [];
        while (i < n && UL.test(lines[i]) && !HR.test(lines[i])) items.push(lines[i++].replace(UL, ''));
        out += '<ul>' + items.map((x) => '<li>' + inlineMd(x) + '</li>').join('') + '</ul>';
        continue;
      }
      if (OL.test(l)) {
        const items = [];
        while (i < n && OL.test(lines[i])) items.push(lines[i++].replace(OL, ''));
        out += '<ol>' + items.map((x) => '<li>' + inlineMd(x) + '</li>').join('') + '</ol>';
        continue;
      }

      // абзац: первая строка берётся безусловно, дальше — пока не пустая строка и не начало блока
      const p = [lines[i++].replace(/\s+$/, '')];
      while (i < n && lines[i].trim() && !BLOCK_START.test(lines[i]) && !HR.test(lines[i])) {
        p.push(lines[i++].replace(/\s+$/, ''));
      }
      out += '<p>' + p.map((x) => inlineMd(x.trim())).join('<br>') + '</p>';
    }
    return out;
  }

  g.ItsMd = { esc, inlineMd, mdToHtml };
})(typeof window !== 'undefined' ? window : globalThis);
