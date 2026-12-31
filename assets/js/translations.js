/*
 * Manual translations from a Google Sheet.
 *
 * The Bengali, Thai and Sinhala pages keep their text in the HTML. When a
 * Google Sheet is connected, this script replaces the text with the words
 * typed in the sheet by the temple or a volunteer. English pages are not
 * changed. If the sheet does not load, or a cell is empty, the page keeps
 * its own text.
 *
 * Setup (one time): see "Manual translations (Google Sheet)" in README.md.
 * Columns in each tab: key, en, bn, th, si. The en column is for reference.
 */
(function () {
  'use strict';

  // Paste the spreadsheet ID from the sheet link (the text between /d/ and /edit) here.
  var SHEET_ID = '1idizKXvPaAwk_zG0eXQiGOR1Rlf_G7gh';

  var doc = document;
  var lang = (doc.documentElement.getAttribute('lang') || '').toLowerCase();
  var FALLBACK_COLUMN = { bn: 2, th: 3, si: 4 };
  if (!SHEET_ID || !(lang in FALLBACK_COLUMN) || !window.fetch) return;

  var script = doc.currentScript || doc.querySelector('script[data-page]');
  var page = script ? script.getAttribute('data-page') : '';
  if (!page) return;

  var url = 'https://docs.google.com/spreadsheets/d/' + encodeURIComponent(SHEET_ID) +
    '/gviz/tq?tqx=out:json&headers=1&sheet=' + encodeURIComponent(page);

  window.fetch(url, { credentials: 'omit' })
    .then(function (response) { return response.ok ? response.text() : ''; })
    .then(function (body) {
      var start = body.indexOf('{');
      var end = body.lastIndexOf('}');
      if (start < 0 || end <= start) return;
      var data = JSON.parse(body.slice(start, end + 1));
      if (!data || data.status !== 'ok' || !data.table || !data.table.rows) return;

      // Find the key column and the column for this language by the header labels.
      var cols = data.table.cols || [];
      var keyCol = 0;
      var textCol = FALLBACK_COLUMN[lang];
      cols.forEach(function (col, i) {
        var label = String((col && col.label) || '').trim().toLowerCase();
        if (label === 'key') keyCol = i;
        if (label === lang) textCol = i;
      });

      data.table.rows.forEach(function (row) {
        var cells = row && row.c;
        if (!cells || !cells[keyCol]) return;
        var key = cells[keyCol].v;
        var cell = cells[textCol];
        var text = cell && cell.v != null ? String(cell.v).trim() : '';
        if (!key || !text) return;
        var el = doc.querySelector('[data-t="' + key + '"]');
        if (!el) return;
        var attr = el.getAttribute('data-t-attr');
        if (attr) el.setAttribute(attr, text);
        else el.textContent = text;
      });
    })
    .catch(function () {});
})();
