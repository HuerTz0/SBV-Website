/*
 * Page text from a Google Sheet.
 *
 * Every page (English, Bengali, Thai and Sinhala) gets its text from the
 * Google Sheet. The HTML files only hold the element structure and data-t
 * keys; the sheet is the only source of the words. An empty cell shows
 * blank text on the page. If the sheet does not load, the page shows a
 * short message and asks the visitor to reload.
 *
 * Setup (one time): see "Manual translations (Google Sheet)" in README.md.
 * Columns in each tab: key, en, bn, th, si.
 */
(function () {
  'use strict';

  // Paste the spreadsheet ID from the sheet link (the text between /d/ and /edit) here.
  var SHEET_ID = '1idizKXvPaAwk_zG0eXQiGOR1Rlf_G7gh';

  var doc = document;
  var lang = (doc.documentElement.getAttribute('lang') || '').toLowerCase();
  var COLUMN = { en: 1, bn: 2, th: 3, si: 4 };
  if (!SHEET_ID || !(lang in COLUMN) || !window.fetch) return;

  var script = doc.currentScript || doc.querySelector('script[data-page]');
  var page = script ? script.getAttribute('data-page') : '';
  if (!page) return;

  var url = 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(SHEET_ID) +
    '/gviz/tq?tqx=out:json&headers=1&sheet=' + encodeURIComponent(page) +
    '&_=' + Date.now();

  function showError() {
    if (doc.getElementById('sheet-error')) return;
    var box = doc.createElement('div');
    box.id = 'sheet-error';
    box.setAttribute('role', 'alert');
    box.style.cssText = 'max-width:720px;margin:24px auto;padding:18px 22px;' +
      'border:1px solid rgba(90,31,26,0.35);border-radius:12px;background:#fff;' +
      'color:#2b1b12;font:600 0.95rem/1.5 system-ui,sans-serif;text-align:center;';
    box.textContent = 'This page could not load its text. Please reload the page.';
    var main = doc.querySelector('main') || doc.body;
    if (main && main.parentNode) main.parentNode.insertBefore(box, main);
    else doc.body.appendChild(box);
  }

  function applySheet(body) {
    var start = body.indexOf('{');
    var end = body.lastIndexOf('}');
    if (start < 0 || end <= start) throw new Error('Sheet data missing');
    var data = JSON.parse(body.slice(start, end + 1));
    if (!data || data.status !== 'ok' || !data.table || !data.table.rows) {
      throw new Error('Sheet returned an error');
    }

    // Find the key column and the column for this language by the header labels.
    var cols = data.table.cols || [];
    var keyCol = 0;
    var textCol = COLUMN[lang];
    cols.forEach(function (col, i) {
      var label = String((col && col.label) || '').trim().toLowerCase();
      if (label === 'key') keyCol = i;
      if (label === lang) textCol = i;
    });

    // The sheet is the source of truth: set every row, even when the cell is empty.
    data.table.rows.forEach(function (row) {
      var cells = row && row.c;
      if (!cells || !cells[keyCol]) return;
      var key = cells[keyCol].v;
      if (!key) return;
      var cell = cells[textCol];
      var text = cell && cell.v != null ? String(cell.v).trim() : '';
      var el = doc.querySelector('[data-t="' + key + '"]');
      if (!el) return;
      var attr = el.getAttribute('data-t-attr');
      if (attr) el.setAttribute(attr, text);
      else el.textContent = text;
    });
  }

  window.fetch(url, { credentials: 'omit', cache: 'no-store' })
    .then(function (response) {
      if (!response.ok) throw new Error('Sheet request failed');
      return response.text();
    })
    .then(applySheet)
    .catch(showError);
})();
