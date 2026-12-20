/**
 * draw.io plugin: Word Meaning
 * Select text while editing a label -> a small "i" button appears.
 * Click it, type the meaning, and the selection gets a fancy underline
 * + shows the meaning on hover. Shortcut: Ctrl+Alt+M
 */
Draw.loadPlugin(function (ui) {
  var graph = ui.editor.graph;

  // ---- style of the underline (change to taste) ----
  var UNDERLINE = 'text-decoration: underline wavy #6c5ce7; text-underline-offset: 3px; cursor: help;';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;')
      .replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function getSelectionInEditor() {
    if (!graph.isEditing() || !graph.cellEditor || !graph.cellEditor.textarea) return null;
    var sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return null;
    var range = sel.getRangeAt(0);
    if (!graph.cellEditor.textarea.contains(range.commonAncestorContainer)) return null;
    return range;
  }

  function addMeaning() {
    var range = getSelectionInEditor();
    if (!range) return;
    var saved = range.cloneRange();
    var text = range.toString();

    ui.prompt('Meaning of "' + text + '"', '', function (meaning) {
      if (!meaning) return;
      var ta = graph.cellEditor.textarea;
      if (!ta) return;
      ta.focus();
      var sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(saved);
      document.execCommand('insertHTML', false,
        '<span style="' + UNDERLINE + '" title="' + esc(meaning) + '">' + esc(text) + '</span>');
    });
    hideBtn();
  }

  // ---- floating button next to the selection ----
  var btn = document.createElement('div');
  btn.textContent = '\u24D8 Add meaning';
  btn.style.cssText = 'position:fixed;display:none;z-index:99999;padding:4px 10px;' +
    'background:#6c5ce7;color:#fff;font:12px sans-serif;border-radius:12px;' +
    'cursor:pointer;box-shadow:0 2px 6px rgba(0,0,0,.3);user-select:none;';
  // mousedown + preventDefault keeps the text selection alive
  btn.addEventListener('mousedown', function (e) {
    e.preventDefault();
    e.stopPropagation();
    addMeaning();
  });
  document.body.appendChild(btn);

  function hideBtn() { btn.style.display = 'none'; }

  document.addEventListener('selectionchange', function () {
    var range = getSelectionInEditor();
    if (!range) return hideBtn();
    var r = range.getBoundingClientRect();
    if (!r || (r.width === 0 && r.height === 0)) return hideBtn();
    btn.style.left = Math.max(4, r.left) + 'px';
    btn.style.top = Math.max(4, r.top - 30) + 'px';
    btn.style.display = 'block';
  });

  // ---- menu item + keyboard shortcut ----
  ui.actions.addAction('addWordMeaning', addMeaning, null, null, 'Ctrl+Alt+M');
  var origFunct = ui.menus.get('extras').funct;
  ui.menus.get('extras').funct = function (menu, parent) {
    origFunct.apply(this, arguments);
    ui.menus.addMenuItems(menu, ['-', 'addWordMeaning'], parent);
  };
  mxResources.parse('addWordMeaning=Add meaning to selected text');
});
