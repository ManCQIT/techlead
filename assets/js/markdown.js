/**
 * Mini Markdown renderer (CDN-free).
 * Supports: headings, bold, italic, inline code, fenced code blocks,
 * unordered/ordered lists, links, blockquotes, hr, line breaks.
 * Everything is escaped before rendering to avoid XSS from question data.
 */
(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/`/g, '&#96;');
  }

  /** Inline markdown -> HTML (input already escaped). */
  function renderInline(text) {
    var out = String(text);

    // Inline code first, protect its content from other rules.
    var codeSlots = [];
    out = out.replace(/`([^`]+)`/g, function (m, code) {
      codeSlots.push('<code class="md-code">' + code + '</code>');
      return '\u0000CODE' + (codeSlots.length - 1) + '\u0000';
    });

    // Links [text](url)
    out = out.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (m, label, url) {
      return '<a href="' + escapeAttr(url) + '" target="_blank" rel="noopener noreferrer">' + label + '</a>';
    });

    // Bold / italic
    out = out.replace(/\*\*\*([^*]+)\*\*\*/g, '<strong><em>$1</em></strong>');
    out = out.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    out = out.replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<em>$2</em>');
    out = out.replace(/(^|[\s(])_([^_\n]+)_/g, '$1<em>$2</em>');

    // Restore inline code
    out = out.replace(/\u0000CODE(\d+)\u0000/g, function (m, idx) {
      return codeSlots[Number(idx)];
    });

    return out;
  }

  /* ---------------- Table helpers ---------------- */

  function isTableRow(line) {
    var t = line.trim();
    if (t.indexOf('|') === -1) return false;
    // Must contain at least one content cell
    return /\|[^|]+\|/.test(t);
  }

  function isTableSeparator(line) {
    var t = line.trim();
    if (t.indexOf('|') === -1) return false;
    return /^\|?[\s:-]*-[\s:|-]*\|?$/.test(t) && t.indexOf('-') !== -1;
  }

  function splitTableRow(line) {
    var t = line.trim();
    // Drop leading/trailing pipes
    t = t.replace(/^\|/, '').replace(/\|$/, '');
    var cells = t.split('|');
    return cells.map(function (c) { return c.trim(); });
  }

  function parseAligns(sepLine) {
    var cells = splitTableRow(sepLine);
    return cells.map(function (c) {
      var left = c.indexOf(':') === 0;
      var right = c.lastIndexOf(':') === c.length - 1;
      if (left && right) return 'center';
      if (right) return 'right';
      if (left) return 'left';
      return '';
    });
  }

  /**
   * Render a markdown string into an HTML string.
   * @param {string} md
   * @returns {string} HTML
   */
  function render(md) {
    if (!md) return '';
    var src = String(md).replace(/\r\n/g, '\n');

    // Extract fenced code blocks into placeholders first.
    var blocks = [];
    src = src.replace(/```(\w*)\n([\s\S]*?)```/g, function (m, lang, code) {
      var label = lang ? '<span class="code-lang">' + escapeHtml(lang) + '</span>' : '';
      blocks.push(
        '<pre class="md-pre">' +
          '<div class="code-head">' + label + '<button type="button" class="code-copy" data-code-copy>Copy</button></div>' +
          '<code>' + escapeHtml(code.replace(/\n$/, '')) + '</code>' +
        '</pre>'
      );
      return '\u0000BLOCK' + (blocks.length - 1) + '\u0000';
    });

    // Inline code spans (outside blocks) -> placeholders
    var inlines = [];
    src = src.replace(/`([^`]+)`/g, function (m, code) {
      inlines.push('<code class="md-code">' + code + '</code>');
      return '\u0000INLINE' + (inlines.length - 1) + '\u0000';
    });

    var lines = src.split('\n');
    var html = [];
    var listStack = []; // { type: 'ul'|'ol' }
    var inQuote = false;
    var paragraph = [];

    function flushParagraph() {
      if (paragraph.length) {
        html.push('<p>' + renderInline(paragraph.join(' ')) + '</p>');
        paragraph = [];
      }
    }

    function closeLists(toDepth) {
      while (listStack.length > (toDepth || 0)) {
        html.push('</' + listStack.pop().type + '>');
      }
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];

      // Placeholder blocks (code fences)
      var blockMatch = line.match(/^\s*\u0000BLOCK(\d+)\u0000\s*$/);
      if (blockMatch) {
        flushParagraph();
        closeLists(0);
        if (inQuote) { html.push('</blockquote>'); inQuote = false; }
        html.push(blocks[Number(blockMatch[1])]);
        continue;
      }

      // Horizontal rule
      if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
        flushParagraph();
        closeLists(0);
        if (inQuote) { html.push('</blockquote>'); inQuote = false; }
        html.push('<hr>');
        continue;
      }

      // Headings
      var hMatch = line.match(/^(#{1,6})\s+(.*)$/);
      if (hMatch) {
        flushParagraph();
        closeLists(0);
        if (inQuote) { html.push('</blockquote>'); inQuote = false; }
        var lvl = Math.min(hMatch[1].length + 2, 6);
        html.push('<h' + lvl + '>' + renderInline(hMatch[2].trim()) + '</h' + lvl + '>');
        continue;
      }

      // Blockquote
      var qMatch = line.match(/^>\s?(.*)$/);
      if (qMatch) {
        flushParagraph();
        closeLists(0);
        if (!inQuote) { html.push('<blockquote>'); inQuote = true; }
        html.push('<p>' + renderInline(qMatch[1]) + '</p>');
        continue;
      } else if (inQuote && line.trim() !== '') {
        html.push('</blockquote>');
        inQuote = false;
      }

      // Unordered list item
      var ulMatch = line.match(/^(\s*)[-*+]\s+(.*)$/);
      if (ulMatch) {
        flushParagraph();
        if (!listStack.length || listStack[listStack.length - 1].type !== 'ul') {
          closeLists(0);
          html.push('<ul>');
          listStack.push({ type: 'ul' });
        }
        html.push('<li>' + renderInline(ulMatch[2]) + '</li>');
        continue;
      }

      // Ordered list item
      var olMatch = line.match(/^(\s*)(\d+)[.)]\s+(.*)$/);
      if (olMatch) {
        flushParagraph();
        if (!listStack.length || listStack[listStack.length - 1].type !== 'ol') {
          closeLists(0);
          html.push('<ol>');
          listStack.push({ type: 'ol' });
        }
        html.push('<li>' + renderInline(olMatch[3]) + '</li>');
        continue;
      }

      // Blank line
      if (line.trim() === '') {
        flushParagraph();
        closeLists(0);
        continue;
      }

      // Table row: contains a pipe and is followed by a separator row
      if (isTableRow(line)) {
        flushParagraph();
        closeLists(0);
        if (inQuote) { html.push('</blockquote>'); inQuote = false; }

        var headerCells = splitTableRow(line);
        var aligns = [];
        var sepIdx = i + 1;
        if (sepIdx < lines.length && isTableSeparator(lines[sepIdx])) {
          aligns = parseAligns(lines[sepIdx]);
          i = sepIdx; // skip separator
        } else {
          aligns = headerCells.map(function () { return ''; });
        }

        html.push('<div class="md-table-wrap"><table class="md-table"><thead><tr>' +
          headerCells.map(function (c, ci) {
            return '<th' + (aligns[ci] ? ' style="text-align:' + aligns[ci] + '"' : '') + '>' +
              renderInline(c) + '</th>';
          }).join('') +
          '</tr></thead><tbody>');

        while (i + 1 < lines.length && isTableRow(lines[i + 1]) && !isTableSeparator(lines[i + 1])) {
          i++;
          var cells = splitTableRow(lines[i]);
          html.push('<tr>' +
            cells.map(function (c, ci) {
              return '<td' + (aligns[ci] ? ' style="text-align:' + aligns[ci] + '"' : '') + '>' +
                renderInline(c) + '</td>';
            }).join('') +
            '</tr>');
        }
        html.push('</tbody></table></div>');
        continue;
      }

      // Normal text
      paragraph.push(line.trim());
    }

    flushParagraph();
    closeLists(0);
    if (inQuote) html.push('</blockquote>');

    var result = html.join('\n');

    // Restore inline code
    result = result.replace(/\u0000INLINE(\d+)\u0000/g, function (m, idx) {
      return inlines[Number(idx)];
    });

    return result;
  }

  global.MD = { render: render, escapeHtml: escapeHtml };
})(window);
