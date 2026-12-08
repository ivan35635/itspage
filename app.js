/* itspage — блокнот: заметки, разделы (Заметки / Архив / Корзина), цветовые теги,
   массовый выбор, сортировка, живой Markdown-редактор. Всё хранится локально. */
(() => {
  'use strict';

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { mdToHtml } = window.ItsMd;

  const NOTES_KEY = 'itspage.notes.v1';
  const TAGS_KEY = 'itspage.tags.v1';
  const SET_KEY = 'itspage.app.v1';
  const LANG_KEY = 'itspage.lang';
  const THEME_KEY = 'itspage.theme';
  const ACTIVE_KEY = 'itspage.app.active';

  const PALETTE = [
    '#d96b6b', '#d98a4e', '#c9a94b', '#6ba876', '#4fa39a',
    '#5b8def', '#8c7ae6', '#c26da8', '#8c8a84', '#5c6670',
  ];
  const HEX_RE = /^#[0-9a-fA-F]{6}$/;
  const validHex = (c) => (HEX_RE.test(String(c || '').trim()) ? String(c).trim().toLowerCase() : PALETTE[5]);

  /* ---------- переводы блокнота (RU / EN) ---------- */
  const I18N_FALLBACK = {
    ru: {
      'lang.name': 'Русский',
      'locale': 'ru-RU',
      'doc.title': 'Блокнот — itspage',
      'rail.home': 'Все заметки', 'rail.newFull': 'Новая заметка',
      'rail.sections': 'Разделы', 'rail.notes': 'Заметки', 'rail.archive': 'Архив',
      'rail.trash': 'Корзина',
      'rail.key': 'Ключ', 'rail.settings': 'Настройки', 'rail.hide': 'Скрыть',
      'rail.toggle': 'Скрыть боковую панель', 'rail.toggleShow': 'Показать боковую панель',
      'split.rail': 'Ширина боковой панели', 'split.list': 'Ширина списка заметок',
      'list.title': 'Заметки', 'list.search': 'Поиск по заметкам', 'list.none': 'Ничего не найдено',
      'list.untitled': 'Без названия', 'list.emptyNote': 'Пустая заметка',
      'list.select': 'Выбрать', 'list.deletedOn': 'Удалено {date}',
      'sort.aria': 'Сортировка', 'sort.updated': 'По дате изменения', 'sort.created': 'По дате создания',
      'sort.title': 'По названию (А–Я)', 'sort.color': 'По цвету / тегам',
      'tags.filterAria': 'Фильтр по тегам', 'tags.noColor': 'Без цвета',
      'tags.addBtn': '+ Тег', 'tags.removeAria': 'Снять тег',
      'tags.pickAria': 'Выбор тегов', 'tags.pickTitle': 'Теги', 'tags.pickBulkTitle': 'Назначить теги ({n})',
      'tags.quickPh': 'Новый тег…', 'tags.nameAria': 'Название тега', 'tags.addShort': '+',
      'tags.emptyPicker': 'Тегов пока нет — создай ниже',
      'tags.paletteAria': 'Палитра цветов', 'tags.customColor': 'Свой цвет',
      'tags.namePh': 'Название тега (необязательно)', 'tags.pinLabel': 'Закрепить в панели',
      'tags.editAria': 'Редактировать тег', 'tags.delBtn': 'Удалить тег',
      'tags.newTagBtn': 'Создать тег',
      'tags.delTitle': 'Удалить тег?', 'tags.delText': 'Тег «{name}» используется в заметках ({n}). Он будет снят со всех заметок, сами заметки останутся.',
      'bulk.all': 'Все', 'bulk.selected': 'Выбрано: {n}', 'bulk.done': 'Готово',
      'bulk.tag': 'Теги', 'bulk.pin': 'Закрепить', 'bulk.unpin': 'Открепить', 'bulk.archive': 'В архив', 'bulk.unarchive': 'Из архива',
      'bulk.trash': 'В корзину', 'bulk.restore': 'Восстановить', 'bulk.purge': 'Удалить навсегда',
      'trash.empty': 'Очистить корзину',
      'ed.aria': 'Редактор', 'ed.back': 'К списку', 'ed.source': 'Markdown-код', 'ed.focus': 'Режим фокусировки',
      'float.aria': 'Форматирование', 'float.bold': 'Жирный', 'float.italic': 'Курсив',
      'float.h2': 'Заголовок', 'float.quote': 'Цитата', 'float.code': 'Код',
      'ed.titlePh': 'Без названия', 'ed.titleAria': 'Заголовок заметки', 'ed.bodyAria': 'Текст заметки',
      'ed.bodyPh': 'Начни писать — Markdown работает на лету: # заголовок, **жирный**…',
      'ed.hints': '<span><kbd>#</kbd> заголовок</span><span><kbd>**</kbd> жирный</span><span><kbd>-</kbd> список</span><span><kbd>&gt;</kbd> цитата</span><span><kbd>```</kbd> код</span>',
      'focus.exit': 'Выйти из фокусировки',
      'focus.edit': 'Редактировать',
      'read.close': 'Закрыть',
      'more.focusMode': 'Режим фокусировки',
      'read.meta': '{words} {wordForm} · {min} мин чтения', 'wordForms': ['слово', 'слова', 'слов'],
      'more.aria': 'Действия с заметкой',
      'more.readMode': 'Режим чтения',
      'more.source': 'Markdown-код',
      'more.tags': 'Теги / цвет',
      'more.duplicate': 'Дублировать', 'pin.pin': 'Закрепить сверху', 'pin.unpin': 'Открепить', 'pin.group': 'Закреплённые', 'pin.others': 'Остальные',
      'more.archive': 'В архив',
      'more.unarchive': 'Вернуть из архива',
      'more.download': 'Скачать .md',
      'more.copyMd': 'Скопировать Markdown',
      'more.trash': 'В корзину',
      'more.restore': 'Восстановить',
      'more.purge': 'Удалить навсегда',
      'dup.word': 'копия',
      'banner.archived': 'Заметка в архиве', 'banner.unarchive': 'Вернуть в заметки',
      'banner.trashed': 'Заметка в корзине · только чтение', 'banner.restore': 'Восстановить', 'banner.purge': 'Удалить навсегда',
      'status.saving': 'Сохраняем…', 'status.saved': 'Все изменения сохранены', 'status.error': 'Не удалось сохранить',
      'status.quota': 'Память браузера заполнена — скачать резервную копию (JSON)?',
      'stats.words': '{n} {wordForm}', 'stats.edited': 'Изменено {date}',
      'empty.title': 'Нет заметок', 'empty.text': 'Создай первую — она сохранится только на этом устройстве.', 'empty.cta': 'Создать заметку',
      'empty.archTitle': 'Архив пуст', 'empty.archText': 'Сюда попадают заметки, которые хочется убрать с глаз, но сохранить.',
      'empty.trashTitle': 'Корзина пуста', 'empty.trashText': 'Удалённые заметки можно восстановить отсюда в любой момент.',
      'empty.tagTitle': 'С этим тегом пусто', 'empty.tagText': 'Создай заметку здесь — и тег прикрепится автоматически.',
      'confirm.purgeOneTitle': 'Удалить навсегда?', 'confirm.purgeOneText': '«{title}» будет удалена без возможности восстановления.',
      'confirm.purgeManyTitle': 'Удалить навсегда ({n})?', 'confirm.purgeManyText': 'Выбранные заметки будут удалены без возможности восстановления.',
      'confirm.emptyTrashTitle': 'Очистить корзину?', 'confirm.emptyTrashText': 'Все заметки в корзине ({n}) будут удалены навсегда.',
      'confirm.ok': 'Удалить', 'confirm.cancel': 'Отмена',
      'confirm.wipeTitle': 'Удалить все заметки?', 'confirm.wipeText': 'Все заметки на этом устройстве ({n}) будут удалены без возможности восстановления.', 'confirm.wipeOk': 'Удалить всё',
      'set.title': 'Настройки', 'set.close': 'Закрыть', 'set.language': 'Язык', 'set.fontSize': 'Размер текста', 'theme.label': 'Тема', 'theme.auto': 'Авто', 'theme.light': 'Светлая', 'theme.dark': 'Тёмная',
      'set.fs': 'Мелкий', 'set.fm': 'Средний', 'set.fl': 'Крупный',
      'set.data': 'Данные', 'set.dataHint': 'Заметки и теги хранятся только на этом устройстве, в браузере.',
      'set.import': 'Импортировать JSON', 'set.export': 'Экспортировать все заметки', 'set.wipe': 'Удалить все заметки',
      'set.keyTitle': 'Вход по ключу', 'set.soon': 'скоро',
      'set.keyHint': 'Войти без почты и пароля — по ключу из 12 слов. Пока вход не нужен: блокнот открыт сразу.',
      'toast.created': 'Заметка создана', 'toast.archived': 'В архиве', 'toast.archivedMany': 'В архиве ({n})',
      'toast.unarchived': 'Возвращено в заметки', 'toast.trashed': 'В корзине', 'toast.trashedMany': 'В корзине ({n})',
      'toast.restored': 'Восстановлено', 'toast.restoredMany': 'Восстановлено ({n})',
      'toast.purged': 'Удалено навсегда', 'toast.trashEmptied': 'Корзина очищена',
      'toast.undo': 'Отменить', 'toast.undone': 'Действие отменено',
      'toast.exported': 'Экспорт готов', 'toast.imported': 'Импортировано заметок: {n}',
      'toast.importNone': 'Новых заметок не найдено', 'toast.importErr': 'Не удалось прочитать JSON',
      'toast.wiped': 'Все заметки удалены', 'toast.keySoon': 'Вход по ключу появится скоро',
      'toast.tagCreated': 'Тег создан', 'toast.tagUpdated': 'Тег обновлён', 'toast.tagDeleted': 'Тег удалён',

      'toast.duplicated': 'Заметка продублирована', 'toast.pinned': 'Закреплено сверху', 'toast.unpinned': 'Откреплено', 'dnd.archive': 'В архив', 'dnd.trash': 'В корзину', 'dnd.restore': 'Восстановить', 'dnd.tagged': 'Тег добавлен',
      'dnd.untag': 'Без тега', 'dnd.untagAction': 'Убрать тег',
      'toast.untagged': 'Тег снят', 'toast.untaggedMany': 'Теги сняты', 'toast.alreadyTagged': 'Тег уже добавлен',
      'toast.mdCopied': 'Markdown скопирован',
      'toast.copyFailed': 'Не удалось скопировать',
      'welcome.title': 'Добро пожаловать в блокнот',
      'welcome.md': 'Это твой тихий блокнот. Всё сохраняется на этом устройстве, пока ты пишешь.\n\n## Markdown на лету\n\nПиши как обычно — форматирование появляется сразу:\n\n- `#` и пробел — заголовок первого уровня, `##` — второго\n- `**жирный**`, `*курсив*`, `~~зачёркнутый~~`\n- `-` и пробел — список, `1.` и пробел — нумерация\n- `>` и пробел — цитата\n- три обратные кавычки и Enter — блок кода\n\n> Тишина — это не отсутствие звуков, а место для мыслей.\n\n---\n\nНажми кнопку «</>» сверху, чтобы увидеть исходный Markdown.',
    },
    en: {
      'lang.name': 'English',
      'locale': 'en-US',
      'doc.title': 'Notebook — itspage',
      'rail.home': 'All notes', 'rail.newFull': 'New note',
      'rail.sections': 'Sections', 'rail.notes': 'Notes', 'rail.archive': 'Archive',
      'rail.trash': 'Trash',
      'rail.key': 'Key', 'rail.settings': 'Settings', 'rail.hide': 'Hide',
      'rail.toggle': 'Hide sidebar', 'rail.toggleShow': 'Show sidebar',
      'split.rail': 'Sidebar width', 'split.list': 'Notes list width',
      'list.title': 'Notes', 'list.search': 'Search notes', 'list.none': 'Nothing found',
      'list.untitled': 'Untitled', 'list.emptyNote': 'Empty note',
      'list.select': 'Select', 'list.deletedOn': 'Deleted {date}',
      'sort.aria': 'Sort', 'sort.updated': 'Date modified', 'sort.created': 'Date created',
      'sort.title': 'Title (A–Z)', 'sort.color': 'Color / tags',
      'tags.filterAria': 'Filter by tags', 'tags.noColor': 'No color',
      'tags.addBtn': '+ Tag', 'tags.removeAria': 'Remove tag',
      'tags.pickAria': 'Choose tags', 'tags.pickTitle': 'Tags', 'tags.pickBulkTitle': 'Assign tags ({n})',
      'tags.quickPh': 'New tag…', 'tags.nameAria': 'Tag name', 'tags.addShort': '+',
      'tags.emptyPicker': 'No tags yet — create one below',
      'tags.paletteAria': 'Color palette', 'tags.customColor': 'Custom color',
      'tags.namePh': 'Tag name (optional)', 'tags.pinLabel': 'Pin to sidebar',
      'tags.editAria': 'Edit tag', 'tags.delBtn': 'Delete tag',
      'tags.newTagBtn': 'Create tag',
      'tags.delTitle': 'Delete tag?', 'tags.delText': 'Tag “{name}” is used in {n} notes. It will be removed from those notes; the notes themselves will stay.',
      'bulk.all': 'All', 'bulk.selected': 'Selected: {n}', 'bulk.done': 'Done',
      'bulk.tag': 'Tags', 'bulk.pin': 'Pin', 'bulk.unpin': 'Unpin', 'bulk.archive': 'Archive', 'bulk.unarchive': 'Unarchive',
      'bulk.trash': 'Trash', 'bulk.restore': 'Restore', 'bulk.purge': 'Delete forever',
      'trash.empty': 'Empty Trash',
      'ed.aria': 'Editor', 'ed.back': 'Back to list', 'ed.source': 'Markdown source', 'ed.focus': 'Focus mode',
      'float.aria': 'Formatting', 'float.bold': 'Bold', 'float.italic': 'Italic',
      'float.h2': 'Heading', 'float.quote': 'Quote', 'float.code': 'Code',
      'ed.titlePh': 'Untitled', 'ed.titleAria': 'Note title', 'ed.bodyAria': 'Note content',
      'ed.bodyPh': 'Start writing — Markdown works as you type: # heading, **bold**…',
      'ed.hints': '<span><kbd>#</kbd> heading</span><span><kbd>**</kbd> bold</span><span><kbd>-</kbd> list</span><span><kbd>&gt;</kbd> quote</span><span><kbd>```</kbd> code</span>',
      'focus.exit': 'Exit focus mode',
      'focus.edit': 'Edit',
      'read.close': 'Close',
      'more.focusMode': 'Focus mode',
      'read.meta': '{words} {wordForm} · {min} min read', 'wordForms': ['word', 'words', 'words'],
      'more.aria': 'Note actions',
      'more.readMode': 'Reading mode',
      'more.source': 'Markdown source',
      'more.tags': 'Tags / color',
      'more.duplicate': 'Duplicate', 'pin.pin': 'Pin to top', 'pin.unpin': 'Unpin', 'pin.group': 'Pinned', 'pin.others': 'Notes',
      'more.archive': 'Archive',
      'more.unarchive': 'Move to Notes',
      'more.download': 'Download .md',
      'more.copyMd': 'Copy Markdown',
      'more.trash': 'Move to Trash',
      'more.restore': 'Restore',
      'more.purge': 'Delete forever',
      'dup.word': 'copy',
      'banner.archived': 'Note is archived', 'banner.unarchive': 'Move to Notes',
      'banner.trashed': 'Note is in Trash · read-only', 'banner.restore': 'Restore', 'banner.purge': 'Delete forever',
      'status.saving': 'Saving…', 'status.saved': 'All changes saved', 'status.error': 'Could not save',
      'status.quota': 'Browser storage is full — download a JSON backup?',
      'stats.words': '{n} {wordForm}', 'stats.edited': 'Edited {date}',
      'empty.title': 'No notes yet', 'empty.text': 'Create your first one — it stays on this device only.', 'empty.cta': 'Create a note',
      'empty.archTitle': 'Archive is empty', 'empty.archText': 'Notes you want to tuck away without deleting live here.',
      'empty.trashTitle': 'Trash is empty', 'empty.trashText': 'Deleted notes can be restored from here anytime.',
      'empty.tagTitle': 'No notes with this tag', 'empty.tagText': 'Create a note here and the tag will be attached automatically.',
      'confirm.purgeOneTitle': 'Delete forever?', 'confirm.purgeOneText': '“{title}” will be permanently deleted.',
      'confirm.purgeManyTitle': 'Delete forever ({n})?', 'confirm.purgeManyText': 'Selected notes will be permanently deleted.',
      'confirm.emptyTrashTitle': 'Empty Trash?', 'confirm.emptyTrashText': 'All notes in Trash ({n}) will be permanently deleted.',
      'confirm.ok': 'Delete', 'confirm.cancel': 'Cancel',
      'confirm.wipeTitle': 'Delete all notes?', 'confirm.wipeText': 'All notes on this device ({n}) will be deleted permanently.', 'confirm.wipeOk': 'Delete everything',
      'set.title': 'Settings', 'set.close': 'Close', 'set.language': 'Language', 'set.fontSize': 'Text size', 'theme.label': 'Theme', 'theme.auto': 'Auto', 'theme.light': 'Light', 'theme.dark': 'Dark',
      'set.fs': 'Small', 'set.fm': 'Medium', 'set.fl': 'Large',
      'set.data': 'Data', 'set.dataHint': 'Notes and tags are stored only on this device, in your browser.',
      'set.import': 'Import JSON', 'set.export': 'Export all notes', 'set.wipe': 'Delete all notes',
      'set.keyTitle': 'Key sign-in', 'set.soon': 'soon',
      'set.keyHint': 'Sign in with no email or password — using a 12-word key. No sign-in needed yet: the notebook opens right away.',
      'toast.created': 'Note created', 'toast.archived': 'Archived', 'toast.archivedMany': 'Archived ({n})',
      'toast.unarchived': 'Moved to Notes', 'toast.trashed': 'Moved to Trash', 'toast.trashedMany': 'Moved to Trash ({n})',
      'toast.restored': 'Restored', 'toast.restoredMany': 'Restored ({n})',
      'toast.purged': 'Deleted forever', 'toast.trashEmptied': 'Trash emptied',
      'toast.undo': 'Undo', 'toast.undone': 'Undone',
      'toast.exported': 'Export ready', 'toast.imported': 'Imported {n} notes',
      'toast.importNone': 'No new notes found', 'toast.importErr': 'Could not read JSON',
      'toast.wiped': 'All notes deleted', 'toast.keySoon': 'Key sign-in is coming soon',
      'toast.tagCreated': 'Tag created', 'toast.tagUpdated': 'Tag updated', 'toast.tagDeleted': 'Tag deleted',

      'toast.duplicated': 'Note duplicated', 'toast.pinned': 'Pinned to top', 'toast.unpinned': 'Unpinned', 'dnd.archive': 'Archive', 'dnd.trash': 'Trash', 'dnd.restore': 'Restore', 'dnd.tagged': 'Tag added',
      'dnd.untag': 'Untag', 'dnd.untagAction': 'Remove tag',
      'toast.untagged': 'Tag removed', 'toast.untaggedMany': 'Tags removed', 'toast.alreadyTagged': 'Already tagged',
      'toast.mdCopied': 'Markdown copied',
      'toast.copyFailed': 'Could not copy',
      'welcome.title': 'Welcome to your notebook',
      'welcome.md': 'This is your quiet notebook. Everything is saved on this device as you write.\n\n## Markdown as you type\n\nWrite as usual — formatting appears instantly:\n\n- `#` and a space — heading level 1, `##` — level 2\n- `**bold**`, `*italic*`, `~~strikethrough~~`\n- `-` and a space — bullet list, `1.` and a space — numbered list\n- `>` and a space — quote\n- three backticks and Enter — code block\n\n> Silence is not the absence of sound, but room for thought.\n\n---\n\nClick the “</>” button on top to see the raw Markdown.',
    },
  };

  let L = I18N_FALLBACK;
  let lang = 'ru';
  try { const s = localStorage.getItem(LANG_KEY); if (s && L[s]) lang = s; } catch {}
  const t = (k, v) => {
    let s = (L[lang] && L[lang][k]) ?? L.ru[k] ?? k;
    if (v) s = s.replace(/\{(\w+)\}/g, (_, n) => (v[n] !== undefined ? v[n] : ''));
    return s;
  };

  /* ---------- элементы ---------- */
  const app = $('#app'), railEl = $('#rail'), nbListEl = $('#nbList');
  const listEl = $('#noteList'), countEl = $('#noteCount'), searchEl = $('#search');
  const listTitleText = $('#listTitleText'), listTitleDot = $('#listTitleDot');
  const edMain = $('#edMain'), edEmpty = $('#edEmpty'), edScroll = $('#edScroll');
  const titleEl = $('#noteTitle'), bodyEl = $('#noteBody'), srcEl = $('#noteSrc');
  const crumbEl = $('#crumb'), saveEl = $('#saveState'), statsEl = $('#stats');
  const srcBtn = $('#srcBtn'), edMoreBtn = $('#edMoreBtn'), readMeta = $('#readMeta');
  const moreScrim = $('#moreScrim'), moreMenu = $('#moreMenu'), moreItems = $('#moreItems');
  const toastEl = $('#toast'), toastMsg = $('#toastMsg'), toastAct = $('#toastAct');
  const confirmDlg = $('#confirmDialog'), settingsDlg = $('#settingsDialog'), tagEditPop = $('#tagEditPop');
  const sortBtn = $('#sortBtn'), sortMenu = $('#sortMenu');
  const selectModeBtn = $('#selectModeBtn'), emptyTrashBtn = $('#emptyTrashBtn'), newBtn2 = $('#newBtn2');
  const bulkBar = $('#bulkBar'), bulkAll = $('#bulkAll'), bulkCount = $('#bulkCount'), bulkActions = $('#bulkActions'), dndDock = $('#dndDock');
  const tagFiltersEl = $('#tagFilters'), noteTagsEl = $('#noteTags');
  const tagPicker = $('#tagPicker'), tpList = $('#tpList'), tpDots = $('#tpDots');
  const statusBanner = $('#statusBanner'), bannerText = $('#bannerText'), bannerBtns = $('#bannerBtns');

  const mobile = () => matchMedia('(max-width: 760px)').matches;
  const plural = (n, forms) => {
    if (lang === 'ru') {
      const m = Math.abs(n) % 100, d = m % 10;
      if (m > 10 && m < 20) return forms[2];
      if (d > 1 && d < 5) return forms[1];
      return d === 1 ? forms[0] : forms[2];
    }
    return Math.abs(n) === 1 ? forms[0] : forms[1];
  };
  const haptic = (ms = 10) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch {} };
  const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; }
    catch {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch {}
      ta.remove();
      return ok;
    }
  };

  /* ---------- умный toast с поддержкой Undo ---------- */
  let toastTimer, toastHideTimer, undoHandler = null;
  function hideToastEl() {
    toastEl.classList.remove('show');
    if (toastEl.hidePopover) {
      toastHideTimer = setTimeout(() => { try { toastEl.hidePopover(); } catch {} }, 350);
    }
  }
  function showToast(msg, undoFn) {
    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);
    undoHandler = typeof undoFn === 'function' ? undoFn : null;
    toastMsg.textContent = msg;
    if (undoHandler) {
      toastAct.textContent = t('toast.undo');
      toastAct.hidden = false;
    } else {
      toastAct.hidden = true;
    }
    if (toastEl.showPopover) {
      try { toastEl.hidePopover(); } catch {}
      try { toastEl.showPopover(); } catch {}
    }
    requestAnimationFrame(() => toastEl.classList.add('show'));
    toastTimer = setTimeout(() => {
      hideToastEl();
      undoHandler = null;
    }, undoHandler ? 5000 : 2200);
  }
  toastAct.addEventListener('click', () => {
    if (!undoHandler) return;
    const fn = undoHandler;
    undoHandler = null;
    clearTimeout(toastTimer);
    hideToastEl();
    haptic();
    fn();
  });

  /* ---------- настройки ---------- */
  let settings = { rail: true, font: 'm', theme: 'auto', railW: 6.5, listW: 30, sort: 'updated' };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(SET_KEY)) || {}); } catch {}
  try { const th = localStorage.getItem(THEME_KEY); if (th === 'auto' || th === 'light' || th === 'dark') settings.theme = th; } catch {}
  if (!['auto', 'light', 'dark'].includes(settings.theme)) settings.theme = 'auto';
  if (!['updated', 'created', 'title', 'color'].includes(settings.sort)) settings.sort = 'updated';
  const saveSettings = () => {
    try { localStorage.setItem(SET_KEY, JSON.stringify(settings)); } catch {}
    try { localStorage.setItem(THEME_KEY, settings.theme); } catch {}
  };

  function updateThemeMeta() {
    const isDark = settings.theme === 'dark' || (settings.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    const col = isDark ? '#000000' : '#ffffff';
    $$('meta[name="theme-color"]').forEach((m) => m.setAttribute('content', col));
  }

  let themeSwitchTimer = 0;
  function applyTheme(instant = false) {
    if (!instant && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('theme-switching');
      clearTimeout(themeSwitchTimer);
      themeSwitchTimer = setTimeout(() => document.documentElement.classList.remove('theme-switching'), 260);
    }
    if (settings.theme === 'light' || settings.theme === 'dark') document.documentElement.dataset.theme = settings.theme;
    else delete document.documentElement.dataset.theme;
    updateThemeMeta();
    $$('#chipsTheme [data-theme]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.theme === settings.theme)));
    syncChipsThumb($('#chipsTheme'), instant);
  }
  try { matchMedia('(prefers-color-scheme: dark)').addEventListener('change', updateThemeMeta); } catch {}

  function applyWidths() {
    const rw = Math.min(28, Math.max(5.5, +settings.railW || 6.5));
    const lw = Math.min(55, Math.max(10, +settings.listW || 30));
    app.style.setProperty('--rail-w', rw + '%');
    app.style.setProperty('--list-w', lw + '%');
    const sr = $('#splitRail'), sl = $('#splitList');
    if (sr) sr.setAttribute('aria-valuenow', String(Math.round(rw)));
    if (sl) sl.setAttribute('aria-valuenow', String(Math.round(lw)));
  }

  function syncChipsThumb(groupEl, instant = false) {
    if (!groupEl) return;
    const thumb = $('.chips-thumb', groupEl);
    const activeChip = $('.chip[aria-pressed="true"]', groupEl);
    if (!thumb || !activeChip) return;
    if (instant) groupEl.classList.add('is-instant');
    thumb.style.setProperty('--tx', activeChip.offsetLeft + 'px');
    thumb.style.width = activeChip.offsetWidth + 'px';
    if (instant) {
      void thumb.offsetWidth;
      groupEl.classList.remove('is-instant');
    }
  }
  const syncAllThumbs = (instant = false) => $$('.chips').forEach((g) => syncChipsThumb(g, instant));

  function applySettings(instant = false) {
    document.documentElement.dataset.font = settings.font;
    $$('#chipsFont [data-font]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.font === settings.font)));
    $$('#chipsLang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    $$('[data-sort]', sortMenu).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.sort === settings.sort)));
    applyTheme(instant);
    syncChipsThumb($('#chipsFont'), instant);
    syncChipsThumb($('#chipsLang'), instant);
    applyWidths();
  }

  /* ---------- модель данных и миграция ---------- */
  function normalizeNote(n) {
    const st = (n.status === 'archived' || n.status === 'trashed') ? n.status : 'active';
    return {
      id: String(n.id),
      title: String(n.title || ''),
      md: String(n.md || ''),
      created: +n.created || Date.now(),
      updated: +n.updated || Date.now(),
      status: st,
      archivedAt: st === 'archived' ? (+n.archivedAt || Date.now()) : null,
      trashedAt: st === 'trashed' ? (+n.trashedAt || Date.now()) : null,
      tagIds: Array.isArray(n.tagIds) ? [...new Set(n.tagIds.map(String))] : [],
      pinned: st === 'active' ? !!n.pinned : false,
    };
  }

  function loadNotes() {
    try {
      const raw = localStorage.getItem(NOTES_KEY);
      if (raw === null) return null;
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter((n) => n && typeof n.id === 'string').map(normalizeNote);
    } catch { return []; }
  }

  function normalizeTag(tg, idx) {
    return {
      id: String(tg.id),
      color: validHex(tg.color),
      name: String(tg.name || '').slice(0, 36),
      pinned: !!tg.pinned,
      order: Number.isFinite(+tg.order) ? +tg.order : idx,
      created: +tg.created || Date.now(),
    };
  }

  function loadTags() {
    try {
      const raw = localStorage.getItem(TAGS_KEY);
      if (raw === null) return [];
      const arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter((tg) => tg && typeof tg.id === 'string').map(normalizeTag).sort((a, b) => a.order - b.order);
    } catch { return []; }
  }

  function isNoteEmpty(note) {
    if (!note) return true;
    const cleanTitle = String(note.title || '').replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '').trim();
    if (cleanTitle !== '') return false;
    const rawBody = note.md !== undefined ? note.md : (note.body || '');
    const cleanBody = String(rawBody)
      .replace(/<br\s*\/?>/gi, '')
      .replace(/<\/?p[^>]*>/gi, '')
      .replace(/&nbsp;/gi, ' ')
      .replace(/[\u200B-\u200D\uFEFF\u00A0]/g, '')
      .replace(/[\r\n\s]/g, '');
    return cleanBody.length === 0;
  }

  let notes = loadNotes();
  if (notes === null) {
    const now = Date.now();
    notes = [normalizeNote({ id: uid(), title: t('welcome.title'), md: t('welcome.md'), created: now, updated: now })];
  } else {
    const cleaned = notes.filter((n) => !isNoteEmpty(n));
    if (cleaned.length !== notes.length) {
      notes = cleaned;
      try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch {}
    }
  }
  let tags = loadTags();

  // Вычищаем несуществующие tagIds у заметок
  const pruneNoteTags = () => {
    const valid = new Set(tags.map((g) => g.id));
    notes.forEach((n) => { n.tagIds = n.tagIds.filter((id) => valid.has(id)); });
  };
  pruneNoteTags();

  let draftNote = null;
  const byId = (id) => (draftNote && id === draftNote.id ? draftNote : notes.find((n) => n.id === id));
  const tagById = (id) => tags.find((g) => g.id === id);
  const sortedTags = () => [...tags].sort((a, b) => a.order - b.order);

  /* ---------- состояние навигации, фильтров и массового выбора ---------- */
  let currentSection = 'notes'; // 'notes' | 'archive' | 'trash' | 'tag'
  let activeTagId = null;       // если currentSection === 'tag'
  let quickTagFilter = null;    // быстрый фильтр по цвету под поиском (внутри 'notes')
  let selectMode = false;
  const selectedIds = new Set();
  let lastCheckedId = null;

  let activeId = null;
  try { activeId = localStorage.getItem(ACTIVE_KEY); } catch {}
  const active = () => (draftNote && activeId === draftNote.id ? draftNote : byId(activeId));

  const isOpen = (el) => !!(el && el.classList.contains('is-open'));
  const setOpen = (el, open) => {
    if (!el) return;
    el.classList.toggle('is-open', !!open);
    el.setAttribute('aria-hidden', String(!open));
  };

  /* --- сохранение (живое, с защитой от QuotaExceededError) --- */
  const saveTxt = $('.save-txt', saveEl) || saveEl;
  const setSaveLabel = (txt, saving) => {
    const wasSaving = saveEl.classList.contains('is-saving');
    saveTxt.textContent = txt;
    saveEl.classList.toggle('is-saving', !!saving);
    if (wasSaving && !saving) {
      saveEl.classList.remove('is-just-saved');
      void saveEl.offsetWidth;
      saveEl.classList.add('is-just-saved');
    }
  };
  let saveTimer, quotaWarned = false;
  function saveTags() {
    try { localStorage.setItem(TAGS_KEY, JSON.stringify(tags)); } catch {}
  }
  function flush() {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
      setSaveLabel(t('status.saved'), false);
      quotaWarned = false;
    } catch (err) {
      setSaveLabel(t('status.error'), false);
      if (!quotaWarned && err && (err.name === 'QuotaExceededError' || err.code === 22)) {
        quotaWarned = true;
        if (confirm(t('status.quota'))) {
          const data = { app: 'itspage', exported: new Date().toISOString(), notes, tags };
          download('itspage-backup.json', JSON.stringify(data, null, 2), 'application/json');
        }
      }
    }
  }
  function markDirty() {
    setSaveLabel(t('status.saving'), true);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 250);
  }
  addEventListener('beforeunload', () => { if (saveTimer) flush(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && saveTimer) flush(); });

  /* ---------- HTML → Markdown ---------- */
  const ZW = /\u200B/g;
  const BLOCK_TAGS = new Set(['P', 'DIV', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'HR']);
  const escText = (s) => s.replace(/[\\`*_\[\]~]/g, '\\$&');
  const escLine = (l) => l.replace(/^(\s*)([#>+-])/, '$1\\$2').replace(/^(\s*\d+)([.)])/, '$1\\$2');

  function wrap(marker, inner) {
    const m = inner.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m[2]) return inner;
    return m[1] + marker + m[2] + marker + m[3];
  }
  function inlineNode(n) {
    if (n.nodeType === 3) return escText(n.nodeValue.replace(ZW, '').replace(/\u00a0/g, ' '));
    if (n.nodeType !== 1) return '';
    const tag = n.tagName;
    if (tag === 'BR') return '  \n';
    if (tag === 'CODE') {
      const txt = n.textContent.replace(ZW, '').replace(/`/g, "'");
      return txt ? '`' + txt + '`' : '';
    }
    const inner = inlineNodes(n);
    switch (tag) {
      case 'STRONG': case 'B': return wrap('**', inner);
      case 'EM': case 'I': return wrap('*', inner);
      case 'DEL': case 'S': case 'STRIKE': return wrap('~~', inner);
      case 'A': {
        const href = n.getAttribute('href') || '';
        return /^(https?:\/\/|mailto:)\S+$/.test(href) && inner.trim() ? '[' + inner + '](' + href + ')' : inner;
      }
      default: return inner;
    }
  }
  const inlineNodes = (el) => [...el.childNodes].map(inlineNode).join('');

  function blocksToMd(parent) {
    const out = [];
    parent.childNodes.forEach((n) => {
      if (n.nodeType === 3) {
        const s = inlineNode(n).trim();
        if (s) out.push(escLine(s));
        return;
      }
      if (n.nodeType !== 1) return;
      const tag = n.tagName;
      if (/^H[1-6]$/.test(tag)) {
        const s = inlineNodes(n).replace(/\s*\n\s*/g, ' ').trim();
        if (s) out.push('#'.repeat(Math.min(3, +tag[1])) + ' ' + s);
      } else if (tag === 'UL' || tag === 'OL') {
        let k = 1; const items = [];
        [...n.children].forEach((li) => {
          if (li.tagName !== 'LI') return;
          const s = inlineNodes(li).replace(/\s*\n\s*/g, ' ').trim();
          if (s) items.push((tag === 'OL' ? (k++) + '. ' : '- ') + s);
        });
        if (items.length) out.push(items.join('\n'));
      } else if (tag === 'BLOCKQUOTE') {
        const inner = blocksToMd(n);
        if (inner.trim()) out.push(inner.split('\n').map((l) => (l ? '> ' + l : '>')).join('\n'));
      } else if (tag === 'HR') {
        out.push('---');
      } else if (tag === 'PRE') {
        out.push('```\n' + n.textContent.replace(ZW, '').replace(/\n$/, '') + '\n```');
      } else if (tag === 'DIV' && [...n.children].some((c) => BLOCK_TAGS.has(c.tagName))) {
        const inner = blocksToMd(n);
        if (inner) out.push(inner);
      } else {
        const s = inlineNodes(n).replace(/^\s+|\s+$/g, '');
        if (s) out.push(s.split('\n').map(escLine).join('\n'));
      }
    });
    return out.join('\n\n');
  }
  const htmlToMd = (root) => blocksToMd(root);

  /* ---------- вспомогательное ---------- */
  const textLen = (el) => el.textContent.replace(ZW, '').trim();
  const isEmptyBody = () => !textLen(bodyEl) && !bodyEl.querySelector('hr,li,pre,blockquote');
  const ensureBody = () => {
    if (!bodyEl.innerHTML.trim() || bodyEl.innerHTML === '<br>') bodyEl.innerHTML = '<p><br></p>';
    bodyEl.classList.toggle('is-empty', isEmptyBody());
  };

  function previewOf(md) {
    const clean = md
      .replace(/```[\s\S]*?```/g, ' ')
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
      .replace(/^\s*(?:[#>]+|[-+*]|\d+[.)])\s+/gm, '')
      .replace(/[*_`~\\]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    if (clean.length <= 140) return clean;
    return clean.slice(0, 140).replace(/[\s.,;:!?…]+$/, '') + '…';
  }
  const wordCount = (md) => (md.match(/[\p{L}\p{N}]+/gu) || []).length;

  function fmtDate(ts) {
    const d = new Date(ts), now = new Date(), loc = t('locale');
    if (d.toDateString() === now.toDateString()) return d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
    const opts = d.getFullYear() === now.getFullYear()
      ? { day: 'numeric', month: 'short' } : { day: 'numeric', month: 'short', year: 'numeric' };
    return d.toLocaleDateString(loc, opts);
  }

  /* ---------- фильтрация и сортировка заметок ---------- */
  function baseSectionNotes() {
    if (currentSection === 'archive') return notes.filter((n) => n.status === 'archived');
    if (currentSection === 'trash') return notes.filter((n) => n.status === 'trashed');
    if (currentSection === 'tag' && activeTagId) {
      return notes.filter((n) => n.status === 'active' && n.tagIds.includes(activeTagId));
    }
    return notes.filter((n) => n.status === 'active' && (!quickTagFilter || n.tagIds.includes(quickTagFilter)));
  }

  function sortNotes(arr) {
    const list = [...arr];
    if (settings.sort === 'created') return list.sort((a, b) => b.created - a.created);
    if (settings.sort === 'title') {
      const loc = t('locale');
      return list.sort((a, b) => (a.title || t('list.untitled')).localeCompare(b.title || t('list.untitled'), loc));
    }
    if (settings.sort === 'color') {
      const orderMap = new Map(sortedTags().map((g, idx) => [g.id, idx]));
      const primaryRank = (n) => {
        let best = Infinity;
        n.tagIds.forEach((id) => {
          const r = orderMap.get(id);
          if (r !== undefined && r < best) best = r;
        });
        return best;
      };
      return list.sort((a, b) => {
        const ra = primaryRank(a), rb = primaryRank(b);
        if (ra !== rb) return ra - rb;
        return b.updated - a.updated;
      });
    }
    return list.sort((a, b) => b.updated - a.updated);
  }

  function visibleNotes() {
    const q = searchEl.value.trim().toLowerCase();
    const base = baseSectionNotes().filter((n) => !q || (n.title + ' ' + n.md).toLowerCase().includes(q));
    return sortNotes(base);
  }

  /* ---------- рендер .rail (разделы + закреплённые теги) ---------- */
  function renderRail() {
    $$('[data-nav]', railEl).forEach((b) => b.classList.toggle('is-active', b.dataset.nav === currentSection));
    const trashCount = notes.filter((n) => n.status === 'trashed').length;
    $('#trashDot').hidden = trashCount === 0;

    const pinned = sortedTags().filter((g) => g.pinned);
    const sep = $('#railTagsSep'), wrap = $('#railTags');
    wrap.textContent = '';
    sep.hidden = pinned.length === 0;
    wrap.hidden = pinned.length === 0;

    pinned.forEach((g) => {
      const btn = document.createElement('div');
      btn.setAttribute('role', 'button');
      btn.tabIndex = 0;
      btn.dataset.tagId = g.id;
      btn.className = 'rail-tag' + (currentSection === 'tag' && activeTagId === g.id ? ' is-active' : '');
      const cleanName = g.name.trim();
      const label = cleanName || g.color.toUpperCase();
      btn.title = label;
      btn.setAttribute('aria-label', label);

      const circle = document.createElement('span');
      circle.className = 'rail-tag-circle';
      circle.style.setProperty('--tag-color', validHex(g.color));
      btn.appendChild(circle);

      if (cleanName) {
        const lbl = document.createElement('span');
        lbl.className = 'rail-tag-lbl';
        lbl.textContent = cleanName;
        btn.appendChild(lbl);
      }

      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'rail-tag-more';
      more.setAttribute('aria-label', t('tags.editAria'));
      more.dataset.tagMore = g.id;
      more.innerHTML = '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/></svg>';
      btn.appendChild(more);

      btn.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('[data-tag-more]')) {
          e.preventDefault();
          btn.click();
        }
      });

      wrap.appendChild(btn);
    });
  }

  function renderTagFilters() {
    const show = currentSection === 'notes';
    tagFiltersEl.hidden = !show;
    tagFiltersEl.textContent = '';
    if (!show) return;

    sortedTags().forEach((g) => {
      const b = document.createElement('div');
      b.setAttribute('role', 'button');
      b.tabIndex = 0;
      b.dataset.tfId = g.id;
      const tagTitle = g.name.trim();
      b.className = 'tf-pill' + (quickTagFilter === g.id ? ' is-active' : '') + (teOpenId === g.id ? ' menu-open' : '') + (tagTitle ? '' : ' is-dot-only');
      b.style.setProperty('--tag-color', validHex(g.color));
      const dot = document.createElement('span'); dot.className = 'tag-dot';
      b.appendChild(dot);
      if (tagTitle) {
        const txt = document.createElement('span'); txt.textContent = tagTitle;
        b.appendChild(txt);
      }

      const more = document.createElement('button');
      more.type = 'button';
      more.className = 'tf-more';
      more.setAttribute('aria-label', t('tags.editAria'));
      more.title = t('tags.editAria');
      more.innerHTML = '<svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><circle cx="3.5" cy="8" r="1.25" fill="currentColor"/><circle cx="8" cy="8" r="1.25" fill="currentColor"/><circle cx="12.5" cy="8" r="1.25" fill="currentColor"/></svg>';
      more.addEventListener('click', (e) => {
        e.stopPropagation();
        openTagEditPop(g.id, more);
      });

      b.append(more);

      b.addEventListener('keydown', (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && !e.target.closest('.tf-more')) {
          e.preventDefault();
          b.click();
        }
      });

      let lpTimer = 0, lpFired = false;
      b.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch' || e.target.closest('.tf-more')) return;
        lpFired = false;
        lpTimer = setTimeout(() => {
          lpFired = true;
          haptic(10);
          openTagEditPop(g.id, b);
        }, 450);
      });
      const cancelLp = () => clearTimeout(lpTimer);
      b.addEventListener('pointerup', cancelLp);
      b.addEventListener('pointermove', cancelLp);
      b.addEventListener('pointercancel', cancelLp);

      b.addEventListener('click', () => {
        if (lpFired) { lpFired = false; return; }
        haptic(6);
        quickTagFilter = quickTagFilter === g.id ? null : g.id;
        renderTagFilters();
        renderList(false);
        triggerListFade();
      });
      b.addEventListener('contextmenu', (e) => {
        if (mobile()) return;
        e.preventDefault();
        openTagEditPop(g.id, null, { x: e.clientX, y: e.clientY });
      });

      tagFiltersEl.appendChild(b);
    });

    const add = document.createElement('button');
    add.type = 'button'; add.className = 'tf-add';
    add.setAttribute('aria-label', t('tags.newTagBtn')); add.title = t('tags.newTagBtn');
    add.innerHTML = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    add.addEventListener('click', (e) => {
      e.stopPropagation();
      const maxOrder = tags.reduce((m, g) => Math.max(m, g.order), -1);
      const nextColor = PALETTE[tags.length % PALETTE.length];
      const tg = normalizeTag({ id: uid(), color: nextColor, name: '', pinned: false, order: maxOrder + 1, created: Date.now() }, tags.length);
      tags.push(tg);
      saveTags();
      renderTagFilters();
      haptic(8);
      const pill = tagFiltersEl.querySelector(`.tf-pill[data-tf-id="${CSS.escape(tg.id)}"]`);
      openTagEditPop(tg.id, pill || add);
    });
    tagFiltersEl.appendChild(add);
  }

  function updateSectionHeader() {
    const tg = activeTagId ? tagById(activeTagId) : null;
    if (currentSection === 'tag' && !tg) { currentSection = 'notes'; activeTagId = null; }
    if (currentSection === 'archive') {
      listTitleDot.hidden = true;
      listTitleText.textContent = t('rail.archive');
    } else if (currentSection === 'trash') {
      listTitleDot.hidden = true;
      listTitleText.textContent = t('rail.trash');
    } else if (currentSection === 'tag' && tg) {
      listTitleDot.hidden = false;
      listTitleDot.style.setProperty('--tag-color', validHex(tg.color));
      listTitleText.textContent = tg.name.trim() || tg.color.toUpperCase();
    } else {
      listTitleDot.hidden = true;
      listTitleText.textContent = t('list.title');
    }
  }

  function discardOrCleanPrev(prevId) {
    if (draftNote) {
      draftNote = null;
      return true;
    }
    if (!prevId) return false;
    const prev = notes.find((x) => x.id === prevId);
    if (prev && isNoteEmpty(prev)) {
      notes = notes.filter((x) => x.id !== prevId);
      try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch {}
      return true;
    }
    return false;
  }

  const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function triggerListFade() {
    if (reducedMotion()) return;
    if (listEl) { listEl.classList.remove('list-fade'); void listEl.offsetWidth; listEl.classList.add('list-fade'); }
    if (countEl) { countEl.classList.remove('is-bumped'); void countEl.offsetWidth; countEl.classList.add('is-bumped'); }
  }
  function flipList(renderFn) {
    if (reducedMotion()) { renderFn(); return; }
    const oldTop = new Map();
    $$('.nb-item[data-id]', listEl).forEach((el) => oldTop.set(el.dataset.id, el.getBoundingClientRect().top));
    renderFn();
    $$('.nb-item[data-id]', listEl).forEach((el) => {
      const prev = oldTop.get(el.dataset.id);
      if (prev === undefined) return;
      const dy = prev - el.getBoundingClientRect().top;
      if (Math.abs(dy) < 1) return;
      el.style.transition = 'none';
      el.style.transform = `translateY(${dy}px)`;
      void el.offsetHeight;
      el.style.transition = 'transform 0.28s var(--ease-ios)';
      el.style.transform = '';
      setTimeout(() => { el.style.transition = ''; el.style.transform = ''; }, 300);
    });
  }

  function setSection(sec, tagId = null) {
    if (saveTimer) flush();
    discardOrCleanPrev(activeId);
    currentSection = sec;
    activeTagId = sec === 'tag' ? tagId : null;
    if (sec !== 'notes') quickTagFilter = null;
    exitSelectMode();

    updateSectionHeader();
    renderRail();
    renderTagFilters();
    const vis = visibleNotes();
    if (!vis.some((n) => n.id === activeId)) {
      if (getMode() !== 'normal') setMode('normal');
      activeId = vis[0] ? vis[0].id : null;
      try { activeId ? localStorage.setItem(ACTIVE_KEY, activeId) : localStorage.removeItem(ACTIVE_KEY); } catch {}
    }
    loadActive(true);
    renderList(false);
    triggerListFade();
    if (mobile()) app.dataset.view = 'list';
  }

  if (railEl) {
    railEl.addEventListener('contextmenu', (e) => {
      if (mobile()) return;
      const tagBtn = e.target.closest('.rail-tag[data-tag-id]');
      if (!tagBtn) return;
      e.preventDefault();
      openTagEditPop(tagBtn.dataset.tagId, null, { x: e.clientX, y: e.clientY });
    });
    railEl.addEventListener('click', (e) => {
      if (e.target.closest('#railLogo')) {
        if (getMode() !== 'normal') setMode('normal');
        if (selectMode) exitSelectMode();
        if (searchEl.value) searchEl.value = '';
        quickTagFilter = null;
        setSection('notes');
        listEl.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
        if (mobile() && app.classList.contains('drawer')) setDrawer(false);
        haptic(6);
        return;
      }
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        setSection(navBtn.dataset.nav);
        if (mobile()) setDrawer(false);
        return;
      }
      const tagMore = e.target.closest('[data-tag-more]');
      if (tagMore) {
        e.stopPropagation();
        if (mobile()) setDrawer(false);
        openTagEditPop(tagMore.dataset.tagMore, tagMore);
        return;
      }
      const tagBtn = e.target.closest('.rail-tag[data-tag-id]');
      if (tagBtn) {
        const gid = tagBtn.dataset.tagId;
        if (currentSection === 'tag' && activeTagId === gid) setSection('notes');
        else setSection('tag', gid);
        if (mobile()) setDrawer(false);
        return;
      }
      if (e.target.closest('#keyBtn')) {
        if (mobile()) setDrawer(false);
        showToast(t('toast.keySoon'));
        return;
      }
      if (e.target.closest('#settingsBtn')) {
        if (mobile()) setDrawer(false);
        applySettings(true);
        if (settingsDlg && !settingsDlg.open) {
          settingsDlg.showModal();
          requestAnimationFrame(() => syncAllThumbs(true));
        }
        return;
      }
      if (e.target.closest('#railCollapse')) {
        if (mobile()) { setDrawer(false); return; }
        settings.rail = false; saveSettings(); applyRail();
      }
    });
  }

  /* ---------- список заметок и массовый выбор ---------- */
  function createNoteItemEl(n, animate, animIdx) {
    const li = document.createElement('li');
    const isSel = selectedIds.has(n.id);
    const primaryTag = n.tagIds.map(tagById).find(Boolean);
    li.className = 'nb-item' +
      (n.id === activeId ? ' active' : '') +
      (isSel ? ' is-selected' : '') +
      (primaryTag ? ' has-accent' : '') +
      (animate ? ' enter' : '');
    if (primaryTag) li.style.setProperty('--item-color', validHex(primaryTag.color));
    if (animate) li.style.setProperty('--i', String(Math.min(animIdx, 12)));
    li.dataset.id = n.id;
    li.tabIndex = 0;
    li.setAttribute('role', 'button');

    const chkWrap = document.createElement('div');
    chkWrap.className = 'nb-chk-wrap';
    const chk = document.createElement('button');
    chk.type = 'button'; chk.className = 'nb-chk' + (selectedIds.has(n.id) ? ' is-checked' : ''); chk.dataset.chk = n.id;
    chk.setAttribute('aria-label', t('list.select'));
    chkWrap.appendChild(chk);

    if (!mobile()) li.draggable = true;

    const bodyWrap = document.createElement('div');
    bodyWrap.className = 'nb-body';

    const meta = document.createElement('div');
    meta.className = 'nb-meta';
    if (n.pinned && n.status === 'active') {
      const pinIco = document.createElement('span');
      pinIco.className = 'nb-pin-ico';
      pinIco.innerHTML = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 17v5M8 4h8l-1 6 3 3v2H6v-2l3-3z"/></svg>';
      meta.appendChild(pinIco);
    }
    const dt = document.createElement('span');
    dt.textContent = n.status === 'trashed' && n.trashedAt
      ? t('list.deletedOn', { date: fmtDate(n.trashedAt) })
      : fmtDate(n.updated);
    meta.appendChild(dt);

    const name = document.createElement('div');
    name.className = 'nb-name' + (n.title.trim() ? '' : ' is-untitled');
    name.textContent = n.title.trim() || t('list.untitled');

    const prev = document.createElement('div');
    prev.className = 'nb-prev';
    prev.textContent = previewOf(n.md) || t('list.emptyNote');

    bodyWrap.append(meta, name, prev);

    const noteTags = n.tagIds.map(tagById).filter(Boolean);
    if (noteTags.length) {
      const tgWrap = document.createElement('div');
      tgWrap.className = 'nb-tags';
      noteTags.forEach((g) => {
        const chip = document.createElement('span');
        const cleanTag = g.name.trim();
        chip.className = 'nb-tag-chip' + (cleanTag ? '' : ' is-dot-only');
        chip.style.setProperty('--tag-color', validHex(g.color));
        const dot = document.createElement('span'); dot.className = 'tag-dot';
        chip.appendChild(dot);
        if (cleanTag) {
          const lbl = document.createElement('span'); lbl.textContent = cleanTag;
          chip.appendChild(lbl);
        }
        tgWrap.appendChild(chip);
      });
      bodyWrap.appendChild(tgWrap);
    }

    li.append(chkWrap, bodyWrap);

    const more = document.createElement('button');
    more.type = 'button'; more.className = 'nb-more'; more.dataset.more = n.id;
    more.setAttribute('aria-label', t('more.aria')); more.title = t('more.aria');
    more.setAttribute('aria-haspopup', 'menu');
    more.innerHTML = '<svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/></svg>';
    li.appendChild(more);
    return li;
  }

  function renderList(animate = false) {
    const shouldAnimate = animate === true;
    const base = baseSectionNotes();
    const arr = visibleNotes();
    countEl.textContent = String(base.length);
    emptyTrashBtn.hidden = !(currentSection === 'trash' && base.length > 0);
    if (newBtn2) newBtn2.hidden = currentSection === 'trash' || selectMode;
    listEl.textContent = '';

    if (!arr.length) {
      if (base.length) {
        const li = document.createElement('li');
        li.className = 'nb-none';
        li.textContent = t('list.none');
        listEl.appendChild(li);
      }
      updateBulkUI();
      return;
    }

    const appendGroupHeader = (title, cntVal, dotColor) => {
      const gh = document.createElement('li');
      gh.className = 'nb-group';
      if (dotColor) {
        const dot = document.createElement('span'); dot.className = 'tag-dot';
        dot.style.setProperty('--tag-color', validHex(dotColor));
        gh.appendChild(dot);
      }
      const lbl = document.createElement('span'); lbl.textContent = title;
      const cnt = document.createElement('span'); cnt.className = 'nb-group-cnt'; cnt.textContent = String(cntVal);
      gh.append(lbl, cnt);
      listEl.appendChild(gh);
    };

    const pinnedArr = (currentSection === 'notes' || currentSection === 'tag') ? arr.filter((n) => n.pinned) : [];
    const regularArr = (currentSection === 'notes' || currentSection === 'tag') ? arr.filter((n) => !n.pinned) : arr;
    let idx = 0;

    if (pinnedArr.length) {
      appendGroupHeader(t('pin.group'), pinnedArr.length);
      pinnedArr.forEach((n) => listEl.appendChild(createNoteItemEl(n, shouldAnimate, idx++)));
    }

    if (settings.sort === 'color') {
      const orderMap = new Map(sortedTags().map((g, gIdx) => [g.id, gIdx]));
      const groups = new Map();
      regularArr.forEach((n) => {
        let bestId = '__none__', bestRank = Infinity;
        n.tagIds.forEach((id) => {
          const r = orderMap.get(id);
          if (r !== undefined && r < bestRank) { bestRank = r; bestId = id; }
        });
        if (!groups.has(bestId)) groups.set(bestId, []);
        groups.get(bestId).push(n);
      });
      groups.forEach((items, gid) => {
        if (gid === '__none__') {
          appendGroupHeader(t('tags.noColor'), items.length);
        } else {
          const tg = tagById(gid);
          appendGroupHeader(tg.name.trim() || tg.color.toUpperCase(), items.length, tg.color);
        }
        items.forEach((n) => listEl.appendChild(createNoteItemEl(n, shouldAnimate, idx++)));
      });
    } else {
      if (pinnedArr.length && regularArr.length) {
        appendGroupHeader(t('pin.others'), regularArr.length);
      }
      regularArr.forEach((n) => listEl.appendChild(createNoteItemEl(n, shouldAnimate, idx++)));
    }
    updateBulkUI();
  }

  /* ---------- массовый выбор: логика, Shift+Click, Select All ---------- */
  function enterSelectMode() {
    if (selectMode) return;
    selectMode = true;
    nbListEl.classList.add('select-mode');
    selectModeBtn.setAttribute('aria-pressed', 'true');
    if (newBtn2) newBtn2.hidden = true;
    updateBulkUI();
  }
  function exitSelectMode() {
    selectMode = false;
    selectedIds.clear();
    lastCheckedId = null;
    nbListEl.classList.remove('select-mode');
    selectModeBtn.setAttribute('aria-pressed', 'false');
    if (newBtn2) newBtn2.hidden = currentSection === 'trash';
    bulkBar.hidden = true;
    $$('.nb-item.is-selected', listEl).forEach((el) => el.classList.remove('is-selected'));
  }

  function toggleSelection(id, shiftKey) {
    const vis = visibleNotes().map((n) => n.id);
    if (shiftKey && lastCheckedId && vis.includes(lastCheckedId) && vis.includes(id)) {
      const a = vis.indexOf(lastCheckedId), b = vis.indexOf(id);
      const [lo, hi] = a < b ? [a, b] : [b, a];
      const targetState = !selectedIds.has(id);
      for (let i = lo; i <= hi; i++) {
        if (targetState) selectedIds.add(vis[i]); else selectedIds.delete(vis[i]);
      }
    } else {
      if (selectedIds.has(id)) selectedIds.delete(id); else selectedIds.add(id);
    }
    lastCheckedId = id;
    haptic(6);
    $$('.nb-item', listEl).forEach((el) => el.classList.toggle('is-selected', selectedIds.has(el.dataset.id)));
    updateBulkUI();
  }

  function updateBulkUI() {
    if (!selectMode) { bulkBar.hidden = true; return; }
    bulkBar.hidden = false;
    const visIds = visibleNotes().map((n) => n.id);
    const visSel = visIds.filter((id) => selectedIds.has(id)).length;
    bulkAll.indeterminate = visSel > 0 && visSel < visIds.length;
    bulkAll.checked = visIds.length > 0 && visSel === visIds.length;
    bulkCount.textContent = t('bulk.selected', { n: visSel });

    bulkActions.textContent = '';
    const mkBtn = (label, act, cls = 'btn-soft') => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = `btn ${cls} btn-sm`;
      b.textContent = label;
      b.disabled = visSel === 0;
      b.addEventListener('click', () => handleBulkAction(act, b));
      return b;
    };

    if (currentSection === 'trash') {
      bulkActions.append(mkBtn(t('bulk.restore'), 'restore', 'btn-primary'), mkBtn(t('bulk.purge'), 'purge'));
    } else if (currentSection === 'archive') {
      bulkActions.append(mkBtn(t('bulk.unarchive'), 'unarchive'), mkBtn(t('bulk.tag'), 'tag'), mkBtn(t('bulk.trash'), 'trash'));
    } else {
      const visSelNotes = visIds.filter((id) => selectedIds.has(id)).map(byId).filter(Boolean);
      const allPinned = visSelNotes.length > 0 && visSelNotes.every((n) => n.pinned);
      bulkActions.append(
        mkBtn(t(allPinned ? 'bulk.unpin' : 'bulk.pin'), allPinned ? 'unpin' : 'pin'),
        mkBtn(t('bulk.tag'), 'tag'),
        mkBtn(t('bulk.archive'), 'archive'),
        mkBtn(t('bulk.trash'), 'trash')
      );
    }
  }

  selectModeBtn.addEventListener('click', () => {
    haptic(8);
    if (selectMode) exitSelectMode(); else enterSelectMode();
  });
  $('#bulkDone').addEventListener('click', exitSelectMode);
  bulkAll.addEventListener('change', () => {
    const visIds = visibleNotes().map((n) => n.id);
    if (bulkAll.checked) visIds.forEach((id) => selectedIds.add(id));
    else visIds.forEach((id) => selectedIds.delete(id));
    haptic(6);
    $$('.nb-item', listEl).forEach((el) => el.classList.toggle('is-selected', selectedIds.has(el.dataset.id)));
    updateBulkUI();
  });

  let nearCard = null;
  const clearNear = () => {
    if (nearCard) { nearCard.classList.remove('chk-near'); nearCard = null; }
  };
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    listEl.addEventListener('pointermove', (e) => {
      if (selectMode) { clearNear(); return; }
      const item = e.target.closest('.nb-item');
      if (!item) { clearNear(); return; }
      if (nearCard && nearCard !== item) clearNear();
      const rect = item.getBoundingClientRect();
      const x0 = rect.left + 14;
      const y0 = rect.top + rect.height / 2;
      const dx = e.clientX - rect.left;
      const dist = Math.hypot(e.clientX - x0, e.clientY - y0);
      if (nearCard === item) {
        if (dist > 64 && dx > 56) clearNear();
      } else if (dist <= 44 || dx <= 38) {
        item.classList.add('chk-near');
        nearCard = item;
      }
    });
    listEl.addEventListener('pointerleave', clearNear);
  }

  listEl.addEventListener('click', (e) => {
    const chk = e.target.closest('[data-chk]');
    if (chk) {
      e.stopPropagation();
      clearNear();
      if (!selectMode) enterSelectMode();
      toggleSelection(chk.dataset.chk, e.shiftKey);
      return;
    }
    const more = e.target.closest('[data-more]');
    if (more) { e.stopPropagation(); openMoreMenu({ noteId: more.dataset.more, source: 'list', anchorEl: more }); return; }
    const li = e.target.closest('.nb-item');
    if (!li) return;
    if (selectMode) { toggleSelection(li.dataset.id, e.shiftKey); return; }
    select(li.dataset.id);
  });

  listEl.addEventListener('contextmenu', (e) => {
    if (mobile() || selectMode) return;
    const li = e.target.closest('.nb-item');
    if (!li) return;
    e.preventDefault();
    openMoreMenu({ noteId: li.dataset.id, source: 'list', point: { x: e.clientX, y: e.clientY } });
  });

  listEl.addEventListener('keydown', (e) => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('nb-item')) {
      e.preventDefault();
      if (selectMode) toggleSelection(e.target.dataset.id, e.shiftKey);
      else select(e.target.dataset.id);
    }
  });

  searchEl.addEventListener('input', () => { renderList(false); triggerListFade(); });
  searchEl.addEventListener('dragover', (e) => {
    const types = e.dataTransfer && e.dataTransfer.types ? [...e.dataTransfer.types] : [];
    if (dragNoteIds.length || types.includes(DND_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'none';
    }
  });

  /* ---------- сортировка ---------- */
  const toggleSortMenu = (show) => {
    setOpen(sortMenu, show);
    sortBtn.setAttribute('aria-expanded', String(show));
  };
  sortBtn.addEventListener('click', (e) => { e.stopPropagation(); toggleSortMenu(!isOpen(sortMenu)); });
  sortMenu.addEventListener('click', (e) => {
    const b = e.target.closest('[data-sort]');
    if (!b) return;
    settings.sort = b.dataset.sort;
    saveSettings();
    applySettings();
    toggleSortMenu(false);
    flipList(() => renderList(false));
  });
  document.addEventListener('click', (e) => {
    if (isOpen(sortMenu) && !sortMenu.contains(e.target) && !e.target.closest('#sortBtn')) toggleSortMenu(false);
  });

  /* ---------- Архив, Корзина, Undo и удаление навсегда ---------- */
  async function collapseItems(ids) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const els = ids.map((id) => listEl.querySelector(`.nb-item[data-id="${CSS.escape(id)}"]`)).filter(Boolean);
    if (!els.length) return;
    els.forEach((el) => { el.style.maxHeight = el.offsetHeight + 'px'; });
    void listEl.offsetHeight;
    els.forEach((el) => el.classList.add('leaving'));
    await new Promise((r) => setTimeout(r, 180));
  }

  async function moveNotesStatus(ids, targetStatus, opts = {}) {
    const targets = ids.map(byId).filter(Boolean);
    if (!targets.length) return;

    // Снимок состояния для Undo (сохраняет и pinned)
    const snapshot = targets.map((n) => ({
      id: n.id, status: n.status, archivedAt: n.archivedAt, trashedAt: n.trashedAt, pinned: n.pinned,
    }));
    const prevActive = activeId;

    await collapseItems(targets.map((n) => n.id));

    const now = Date.now();
    targets.forEach((n) => {
      n.status = targetStatus;
      if (targetStatus === 'archived') { n.archivedAt = now; n.trashedAt = null; n.pinned = false; }
      else if (targetStatus === 'trashed') { n.trashedAt = now; n.pinned = false; }
      else { n.archivedAt = null; n.trashedAt = null; }
    });

    if (selectMode) exitSelectMode();
    flush();

    const vis = visibleNotes();
    if (!vis.some((n) => n.id === activeId)) {
      if (getMode() !== 'normal') setMode('normal');
      activeId = vis[0] ? vis[0].id : null;
      try { activeId ? localStorage.setItem(ACTIVE_KEY, activeId) : localStorage.removeItem(ACTIVE_KEY); } catch {}
      loadActive(true);
      if (mobile() && !activeId) app.dataset.view = 'list';
    } else {
      loadActive(false);
    }
    renderRail();
    renderList();
    haptic();

    const cnt = targets.length;
    let msg = '';
    if (targetStatus === 'trashed') msg = cnt > 1 ? t('toast.trashedMany', { n: cnt }) : t('toast.trashed');
    else if (targetStatus === 'archived') msg = cnt > 1 ? t('toast.archivedMany', { n: cnt }) : t('toast.archived');
    else if (opts.from === 'trash') msg = cnt > 1 ? t('toast.restoredMany', { n: cnt }) : t('toast.restored');
    else msg = t('toast.unarchived');

    showToast(msg, () => {
      snapshot.forEach((s) => {
        const n = byId(s.id);
        if (!n) return;
        n.status = s.status;
        n.archivedAt = s.archivedAt;
        n.trashedAt = s.trashedAt;
        n.pinned = !!s.pinned;
      });
      if (prevActive && byId(prevActive)) {
        activeId = prevActive;
        try { localStorage.setItem(ACTIVE_KEY, activeId); } catch {}
      }
      flush();
      renderRail();
      loadActive(true);
      renderList(true);
      showToast(t('toast.undone'));
    });
  }

  async function purgeNotes(ids) {
    const targets = ids.map(byId).filter(Boolean);
    if (!targets.length) return;
    const ok = await confirmAsk(targets.length === 1
      ? { title: t('confirm.purgeOneTitle'), text: t('confirm.purgeOneText', { title: targets[0].title.trim() || t('list.untitled') }), ok: t('confirm.ok') }
      : { title: t('confirm.purgeManyTitle', { n: targets.length }), text: t('confirm.purgeManyText'), ok: t('confirm.ok') });
    if (!ok) return;

    await collapseItems(targets.map((n) => n.id));
    const dropSet = new Set(targets.map((n) => n.id));
    notes = notes.filter((n) => !dropSet.has(n.id));
    if (selectMode) exitSelectMode();
    flush();

    const vis = visibleNotes();
    if (!vis.some((n) => n.id === activeId)) {
      if (getMode() !== 'normal') setMode('normal');
      activeId = vis[0] ? vis[0].id : null;
      try { activeId ? localStorage.setItem(ACTIVE_KEY, activeId) : localStorage.removeItem(ACTIVE_KEY); } catch {}
      loadActive(true);
      if (mobile()) app.dataset.view = 'list';
    }
    renderRail();
    renderList();
    haptic();
    showToast(t('toast.purged'));
  }

  emptyTrashBtn.addEventListener('click', async () => {
    const trashed = notes.filter((n) => n.status === 'trashed');
    if (!trashed.length) return;
    const ok = await confirmAsk({
      title: t('confirm.emptyTrashTitle'),
      text: t('confirm.emptyTrashText', { n: trashed.length }),
      ok: t('confirm.ok'),
    });
    if (!ok) return;
    notes = notes.filter((n) => n.status !== 'trashed');
    if (selectMode) exitSelectMode();
    flush();
    if (!active()) { activeId = null; loadActive(); }
    renderRail();
    renderList();
    haptic();
    showToast(t('toast.trashEmptied'));
  });

  function handleBulkAction(act, btnEl) {
    const visSet = new Set(visibleNotes().map((n) => n.id));
    const ids = [...selectedIds].filter((id) => visSet.has(id));
    if (!ids.length) return;
    if (act === 'tag') { openTagPicker(btnEl, ids); return; }
    if (act === 'pin' || act === 'unpin') { togglePinNotes(ids, act === 'pin'); return; }
    if (act === 'archive') moveNotesStatus(ids, 'archived');
    else if (act === 'unarchive') moveNotesStatus(ids, 'active', { from: 'archive' });
    else if (act === 'trash') moveNotesStatus(ids, 'trashed');
    else if (act === 'restore') moveNotesStatus(ids, 'active', { from: 'trash' });
    else if (act === 'purge') purgeNotes(ids);
  }

  /* ---------- редактор: загрузка, статус, теги заметки ---------- */
  const state = { src: false };

  function updateMeta(n) {
    const w = wordCount(n.md);
    crumbEl.textContent = n.title.trim() || t('list.untitled');
    statsEl.textContent = t('stats.words', { n: w, wordForm: plural(w, t('wordForms')) }) + ' · ' +
      t('stats.edited', { date: fmtDate(n.updated) });
  }

  function renderNoteTags(n) {
    noteTagsEl.textContent = '';
    if (!n) { noteTagsEl.hidden = true; return; }
    noteTagsEl.hidden = false;
    const isTrashed = n.status === 'trashed';

    n.tagIds.map(tagById).filter(Boolean).forEach((g) => {
      const pill = document.createElement('span');
      pill.className = 'note-tag-pill';
      pill.style.setProperty('--tag-color', validHex(g.color));
      const dot = document.createElement('span'); dot.className = 'tag-dot';
      const lbl = document.createElement('span'); lbl.textContent = g.name.trim() || g.color.toUpperCase();
      pill.append(dot, lbl);
      if (!isTrashed) {
        const x = document.createElement('button');
        x.type = 'button'; x.className = 'note-tag-x'; x.textContent = '×';
        x.setAttribute('aria-label', t('tags.removeAria'));
        x.addEventListener('click', () => {
          n.tagIds = n.tagIds.filter((id) => id !== g.id);
          n.updated = Date.now();
          flush();
          renderNoteTags(n);
          renderList();
        });
        pill.appendChild(x);
      }
      noteTagsEl.appendChild(pill);
    });

    if (!isTrashed) {
      const add = document.createElement('button');
      add.type = 'button'; add.className = 'note-tag-add'; add.id = 'addTagBtn';
      add.textContent = t('tags.addBtn');
      add.addEventListener('click', (e) => {
        e.stopPropagation();
        openTagPicker(add, [n.id]);
      });
      noteTagsEl.appendChild(add);
    }
  }

  function renderBanner(n) {
    bannerBtns.textContent = '';
    if (!n || n.status === 'active') { statusBanner.hidden = true; return; }
    statusBanner.hidden = false;
    if (n.status === 'archived') {
      bannerText.textContent = t('banner.archived');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn btn-soft btn-sm'; b.textContent = t('banner.unarchive');
      b.addEventListener('click', () => moveNotesStatus([n.id], 'active', { from: 'archive' }));
      bannerBtns.appendChild(b);
    } else if (n.status === 'trashed') {
      bannerText.textContent = t('banner.trashed');
      const r = document.createElement('button');
      r.type = 'button'; r.className = 'btn btn-primary btn-sm'; r.textContent = t('banner.restore');
      r.addEventListener('click', () => moveNotesStatus([n.id], 'active', { from: 'trash' }));
      const p = document.createElement('button');
      p.type = 'button'; p.className = 'btn btn-soft btn-sm'; p.textContent = t('banner.purge');
      p.addEventListener('click', () => purgeNotes([n.id]));
      bannerBtns.append(r, p);
    }
  }

  function renderEmptyState() {
    const et = $('#emptyTitle'), ep = $('#emptyText'), eb = $('#emptyNew');
    if (currentSection === 'archive') {
      et.textContent = t('empty.archTitle'); ep.textContent = t('empty.archText'); eb.hidden = true;
    } else if (currentSection === 'trash') {
      et.textContent = t('empty.trashTitle'); ep.textContent = t('empty.trashText'); eb.hidden = true;
    } else if (currentSection === 'tag') {
      et.textContent = t('empty.tagTitle'); ep.textContent = t('empty.tagText'); eb.hidden = false;
    } else {
      et.textContent = t('empty.title'); ep.textContent = t('empty.text'); eb.hidden = false;
    }
  }

  function loadActive(animate = false) {
    const n = active();
    edMain.hidden = !n;
    edEmpty.hidden = !!n;
    if (saveEl) saveEl.hidden = !n || n === draftNote;
    if (!n) {
      crumbEl.textContent = '';
      renderEmptyState();
      return;
    }
    if (focusBtn) focusBtn.hidden = n.status === 'trashed';
    const ro = n.status === 'trashed' || getMode() === 'read';
    titleEl.value = n.title;
    titleEl.readOnly = ro;
    bodyEl.contentEditable = ro ? 'false' : 'true';
    srcEl.readOnly = ro;
    updateReadMeta(n);

    if (state.src) srcEl.value = n.md;
    else { bodyEl.innerHTML = mdToHtml(n.md) || '<p><br></p>'; ensureBody(); }
    renderBanner(n);
    renderNoteTags(n);
    updateMeta(n);
    edScroll.scrollTop = 0;
    if (animate === true) {
      const doc = $('.ed-doc');
      if (doc) { doc.classList.remove('doc-switch'); void doc.offsetWidth; doc.classList.add('doc-switch'); }
    }
  }

  function select(id, opts = {}) {
    if (saveTimer) flush();
    const changed = activeId !== id;
    if (changed) {
      discardOrCleanPrev(activeId);
      if (getMode() !== 'normal') setMode('normal');
    }
    activeId = id;
    try { localStorage.setItem(ACTIVE_KEY, id); } catch {}
    loadActive(changed);
    renderList();
    if (mobile()) { app.dataset.view = 'editor'; app.classList.remove('drawer'); $('#scrim').hidden = true; }
    if (!opts.keepScroll) {
      const el = listEl.querySelector(`.nb-item[data-id="${CSS.escape(id)}"]`);
      if (el) el.scrollIntoView({ block: 'nearest' });
    }
  }

  function updateListAfterEdit(n) {
    const visIds = visibleNotes().map((x) => x.id);
    const domIds = $$('.nb-item', listEl).map((el) => el.dataset.id);
    const sameOrder = visIds.length === domIds.length && visIds.every((id, i) => id === domIds[i]);
    if (sameOrder) {
      const card = listEl.querySelector(`.nb-item[data-id="${CSS.escape(n.id)}"]`);
      if (card) {
        const meta = $('.nb-meta', card);
        const name = $('.nb-name', card);
        const prev = $('.nb-prev', card);
        if (meta) meta.textContent = fmtDate(n.updated);
        if (name) {
          name.textContent = n.title.trim() || t('list.untitled');
          name.classList.toggle('is-untitled', !n.title.trim());
        }
        if (prev) prev.textContent = previewOf(n.md) || t('list.emptyNote');
        return;
      }
    }
    renderList(false);
  }

  let editRaf = 0;
  function onEdit() {
    const n = active();
    if (!n || n.status === 'trashed') return;
    n.title = titleEl.value;
    n.md = state.src ? srcEl.value : htmlToMd(bodyEl);
    n.updated = Date.now();
    if (!state.src) ensureBody();
    updateMeta(n);
    if (n === draftNote) {
      if (isNoteEmpty(draftNote)) return;
      const now = Date.now();
      draftNote.created = now;
      draftNote.updated = now;
      notes.unshift(draftNote);
      const materialized = draftNote;
      draftNote = null;
      activeId = materialized.id;
      try { localStorage.setItem(ACTIVE_KEY, activeId); } catch {}
      if (saveEl) {
        saveEl.hidden = false;
        saveEl.classList.add('is-saving');
      }
      flush();
      renderList(false);
      if (!reducedMotion()) {
        const createdEl = listEl.querySelector(`.nb-item[data-id="${CSS.escape(materialized.id)}"]`);
        if (createdEl) createdEl.classList.add('is-new');
      }
      return;
    }
    markDirty();
    cancelAnimationFrame(editRaf);
    editRaf = requestAnimationFrame(() => updateListAfterEdit(n));
  }

  /* ---------- ленивое создание черновика заметки ---------- */
  function newNote() {
    if (draftNote && isNoteEmpty(draftNote)) {
      if (mobile()) { app.dataset.view = 'editor'; app.classList.remove('drawer'); $('#scrim').hidden = true; }
      setTimeout(() => titleEl.focus(), 30);
      return;
    }
    if (saveTimer) flush();
    if (discardOrCleanPrev(activeId)) renderList(false);

    const inheritedTag = (currentSection === 'tag' && activeTagId && tagById(activeTagId))
      ? activeTagId
      : (currentSection === 'notes' && quickTagFilter && tagById(quickTagFilter))
        ? quickTagFilter
        : null;

    if (currentSection === 'archive' || currentSection === 'trash') {
      currentSection = 'notes';
      activeTagId = null;
      listTitleDot.hidden = true;
      listTitleText.textContent = t('list.title');
      renderRail();
      renderTagFilters();
    }
    exitSelectMode();

    const now = Date.now();
    draftNote = normalizeNote({
      id: uid(), title: '', md: '', created: now, updated: now,
      status: 'active', tagIds: inheritedTag ? [inheritedTag] : [],
    });
    activeId = draftNote.id;
    searchEl.value = '';
    loadActive(true);
    renderList(false);
    haptic(8);
    if (mobile()) { app.dataset.view = 'editor'; app.classList.remove('drawer'); $('#scrim').hidden = true; }
    setTimeout(() => titleEl.focus(), 30);
  }
  if (newBtn2) newBtn2.addEventListener('click', newNote);
  if ($('#emptyNew')) $('#emptyNew').addEventListener('click', newNote);

  edMoreBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const n = active(); if (!n) return;
    openMoreMenu({ noteId: n.id, source: 'editor', anchorEl: edMoreBtn });
  });

  /* ---------- поповер выбора тегов (#tagPicker) ---------- */
  let pickerTargetIds = [];
  let tpColor = PALETTE[5];

  function renderPickerDots() {
    tpDots.textContent = '';
    PALETTE.slice(0, 8).forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'tp-dot-btn' + (c === tpColor ? ' is-picked' : '');
      b.style.setProperty('--tag-color', c);
      b.addEventListener('click', () => { tpColor = c; renderPickerDots(); });
      tpDots.appendChild(b);
    });
  }

  function renderPickerList() {
    tpList.textContent = '';
    const all = sortedTags();
    if (!all.length) {
      const p = document.createElement('p');
      p.className = 'tp-empty';
      p.textContent = t('tags.emptyPicker');
      tpList.appendChild(p);
      return;
    }
    const targets = pickerTargetIds.map(byId).filter(Boolean);
    all.forEach((g) => {
      const hasAll = targets.length > 0 && targets.every((n) => n.tagIds.includes(g.id));
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tp-item';
      b.setAttribute('aria-checked', String(hasAll));
      const dot = document.createElement('span'); dot.className = 'tag-dot';
      dot.style.setProperty('--tag-color', validHex(g.color));
      const name = document.createElement('span'); name.className = 'tp-item-name';
      name.textContent = g.name.trim() || g.color.toUpperCase();
      const chk = document.createElement('span'); chk.className = 'tp-item-chk'; chk.textContent = '✓';
      b.append(dot, name, chk);
      b.addEventListener('click', () => {
        haptic(6);
        const nextAdd = !hasAll;
        targets.forEach((n) => {
          if (nextAdd) { if (!n.tagIds.includes(g.id)) n.tagIds.push(g.id); }
          else n.tagIds = n.tagIds.filter((id) => id !== g.id);
          n.updated = Date.now();
        });
        flush();
        renderPickerList();
        const cur = active(); if (cur) renderNoteTags(cur);
        renderList();
      });
      tpList.appendChild(b);
    });
  }

  function openTagPicker(anchorEl, noteIds) {
    pickerTargetIds = noteIds;
    $('#tpTitle').textContent = noteIds.length > 1 ? t('tags.pickBulkTitle', { n: noteIds.length }) : t('tags.pickTitle');
    renderPickerList();
    renderPickerDots();
    setOpen(tagPicker, true);
    if (mobile()) setOpen(moreScrim, true);
    else if (anchorEl) {
      const r = anchorEl.getBoundingClientRect();
      const pw = tagPicker.offsetWidth || 280, ph = tagPicker.offsetHeight || 260;
      const left = Math.min(innerWidth - pw - 12, Math.max(12, r.left));
      const top = (r.bottom + ph + 16 < innerHeight) ? r.bottom + 8 : Math.max(12, r.top - ph - 8);
      tagPicker.style.left = left + 'px';
      tagPicker.style.top = top + 'px';
    }
  }
  const closeTagPicker = () => {
    setOpen(tagPicker, false);
    if (!isOpen(moreMenu) && !isOpen(tagEditPop)) setOpen(moreScrim, false);
  };
  $('#tpClose').addEventListener('click', closeTagPicker);
  document.addEventListener('click', (e) => {
    if (isOpen(tagPicker) && !tagPicker.contains(e.target) && !e.target.closest('#addTagBtn') && !e.target.closest('.bulk-actions')) {
      closeTagPicker();
    }
  });

  $('#tpQuick').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#tpName').value.trim();
    const maxOrder = tags.reduce((m, g) => Math.max(m, g.order), -1);
    const tg = normalizeTag({ id: uid(), color: tpColor, name, pinned: false, order: maxOrder + 1, created: Date.now() }, tags.length);
    tags.push(tg);
    pickerTargetIds.map(byId).filter(Boolean).forEach((n) => {
      if (!n.tagIds.includes(tg.id)) n.tagIds.push(tg.id);
      n.updated = Date.now();
    });
    $('#tpName').value = '';
    saveTags(); flush();
    renderPickerList();
    renderRail(); renderTagFilters();
    const cur = active(); if (cur) renderNoteTags(cur);
    renderList();
    haptic(8);
  });

  /* ---------- поповер редактирования тега (#tagEditPop) ---------- */
  let teOpenId = null;

  function syncTagEditColors(hex) {
    const c = validHex(hex);
    $('#teColorNative').value = c;
    $('#teHex').value = c.toUpperCase();
    $('#teSwatch').style.background = c;
    $$('.tm-pal-btn', $('#tePalette')).forEach((b) => b.setAttribute('aria-checked', String(b.dataset.color === c)));
  }

  function renderTePalette(activeColor) {
    const pal = $('#tePalette');
    pal.textContent = '';
    PALETTE.forEach((c) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tm-pal-btn'; b.dataset.color = c;
      b.style.setProperty('--tag-color', c);
      b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', String(c === validHex(activeColor)));
      b.setAttribute('aria-label', c);
      b.addEventListener('click', () => {
        const g = tagById(teOpenId); if (!g) return;
        g.color = c;
        syncTagEditColors(c);
        refreshTagUI();
        haptic(6);
      });
      pal.appendChild(b);
    });
  }

  function refreshTagUI() {
    saveTags();
    renderRail();
    renderTagFilters();
    updateSectionHeader();
    const cur = active(); if (cur) renderNoteTags(cur);
    renderList(false);
  }

  function openTagEditPop(tagId, anchorEl, point) {
    const g = tagById(tagId); if (!g || !tagEditPop) return;
    closeMoreMenu(false);
    closeTagPicker();
    toggleSortMenu(false);

    teOpenId = tagId;
    $('#teName').value = g.name;
    renderTePalette(g.color);
    syncTagEditColors(g.color);
    $('#tePinned').checked = !!g.pinned;

    $$('.tf-pill.menu-open', tagFiltersEl).forEach((el) => el.classList.remove('menu-open'));
    const pill = tagFiltersEl.querySelector(`.tf-pill[data-tf-id="${CSS.escape(tagId)}"]`);
    if (pill) pill.classList.add('menu-open');

    setOpen(tagEditPop, true);
    if (mobile()) {
      setOpen(moreScrim, true);
    } else {
      const pw = tagEditPop.offsetWidth || 296, ph = tagEditPop.offsetHeight || 290;
      let left = 12, top = 12;
      if (point) {
        left = Math.min(innerWidth - pw - 12, Math.max(12, point.x));
        top = (point.y + ph + 12 <= innerHeight) ? point.y : Math.max(12, point.y - ph);
      } else if (anchorEl) {
        const r = anchorEl.getBoundingClientRect();
        left = Math.min(innerWidth - pw - 12, Math.max(12, r.left));
        top = (r.bottom + ph + 12 <= innerHeight) ? r.bottom + 8 : Math.max(12, r.top - ph - 8);
      }
      tagEditPop.style.left = left + 'px';
      tagEditPop.style.top = top + 'px';
      setTimeout(() => { $('#teName').focus(); $('#teName').select(); }, 20);
    }
  }

  function closeTagEditPop() {
    if (!isOpen(tagEditPop)) return;
    setOpen(tagEditPop, false);
    teOpenId = null;
    $$('.tf-pill.menu-open', tagFiltersEl).forEach((el) => el.classList.remove('menu-open'));
    if (!isOpen(moreMenu) && !isOpen(tagPicker)) setOpen(moreScrim, false);
  }

  $('#teName').addEventListener('input', (e) => {
    const g = tagById(teOpenId); if (!g) return;
    g.name = e.target.value.slice(0, 32);
    refreshTagUI();
  });
  $('#teForm').addEventListener('submit', (e) => { e.preventDefault(); closeTagEditPop(); });
  $('#teColorNative').addEventListener('input', (e) => {
    const g = tagById(teOpenId); if (!g) return;
    g.color = validHex(e.target.value);
    syncTagEditColors(g.color);
    refreshTagUI();
  });
  $('#teHex').addEventListener('input', (e) => {
    const v = e.target.value.trim();
    if (!HEX_RE.test(v)) return;
    const g = tagById(teOpenId); if (!g) return;
    g.color = validHex(v);
    syncTagEditColors(g.color);
    refreshTagUI();
  });
  $('#tePinned').addEventListener('change', (e) => {
    const g = tagById(teOpenId); if (!g) return;
    g.pinned = e.target.checked;
    saveTags();
    renderRail();
    haptic(6);
  });
  $('#teDelete').addEventListener('click', async () => {
    const gid = teOpenId;
    const g = tagById(gid); if (!g) return;
    closeTagEditPop();
    const used = notes.filter((n) => n.tagIds.includes(gid)).length;
    if (used > 0) {
      const ok = await confirmAsk({
        title: t('tags.delTitle'),
        text: t('tags.delText', { name: g.name.trim() || g.color.toUpperCase(), n: used }),
        ok: t('confirm.ok'),
      });
      if (!ok) return;
    }
    tags = tags.filter((x) => x.id !== gid);
    notes.forEach((n) => { n.tagIds = n.tagIds.filter((id) => id !== gid); });
    if (quickTagFilter === gid) quickTagFilter = null;
    if (currentSection === 'tag' && activeTagId === gid) setSection('notes');
    saveTags(); flush();
    renderRail(); renderTagFilters();
    const cur = active(); if (cur) renderNoteTags(cur);
    renderList(false);
    haptic();
    showToast(t('toast.tagDeleted'));
  });

  document.addEventListener('click', (e) => {
    if (isOpen(tagEditPop) && !tagEditPop.contains(e.target) && !e.target.closest('.tf-more') && !e.target.closest('.tf-add') && !e.target.closest('[data-tag-more]')) {
      closeTagEditPop();
    }
  });

  /* ---------- диалог подтверждения ---------- */
  function confirmAsk({ title, text, ok }) {
    return new Promise((resolve) => {
      $('#cfTitle').textContent = title;
      $('#cfText').textContent = text;
      $('#cfOk').textContent = ok;
      confirmDlg.returnValue = '';
      const done = () => { confirmDlg.removeEventListener('close', done); resolve(confirmDlg.returnValue === 'ok'); };
      confirmDlg.addEventListener('close', done);
      confirmDlg.showModal();
    });
  }
  confirmDlg.addEventListener('click', (e) => { if (e.target === confirmDlg) confirmDlg.close('cancel'); });

  /* ---------- скачать .md ---------- */
  function download(name, text, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }
  const fileName = (title) => (title.replace(/[\\/:*?"<>|]+/g, '').trim().slice(0, 60) || 'note');
  function togglePinNotes(ids, forceState) {
    const targets = ids.map(byId).filter((n) => n && n.status === 'active');
    if (!targets.length) return;
    const next = typeof forceState === 'boolean' ? forceState : !targets.every((n) => n.pinned);
    targets.forEach((n) => { n.pinned = next; });
    if (selectMode) exitSelectMode();
    flush();
    flipList(() => renderList(false));
    haptic(6);
    showToast(t(next ? 'toast.pinned' : 'toast.unpinned'));
  }

  const noteAsMarkdown = (n) => (n.title.trim() ? '# ' + n.title.trim() + '\n\n' : '') + n.md;
  function downloadNoteMd(n) {
    if (!n) return;
    download(fileName(n.title) + '.md', noteAsMarkdown(n) + '\n', 'text/markdown');
    showToast(t('toast.exported'));
  }
  async function copyNoteMd(n) {
    if (!n) return;
    haptic(8);
    showToast((await copyText(noteAsMarkdown(n))) ? t('toast.mdCopied') : t('toast.copyFailed'));
  }

  /* ---------- умное дублирование ---------- */
  function duplicateTitle(raw) {
    const base = raw.trim();
    if (!base) return '';
    const w = t('dup.word');
    const escW = w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp(`\\s*\\(${escW}(?:\\s+(\\d+))?\\)$`, 'i');
    const m = base.match(re);
    const stem = m ? base.slice(0, m.index).trim() : base;
    const existing = new Set(notes.map((x) => x.title.trim().toLowerCase()));
    let candidate = `${stem} (${w})`;
    if (!existing.has(candidate.toLowerCase())) return candidate;
    let k = m && m[1] ? (+m[1] + 1) : 2;
    while (existing.has(`${stem} (${w} ${k})`.toLowerCase())) k++;
    return `${stem} (${w} ${k})`;
  }

  function duplicateNote(id) {
    const n = byId(id); if (!n) return;
    if (saveTimer) flush();
    const now = Date.now();
    const copy = normalizeNote({
      id: uid(),
      title: duplicateTitle(n.title),
      md: n.md,
      created: now,
      updated: now,
      status: 'active',
      tagIds: [...n.tagIds],
      pinned: false,
    });
    notes.unshift(copy);
    if (currentSection === 'archive' || currentSection === 'trash') {
      currentSection = 'notes';
      activeTagId = null;
      listTitleDot.hidden = true;
      listTitleText.textContent = t('list.title');
      renderRail();
      renderTagFilters();
    }
    flush();
    select(copy.id);
    renderList(true);
    haptic(8);
    showToast(t('toast.duplicated'));
  }

  /* ---------- режим «Markdown-код» ---------- */
  function setSourceMode(on) {
    const n = active(); if (!n) return;
    if (state.src === on) return;
    state.src = on;
    srcBtn.setAttribute('aria-pressed', String(state.src));
    if (state.src) {
      n.md = htmlToMd(bodyEl);
      srcEl.value = n.md;
      bodyEl.hidden = true; srcEl.hidden = false;
      if (getMode() !== 'read') srcEl.focus();
    } else {
      n.md = srcEl.value;
      bodyEl.innerHTML = mdToHtml(n.md) || '<p><br></p>';
      ensureBody();
      srcEl.hidden = true; bodyEl.hidden = false;
      if (getMode() !== 'read') bodyEl.focus();
    }
  }
  srcBtn.addEventListener('click', () => setSourceMode(!state.src));
  srcEl.addEventListener('input', onEdit);

  /* ---------- «живой» Markdown в редакторе (через Range / Selection API) ---------- */
  const blockOf = (node) => {
    while (node && node.parentNode !== bodyEl) node = node.parentNode;
    return node && node.nodeType === 1 ? node : null;
  };
  const placeCaret = (el, atEnd) => {
    const r = document.createRange();
    r.selectNodeContents(el); r.collapse(!atEnd);
    const s = getSelection(); s.removeAllRanges(); s.addRange(r);
  };
  const para = () => { const p = document.createElement('p'); p.innerHTML = '<br>'; return p; };

  function replaceBlock(block, tag) {
    const el = document.createElement(tag);
    el.innerHTML = '<br>';
    block.replaceWith(el);
    placeCaret(el);
  }
  function replaceWithList(block, ordered) {
    const list = document.createElement(ordered ? 'ol' : 'ul');
    const li = document.createElement('li');
    li.innerHTML = '<br>';
    list.appendChild(li);
    block.replaceWith(list);
    placeCaret(li);
  }
  function insertTextAtRange(text) {
    const sel = getSelection();
    if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const tn = document.createTextNode(text);
    range.insertNode(tn);
    range.setStartAfter(tn);
    range.collapse(true);
    sel.removeAllRanges(); sel.addRange(range);
  }
  function insertHtmlAtRange(html) {
    const sel = getSelection();
    if (!sel.rangeCount) return;
    const range = sel.getRangeAt(0);
    range.deleteContents();
    const frag = range.createContextualFragment(html);
    const last = frag.lastChild;
    range.insertNode(frag);
    if (last) {
      const nr = document.createRange();
      nr.setStartAfter(last);
      nr.collapse(true);
      sel.removeAllRanges(); sel.addRange(nr);
    }
  }

  const BLOCK_SHORTCUTS = {
    '#': (b) => replaceBlock(b, 'h1'),
    '##': (b) => replaceBlock(b, 'h2'),
    '###': (b) => replaceBlock(b, 'h3'),
    '>': (b) => replaceBlock(b, 'blockquote'),
    '-': (b) => replaceWithList(b, false),
    '*': (b) => replaceWithList(b, false),
    '1.': (b) => replaceWithList(b, true),
  };

  bodyEl.addEventListener('beforeinput', (e) => {
    const n = active();
    if (n && n.status === 'trashed') { e.preventDefault(); return; }
    const isSpace = e.inputType === 'insertText' && e.data === ' ';
    const isEnter = e.inputType === 'insertParagraph';
    if (!isSpace && !isEnter) return;
    const sel = getSelection();
    if (!sel.rangeCount || !sel.isCollapsed) return;
    const block = blockOf(sel.anchorNode);
    if (!block) return;

    if (isEnter && block.tagName === 'PRE') {
      e.preventDefault();
      const r = document.createRange();
      r.selectNodeContents(block); r.setStart(sel.anchorNode, sel.anchorOffset);
      const atEnd = r.toString() === '';
      const txt = block.textContent.replace(ZW, '');
      if (atEnd && /\n$/.test(txt)) {
        const code = block.querySelector('code') || block;
        code.textContent = txt.replace(/\n$/, '');
        const p = para(); block.after(p); placeCaret(p);
      } else {
        insertTextAtRange('\n');
      }
      onEdit();
      return;
    }

    if (isEnter && block.tagName === 'BLOCKQUOTE') {
      let line = sel.anchorNode.nodeType === 3 ? sel.anchorNode.parentElement : sel.anchorNode;
      while (line && line !== block && line.parentNode !== block) line = line.parentNode;
      if (line && !line.textContent.replace(ZW, '').trim()) {
        e.preventDefault();
        if (line !== block) line.remove();
        const p = para();
        if (!block.textContent.replace(ZW, '').trim()) block.replaceWith(p); else block.after(p);
        placeCaret(p);
        onEdit();
        return;
      }
    }

    if (!['P', 'DIV'].includes(block.tagName)) return;
    const txt = block.textContent.replace(ZW, '').replace(/\u00a0/g, ' ').trim();

    if (isSpace && BLOCK_SHORTCUTS[txt]) {
      e.preventDefault();
      BLOCK_SHORTCUTS[txt](block);
      onEdit();
    } else if (isEnter && /^(---|\*\*\*|___)$/.test(txt)) {
      e.preventDefault();
      block.insertAdjacentHTML('beforebegin', '<hr>');
      block.innerHTML = '<br>';
      placeCaret(block);
      onEdit();
    } else if (isEnter && /^```[\w+-]*$/.test(txt)) {
      e.preventDefault();
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.appendChild(document.createElement('br'));
      pre.appendChild(code);
      block.replaceWith(pre);
      if (!pre.nextElementSibling) pre.after(para());
      placeCaret(code);
      onEdit();
    }
  });

  const INLINE_RULES = [
    { re: /\*\*([^*\n]+)\*\*$/, tag: 'strong' },
    { re: /__([^_\n]+)__$/, tag: 'strong' },
    { re: /(^|[^*\w])\*([^*\s](?:[^*\n]*[^*\s])?)\*$/, tag: 'em', pre: true },
    { re: /(^|[^_\w])_([^_\s](?:[^_\n]*[^_\s])?)_$/, tag: 'em', pre: true },
    { re: /~~([^~\n]+)~~$/, tag: 'del' },
    { re: /`([^`\n]+)`$/, tag: 'code' },
    { re: /\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)$/, tag: 'a' },
  ];

  function tryInline() {
    const sel = getSelection();
    if (!sel.rangeCount || !sel.isCollapsed) return false;
    const node = sel.anchorNode;
    if (!node || node.nodeType !== 3 || !bodyEl.contains(node)) return false;
    if (node.parentElement.closest('pre, code')) return false;
    const off = sel.anchorOffset;
    const before = node.nodeValue.slice(0, off);

    for (const r of INLINE_RULES) {
      const m = before.match(r.re);
      if (!m) continue;
      const start = m.index + (r.pre ? m[1].length : 0);
      const inner = r.pre ? m[2] : m[1];
      const range = document.createRange();
      range.setStart(node, start); range.setEnd(node, off);
      range.deleteContents();
      const el = document.createElement(r.tag);
      el.textContent = inner;
      if (r.tag === 'a') { el.href = m[2]; el.target = '_blank'; el.rel = 'noopener noreferrer'; }
      range.insertNode(el);
      const zw = document.createTextNode('\u200B');
      el.after(zw);
      const nr = document.createRange();
      nr.setStart(zw, 1); nr.collapse(true);
      sel.removeAllRanges(); sel.addRange(nr);
      return true;
    }
    return false;
  }

  bodyEl.addEventListener('input', (e) => {
    if (e.inputType === 'insertText' && e.data && '*_`~)'.includes(e.data)) tryInline();
    onEdit();
  });

  bodyEl.addEventListener('paste', (e) => {
    const n = active();
    if (n && n.status === 'trashed') { e.preventDefault(); return; }
    e.preventDefault();
    const text = (e.clipboardData || window.clipboardData).getData('text/plain');
    if (!text) return;
    if (/\n|^#|\*\*|^[-*>]\s|`/.test(text)) insertHtmlAtRange(mdToHtml(text));
    else insertTextAtRange(text);
    onEdit();
  });

  bodyEl.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a) return;
    const n = active();
    const reading = getMode() === 'read' || (n && n.status === 'trashed');
    if (reading || e.ctrlKey || e.metaKey) {
      e.preventDefault();
      window.open(a.href, '_blank', 'noopener noreferrer');
    }
  });

  titleEl.addEventListener('input', onEdit);
  titleEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (state.src) srcEl.focus(); else { bodyEl.focus(); placeCaret(bodyEl.firstElementChild || bodyEl); }
    }
  });

  /* ---------- боковая панель: убрать / вернуть и перетаскивание границ ---------- */
  const railToggle = $('#railToggle'), railCollapse = $('#railCollapse'), railExpand = $('#railExpand'), scrim = $('#scrim');
  const splitRail = $('#splitRail'), splitList = $('#splitList');

  function applyRail() {
    if (!mobile()) {
      app.classList.toggle('rail-off', !settings.rail);
      const label = t(settings.rail ? 'rail.toggle' : 'rail.toggleShow');
      railToggle.setAttribute('aria-label', label); railToggle.title = label;
      railToggle.setAttribute('aria-expanded', String(settings.rail));
      if (railCollapse) { railCollapse.setAttribute('aria-label', t('rail.toggle')); railCollapse.title = t('rail.toggle'); }
      if (railExpand) { railExpand.setAttribute('aria-label', t('rail.toggleShow')); railExpand.title = t('rail.toggleShow'); }
    } else {
      railToggle.setAttribute('aria-expanded', String(app.classList.contains('drawer')));
    }
  }
  function setDrawer(open) {
    app.classList.toggle('drawer', open);
    scrim.hidden = !open;
    railToggle.setAttribute('aria-expanded', String(open));
  }
  if (railToggle) railToggle.addEventListener('click', () => {
    if (mobile()) { setDrawer(!app.classList.contains('drawer')); return; }
    settings.rail = !settings.rail; saveSettings(); applyRail();
  });

  if (railExpand) railExpand.addEventListener('click', () => {
    settings.rail = true; saveSettings(); applyRail();
  });
  if (scrim) scrim.addEventListener('click', () => setDrawer(false));
  addEventListener('resize', () => {
    if (!mobile()) { setDrawer(false); applyRail(); }
    else { app.classList.remove('rail-off'); applyRail(); }
  });

  function setupSplit(el, which) {
    if (!el) return;
    el.addEventListener('pointerdown', (e) => {
      if (mobile() || e.button !== 0) return;
      e.preventDefault();
      el.setPointerCapture(e.pointerId);
      el.classList.add('dragging');
      app.classList.add('resizing');

      const onMove = (ev) => {
        const w = app.clientWidth || innerWidth;
        const pct = (ev.clientX / w) * 100;
        if (which === 'rail') {
          if (pct < 4.5) {
            railEl.classList.add('will-hide');
            app.style.setProperty('--rail-w', Math.max(0, pct) + '%');
          } else {
            railEl.classList.remove('will-hide');
            settings.railW = Math.min(28, Math.max(5.5, pct));
            applyWidths();
          }
        } else {
          const railPct = settings.rail ? (Math.min(28, Math.max(5.5, +settings.railW || 6.5))) : 0;
          settings.listW = Math.min(55, Math.max(10, pct - railPct));
          applyWidths();
        }
      };
      const onUp = () => {
        el.classList.remove('dragging');
        app.classList.remove('resizing');
        if (which === 'rail' && railEl.classList.contains('will-hide')) {
          railEl.classList.remove('will-hide');
          settings.rail = false;
          applyRail(); applyWidths();
        }
        saveSettings();
        el.removeEventListener('pointermove', onMove);
        el.removeEventListener('pointerup', onUp);
        el.removeEventListener('pointercancel', onUp);
      };
      el.addEventListener('pointermove', onMove);
      el.addEventListener('pointerup', onUp);
      el.addEventListener('pointercancel', onUp);
    });
    el.addEventListener('dblclick', () => {
      if (which === 'rail') settings.railW = 6.5; else settings.listW = 30;
      saveSettings(); applyWidths();
    });
    el.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const delta = (e.key === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 4 : 1);
      if (which === 'rail') settings.railW = Math.min(28, Math.max(5.5, (+settings.railW || 6.5) + delta));
      else settings.listW = Math.min(55, Math.max(10, (+settings.listW || 30) + delta));
      saveSettings(); applyWidths();
    });
  }
  setupSplit(splitRail, 'rail');
  setupSplit(splitList, 'list');

  /* ---------- три режима: normal | focus | read ---------- */
  const focusBtn = $('#focusBtn'), modeExit = $('#modeExit');
  const getMode = () => app.dataset.mode || 'normal';

  function updateReadMeta(n) {
    if (!readMeta) return;
    if (!n || getMode() !== 'read') { readMeta.hidden = true; return; }
    const words = wordCount(n.md);
    const min = Math.max(1, Math.round(words / 180));
    readMeta.textContent = t('read.meta', { words, wordForm: plural(words, t('wordForms')), min });
    readMeta.hidden = false;
  }

  function updateModeExit() {
    if (!modeExit) return;
    const mode = getMode();
    const n = active();
    if (mode === 'focus') {
      const lbl = t('focus.exit');
      modeExit.setAttribute('aria-label', lbl);
      modeExit.title = lbl;
      modeExit.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"/></svg>';
    } else if (mode === 'read') {
      if (n && n.status === 'trashed') {
        const lbl = t('read.close');
        modeExit.setAttribute('aria-label', lbl);
        modeExit.removeAttribute('title');
        modeExit.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg><span></span>';
        $('span', modeExit).textContent = lbl;
      } else {
        const lbl = t('focus.edit');
        modeExit.setAttribute('aria-label', lbl);
        modeExit.removeAttribute('title');
        modeExit.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg><span></span>';
        $('span', modeExit).textContent = lbl;
      }
    }
  }

  function setMode(mode) {
    const n = active();
    if (mode === 'focus' && n && n.status === 'trashed') return;
    if (mode === 'read' && state.src) setSourceMode(false);

    app.dataset.mode = mode;
    if (focusBtn) focusBtn.setAttribute('aria-pressed', String(mode === 'focus'));
    if (modeExit) modeExit.classList.remove('is-dim');

    const ro = mode === 'read' || (n && n.status === 'trashed');
    titleEl.readOnly = !!ro;
    bodyEl.contentEditable = ro ? 'false' : 'true';
    srcEl.readOnly = !!ro;
    updateReadMeta(n);
    updateModeExit();

    if (mode !== 'normal') {
      closeTagPicker(); toggleSortMenu(false); closeMoreMenu(false); closeTagEditPop();
      if (mobile()) { setDrawer(false); app.dataset.view = 'editor'; }
    }
    if (mode === 'read') {
      if (floatBar) floatBar.hidden = true;
      if (document.activeElement && (document.activeElement === bodyEl || document.activeElement === titleEl)) {
        document.activeElement.blur();
      }
    }
    updateActiveBlock();
  }

  let lastScrollTop = 0;
  edScroll.addEventListener('scroll', () => {
    if (getMode() !== 'read' || !modeExit) return;
    const st = edScroll.scrollTop;
    if (st > lastScrollTop && st > 48) modeExit.classList.add('is-dim');
    else if (st < lastScrollTop) modeExit.classList.remove('is-dim');
    lastScrollTop = st;
  }, { passive: true });
  edScroll.addEventListener('click', () => {
    if (getMode() === 'read' && modeExit) modeExit.classList.remove('is-dim');
  });

  /* ---------- единое меню действий «•••» (поповер / bottom sheet) ---------- */
  const ICONS = {
    read: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"/><circle cx="12" cy="12" r="2.5"/></svg>',
    focus: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5"/></svg>',
    code: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/></svg>',
    tag: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3H5a2 2 0 0 0-2 2v7l9.3 9.3a2 2 0 0 0 2.8 0l5.2-5.2a2 2 0 0 0 0-2.8L12 3z"/><circle cx="7.5" cy="7.5" r="1.2" fill="currentColor" stroke="none"/></svg>',
    dup: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
    arch: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="4" rx="1.5"/><path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/></svg>',
    unarch: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V5M7 10l5-5 5 5M4 19h16"/></svg>',
    dl: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
    restore: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>',
    pin: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 17v5M8 4h8l-1 6 3 3v2H6v-2l3-3z"/></svg>',
  };

  let moreReturnFocus = null;
  let moreOpenCardId = null;

  function buildMoreItems(n, source) {
    const entries = [];
    const isMob = mobile();
    const isEd = source === 'editor';

    if (isEd) {
      entries.push({ icon: ICONS.read, label: t('more.readMode'), checked: getMode() === 'read', fn: () => setMode(getMode() === 'read' ? 'normal' : 'read') });
      if (n.status !== 'trashed') {
        entries.push({ icon: ICONS.focus, label: t('more.focusMode'), checked: getMode() === 'focus', fn: () => setMode(getMode() === 'focus' ? 'normal' : 'focus') });
        if (isMob) {
          entries.push({ icon: ICONS.code, label: t('more.source'), checked: state.src, fn: () => setSourceMode(!state.src) });
        }
      }
      entries.push('sep');
    }

    if (n === draftNote) {
      entries.push({ icon: ICONS.tag, label: t('more.tags'), fn: (trigger) => openTagPicker(isMob ? null : trigger, [n.id]) });
      return entries;
    }

    if (n.status === 'active') {
      entries.push({ icon: ICONS.pin, label: t(n.pinned ? 'pin.unpin' : 'pin.pin'), fn: () => togglePinNotes([n.id], !n.pinned) });
      entries.push({ icon: ICONS.tag, label: t('more.tags'), fn: (trigger) => openTagPicker(isMob ? null : trigger, [n.id]) });
      entries.push({ icon: ICONS.dup, label: t('more.duplicate'), fn: () => duplicateNote(n.id) });
      entries.push({ icon: ICONS.arch, label: t('more.archive'), fn: () => moveNotesStatus([n.id], 'archived') });
      entries.push('sep');
      entries.push({ icon: ICONS.dl, label: t('more.download'), fn: () => downloadNoteMd(n) });
      entries.push({ icon: ICONS.copy, label: t('more.copyMd'), fn: () => copyNoteMd(n) });
      entries.push('sep');
      entries.push({ icon: ICONS.trash, label: t('more.trash'), danger: true, fn: () => moveNotesStatus([n.id], 'trashed') });
    } else if (n.status === 'archived') {
      entries.push({ icon: ICONS.unarch, label: t('more.unarchive'), fn: () => moveNotesStatus([n.id], 'active', { from: 'archive' }) });
      entries.push({ icon: ICONS.tag, label: t('more.tags'), fn: (trigger) => openTagPicker(isMob ? null : trigger, [n.id]) });
      entries.push({ icon: ICONS.dup, label: t('more.duplicate'), fn: () => duplicateNote(n.id) });
      entries.push('sep');
      entries.push({ icon: ICONS.dl, label: t('more.download'), fn: () => downloadNoteMd(n) });
      entries.push({ icon: ICONS.copy, label: t('more.copyMd'), fn: () => copyNoteMd(n) });
      entries.push('sep');
      entries.push({ icon: ICONS.trash, label: t('more.trash'), danger: true, fn: () => moveNotesStatus([n.id], 'trashed') });
    } else {
      entries.push({ icon: ICONS.restore, label: t('more.restore'), fn: () => moveNotesStatus([n.id], 'active', { from: 'trash' }) });
      entries.push({ icon: ICONS.dl, label: t('more.download'), fn: () => downloadNoteMd(n) });
      entries.push('sep');
      entries.push({ icon: ICONS.trash, label: t('more.purge'), danger: true, fn: () => purgeNotes([n.id]) });
    }
    return entries;
  }

  function openMoreMenu({ noteId, source, anchorEl, point }) {
    const n = byId(noteId);
    if (!n) return;
    closeMoreMenu(false);
    toggleSortMenu(false);
    closeTagPicker();

    moreReturnFocus = anchorEl || null;
    if (anchorEl) anchorEl.setAttribute('aria-expanded', 'true');
    if (source === 'list') {
      moreOpenCardId = noteId;
      const card = listEl.querySelector(`.nb-item[data-id="${CSS.escape(noteId)}"]`);
      if (card) card.classList.add('menu-open');
    }

    // Заголовок и мета для мобильного bottom sheet
    $('#moreSheetTitle').textContent = n.title.trim() || t('list.untitled');
    const words = wordCount(n.md);
    const min = Math.max(1, Math.round(words / 180));
    $('#moreSheetMeta').textContent = `${t('read.meta', { words, wordForm: plural(words, t('wordForms')), min })} · ${t('stats.edited', { date: fmtDate(n.updated) })}`;

    moreItems.textContent = '';
    const entries = buildMoreItems(n, source);
    entries.forEach((entry) => {
      if (entry === 'sep') {
        const sep = document.createElement('div');
        sep.className = 'more-sep';
        sep.setAttribute('role', 'separator');
        moreItems.appendChild(sep);
        return;
      }
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'more-item' + (entry.danger ? ' is-danger' : '');
      b.setAttribute('role', 'menuitem');
      b.innerHTML = entry.icon + '<span class="more-item-lbl"></span>';
      $('.more-item-lbl', b).textContent = entry.label;
      if (entry.checked) {
        const chk = document.createElement('span');
        chk.className = 'more-item-chk';
        chk.textContent = '✓';
        b.appendChild(chk);
      }
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        const ret = moreReturnFocus;
        closeMoreMenu(false);
        haptic(8);
        entry.fn(ret);
      });
      moreItems.appendChild(b);
    });

    moreMenu.style.transform = '';
    setOpen(moreMenu, true);
    setOpen(moreScrim, mobile());
    haptic(8);

    if (!mobile()) {
      const mw = moreMenu.offsetWidth || 232;
      const mh = moreMenu.offsetHeight || 260;
      let left, top, dir = 'down';
      if (point) {
        left = Math.min(innerWidth - mw - 12, Math.max(12, point.x));
        if (point.y + mh + 12 <= innerHeight) top = point.y;
        else { top = Math.max(12, point.y - mh); dir = 'up'; }
      } else if (anchorEl) {
        const r = anchorEl.getBoundingClientRect();
        left = Math.min(innerWidth - mw - 12, Math.max(12, r.right - mw));
        if (r.bottom + mh + 14 <= innerHeight) { top = r.bottom + 6; dir = 'down'; }
        else { top = Math.max(12, r.top - mh - 6); dir = 'up'; }
      }
      moreMenu.dataset.dir = dir;
      moreMenu.style.left = left + 'px';
      moreMenu.style.top = top + 'px';
    }
  }

  function closeMoreMenu(restoreFocus = true) {
    if (!isOpen(moreMenu)) return;
    setOpen(moreMenu, false);
    if (!isOpen(tagEditPop) && !isOpen(tagPicker)) setOpen(moreScrim, false);
    moreMenu.style.transform = '';
    moreMenu.classList.remove('dragging');
    if (moreOpenCardId) {
      const card = listEl.querySelector(`.nb-item[data-id="${CSS.escape(moreOpenCardId)}"]`);
      if (card) card.classList.remove('menu-open');
      moreOpenCardId = null;
    }
    if (moreReturnFocus) {
      moreReturnFocus.setAttribute('aria-expanded', 'false');
      if (restoreFocus) moreReturnFocus.focus();
      moreReturnFocus = null;
    }
  }

  moreScrim.addEventListener('click', () => { closeMoreMenu(false); closeTagEditPop(); closeTagPicker(); });
  document.addEventListener('click', (e) => {
    if (isOpen(moreMenu) && !moreMenu.contains(e.target) && !e.target.closest('#edMoreBtn') && !e.target.closest('[data-more]')) {
      closeMoreMenu(false);
    }
  });
  listEl.addEventListener('scroll', () => {
    listEl.classList.toggle('is-scrolled', listEl.scrollTop > 4);
    if (isOpen(moreMenu) && !mobile()) closeMoreMenu(false);
  }, { passive: true });
  addEventListener('resize', () => { if (isOpen(moreMenu) && !mobile()) closeMoreMenu(false); });

  // Навигация стрелками в меню «•••»
  moreMenu.addEventListener('keydown', (e) => {
    const items = $$('.more-item', moreMenu);
    if (!items.length) return;
    const idx = items.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      items[(idx + 1) % items.length].focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      items[(idx - 1 + items.length) % items.length].focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      closeMoreMenu(true);
    }
  });

  // Свайп вниз (drag-to-close) для мобильной шторки
  (function sheetSwipe() {
    const head = $('#moreSheetHead');
    if (!head) return;
    let startY = 0, dy = 0, activeDrag = false;
    head.addEventListener('pointerdown', (e) => {
      if (!mobile() || !isOpen(moreMenu)) return;
      activeDrag = true; startY = e.clientY; dy = 0;
      head.setPointerCapture(e.pointerId);
      moreMenu.classList.add('dragging');
    });
    head.addEventListener('pointermove', (e) => {
      if (!activeDrag) return;
      dy = Math.max(0, e.clientY - startY);
      moreMenu.style.transform = `translateY(${dy}px)`;
    });
    const end = () => {
      if (!activeDrag) return;
      activeDrag = false;
      moreMenu.classList.remove('dragging');
      if (dy > 75) closeMoreMenu(false);
      else moreMenu.style.transform = '';
    };
    head.addEventListener('pointerup', end);
    head.addEventListener('pointercancel', end);
  })();
  function updateActiveBlock() {
    if (getMode() === 'read') {
      $$('.is-active', bodyEl).forEach((el) => el.classList.remove('is-active'));
      return;
    }
    const s = getSelection();
    const cur = (s.rangeCount && bodyEl.contains(s.anchorNode)) ? blockOf(s.anchorNode) : null;
    $$('.is-active', bodyEl).forEach((el) => { if (el !== cur) el.classList.remove('is-active'); });
    if (cur) cur.classList.add('is-active');
  }
  document.addEventListener('selectionchange', () => requestAnimationFrame(updateActiveBlock));

  const floatBar = $('#floatBar');
  function updateFloatBar() {
    const n = active();
    if (!floatBar || state.src || getMode() === 'read' || (n && n.status === 'trashed')) { if (floatBar) floatBar.hidden = true; return; }
    const s = getSelection();
    if (!s.rangeCount || s.isCollapsed || !bodyEl.contains(s.anchorNode) || !bodyEl.contains(s.focusNode) || !s.toString().trim()) {
      floatBar.hidden = true;
      return;
    }
    const rect = s.getRangeAt(0).getBoundingClientRect();
    if (!rect.width && !rect.height) { floatBar.hidden = true; return; }
    floatBar.hidden = false;
    const bw = floatBar.offsetWidth || 180, bh = floatBar.offsetHeight || 38;
    floatBar.style.left = Math.min(innerWidth - bw - 12, Math.max(12, rect.left + rect.width / 2 - bw / 2)) + 'px';
    floatBar.style.top = (rect.top > bh + 16 ? rect.top - bh - 10 : rect.bottom + 10) + 'px';
  }
  document.addEventListener('selectionchange', () => requestAnimationFrame(updateFloatBar));

  if (floatBar) {
    floatBar.addEventListener('mousedown', (e) => e.preventDefault());
    floatBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fb]');
      if (!btn) return;
      haptic(8);
      const act = btn.dataset.fb;
      const s = getSelection();
      if (!s.rangeCount || s.isCollapsed || !bodyEl.contains(s.anchorNode)) return;
      const r = s.getRangeAt(0);
      if (act === 'b' || act === 'i' || act === 'code') {
        const selTag = act === 'b' ? 'strong, b' : act === 'i' ? 'em, i' : 'code';
        const tag = act === 'b' ? 'strong' : act === 'i' ? 'em' : 'code';
        const anc = r.commonAncestorContainer.nodeType === 3 ? r.commonAncestorContainer.parentElement : r.commonAncestorContainer;
        const existing = anc ? anc.closest(selTag) : null;
        if (existing && bodyEl.contains(existing)) {
          const parent = existing.parentNode;
          const first = existing.firstChild, last = existing.lastChild;
          while (existing.firstChild) parent.insertBefore(existing.firstChild, existing);
          existing.remove();
          if (first && last) {
            const nr = document.createRange();
            nr.setStartBefore(first); nr.setEndAfter(last);
            s.removeAllRanges(); s.addRange(nr);
          }
        } else {
          const wrapEl = document.createElement(tag);
          wrapEl.appendChild(r.extractContents());
          r.insertNode(wrapEl);
          const nr = document.createRange();
          nr.selectNodeContents(wrapEl);
          s.removeAllRanges(); s.addRange(nr);
        }
      } else if (act === 'h2' || act === 'q') {
        const blk = blockOf(s.anchorNode);
        if (blk) {
          const targetTag = act === 'h2' ? 'H2' : 'BLOCKQUOTE';
          const next = document.createElement(blk.tagName === targetTag ? 'p' : targetTag.toLowerCase());
          while (blk.firstChild) next.appendChild(blk.firstChild);
          blk.replaceWith(next);
          placeCaret(next);
        }
      }
      onEdit();
      updateFloatBar();
    });
  }

  if (focusBtn) focusBtn.addEventListener('click', () => { haptic(8); setMode(getMode() === 'focus' ? 'normal' : 'focus'); });
  if (modeExit) modeExit.addEventListener('click', () => { haptic(8); setMode('normal'); });
  $('#backBtn').addEventListener('click', () => {
    setMode('normal');
    if (discardOrCleanPrev(activeId)) {
      const vis = visibleNotes();
      activeId = vis[0] ? vis[0].id : null;
      try { activeId ? localStorage.setItem(ACTIVE_KEY, activeId) : localStorage.removeItem(ACTIVE_KEY); } catch {}
      loadActive(false);
      renderList(false);
    }
    app.dataset.view = 'list';
  });

  const cleanEmptyOnExit = () => {
    if (saveTimer) flush();
    if (!draftNote && activeId) {
      const cur = notes.find((x) => x.id === activeId);
      if (cur && isNoteEmpty(cur)) {
        notes = notes.filter((x) => x.id !== activeId);
        try { localStorage.setItem(NOTES_KEY, JSON.stringify(notes)); } catch {}
      }
    }
  };
  addEventListener('pagehide', cleanEmptyOnExit);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') cleanEmptyOnExit();
  });

  /* ---------- горячие клавиши ---------- */


  addEventListener('keydown', (e) => {
    const inInput = /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (mobile()) app.dataset.view = 'list';
      searchEl.focus(); searchEl.select();
    } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'a' && !inInput && (selectMode || nbListEl.contains(document.activeElement))) {
      e.preventDefault();
      if (!selectMode) enterSelectMode();
      visibleNotes().forEach((n) => selectedIds.add(n.id));
      $$('.nb-item', listEl).forEach((el) => el.classList.toggle('is-selected', selectedIds.has(el.dataset.id)));
      updateBulkUI();
    } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectMode && !inInput && selectedIds.size > 0) {
      const visSet = new Set(visibleNotes().map((n) => n.id));
      const ids = [...selectedIds].filter((id) => visSet.has(id));
      if (!ids.length) return;
      e.preventDefault();
      if (currentSection === 'trash') purgeNotes(ids);
      else moveNotesStatus(ids, 'trashed');
    } else if (e.key === 'Escape') {
      if (isOpen(tagEditPop)) closeTagEditPop();
      else if (isOpen(moreMenu)) closeMoreMenu(true);
      else if (isOpen(tagPicker)) closeTagPicker();
      else if (isOpen(sortMenu)) toggleSortMenu(false);
      else if (selectMode) exitSelectMode();
      else if (getMode() !== 'normal') setMode('normal');
      else if (document.activeElement === searchEl && searchEl.value) { searchEl.value = ''; renderList(); }
      else if (mobile() && app.classList.contains('drawer')) setDrawer(false);
    }
  });

  /* ---------- настройки, экспорт и импорт JSON ---------- */
  if ($('#setClose')) $('#setClose').addEventListener('click', () => settingsDlg.close());
  if (settingsDlg) settingsDlg.addEventListener('click', (e) => { if (e.target === settingsDlg) settingsDlg.close(); });

  function selectChip(groupEl, chip) {
    if (!chip) return;
    if (groupEl.id === 'chipsFont' && chip.dataset.font) {
      settings.font = chip.dataset.font; saveSettings(); applySettings(false);
    } else if (groupEl.id === 'chipsTheme' && chip.dataset.theme) {
      settings.theme = chip.dataset.theme; saveSettings(); applyTheme(false);
    } else if (groupEl.id === 'chipsLang' && chip.dataset.lang && chip.dataset.lang !== lang) {
      lang = chip.dataset.lang;
      try { localStorage.setItem(LANG_KEY, lang); } catch {}
      applyLang();
    }
  }

  // Поддержка клика и свайпа/перетягивания по iOS-переключателям .chips
  $$('.chips').forEach((group) => {
    let dragging = false, startChip = null, hoveredChip = null;

    const chipAt = (clientX) => {
      const chips = $$('.chip', group);
      let best = chips[0], bestDist = Infinity;
      chips.forEach((c) => {
        const r = c.getBoundingClientRect();
        const cx = r.left + r.width / 2;
        const d = Math.abs(clientX - cx);
        if (d < bestDist) { bestDist = d; best = c; }
      });
      return best;
    };

    group.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      dragging = true;
      startChip = e.target.closest('.chip') || chipAt(e.clientX);
      hoveredChip = startChip;
      group.classList.add('is-pressing');
      group.setPointerCapture(e.pointerId);
      const thumb = $('.chips-thumb', group);
      if (thumb && hoveredChip) {
        thumb.style.setProperty('--tx', hoveredChip.offsetLeft + 'px');
        thumb.style.width = hoveredChip.offsetWidth + 'px';
      }
    });

    group.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const target = chipAt(e.clientX);
      if (target && target !== hoveredChip) {
        hoveredChip = target;
        haptic(6);
        const thumb = $('.chips-thumb', group);
        if (thumb) {
          thumb.style.setProperty('--tx', target.offsetLeft + 'px');
          thumb.style.width = target.offsetWidth + 'px';
        }
      }
    });

    const end = (e) => {
      if (!dragging) return;
      dragging = false;
      group.classList.remove('is-pressing');
      const finalChip = hoveredChip || chipAt(e.clientX);
      if (finalChip) {
        haptic(6);
        selectChip(group, finalChip);
      } else {
        syncChipsThumb(group, false);
      }
    };
    group.addEventListener('pointerup', end);
    group.addEventListener('pointercancel', () => {
      if (!dragging) return;
      dragging = false;
      group.classList.remove('is-pressing');
      syncChipsThumb(group, false);
    });
  });

  const importBtn = $('#importBtn'), importFile = $('#importFile');
  if (importBtn && importFile) {
    importBtn.addEventListener('click', () => { importFile.value = ''; importFile.click(); });
    importFile.addEventListener('change', async () => {
      const files = [...(importFile.files || [])];
      if (!files.length) return;
      let added = 0, firstNew = null;
      const tagMap = new Map();
      try {
        for (const file of files) {
          const parsed = JSON.parse(await file.text());
          // Импорт тегов (если есть) с дедупликацией по id или цвет+название
          if (parsed && Array.isArray(parsed.tags)) {
            parsed.tags.forEach((rawTg) => {
              if (!rawTg || typeof rawTg !== 'object') return;
              const c = validHex(rawTg.color);
              const nm = String(rawTg.name || '').trim();
              const bySameId = rawTg.id && tagById(String(rawTg.id));
              const byMatch = tags.find((x) => x.color === c && x.name.trim() === nm);
              const target = bySameId || byMatch;
              if (target) {
                if (rawTg.id) tagMap.set(String(rawTg.id), target.id);
              } else {
                const maxOrder = tags.reduce((m, g) => Math.max(m, g.order), -1);
                const nt = normalizeTag({
                  id: rawTg.id ? String(rawTg.id) : uid(),
                  color: c, name: nm, pinned: !!rawTg.pinned,
                  order: maxOrder + 1, created: +rawTg.created || Date.now(),
                }, tags.length);
                tags.push(nt);
                if (rawTg.id) tagMap.set(String(rawTg.id), nt.id);
              }
            });
          }

          const rawList = Array.isArray(parsed)
            ? parsed
            : (parsed && Array.isArray(parsed.notes))
              ? parsed.notes
              : (parsed && typeof parsed === 'object' && ('md' in parsed || 'title' in parsed || 'h' in parsed))
                ? [parsed]
                : [];
          for (const item of rawList) {
            if (!item || typeof item !== 'object') continue;
            const title = String(item.title ?? item.t ?? '');
            const md = String(item.md ?? item.content ?? '');
            if (!title && !md) continue;
            const now = Date.now();
            const existing = item.id && byId(String(item.id));
            if (existing && existing.title === title && existing.md === md) continue;
            const mappedTagIds = Array.isArray(item.tagIds)
              ? [...new Set(item.tagIds.map((id) => tagMap.get(String(id)) || String(id)).filter((id) => tagById(id)))]
              : [];
            const note = normalizeNote({
              id: (!existing && typeof item.id === 'string' && item.id) ? item.id : uid(),
              title, md,
              created: +item.created || now,
              updated: +item.updated || now,
              status: item.status || 'active',
              archivedAt: item.archivedAt,
              trashedAt: item.trashedAt,
              tagIds: mappedTagIds,
            });
            notes.unshift(note);
            if (!firstNew) firstNew = note.id;
            added++;
          }
        }
      } catch {
        showToast(t('toast.importErr'));
        return;
      }
      if (!added) { showToast(t('toast.importNone')); return; }
      saveTags(); flush();
      renderRail(); renderTagFilters();
      if (firstNew) {
        const fn = byId(firstNew);
        if (fn && fn.status === 'archived') setSection('archive');
        else if (fn && fn.status === 'trashed') setSection('trash');
        else setSection('notes');
        select(firstNew);
      } else renderList(true);
      settingsDlg.close();
      haptic(8);
      showToast(t('toast.imported', { n: added }));
    });
  }

  $('#exportBtn').addEventListener('click', () => {
    const data = { app: 'itspage', exported: new Date().toISOString(), notes, tags };
    download('itspage-notes.json', JSON.stringify(data, null, 2), 'application/json');
    showToast(t('toast.exported'));
  });
  $('#wipeBtn').addEventListener('click', async () => {
    if (!notes.length) return;
    settingsDlg.close();
    const ok = await confirmAsk({
      title: t('confirm.wipeTitle'), text: t('confirm.wipeText', { n: notes.length }), ok: t('confirm.wipeOk'),
    });
    if (!ok) return;
    exitSelectMode();
    notes = []; activeId = null;
    try { localStorage.removeItem(ACTIVE_KEY); } catch {}
    flush(); loadActive(); renderRail(); renderList();
    if (mobile()) app.dataset.view = 'list';
    haptic();
    showToast(t('toast.wiped'));
  });

  /* ---------- язык интерфейса ---------- */
  function applyLang() {
    document.documentElement.lang = lang;
    document.title = t('doc.title');
    $$('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    $$('[data-i18n-html]').forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    $$('[data-i18n-ph]').forEach((el) => el.setAttribute('placeholder', t(el.dataset.i18nPh)));
    $$('[data-i18n-aria]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nAria)));
    $$('[data-i18n-title]').forEach((el) => el.setAttribute('title', t(el.dataset.i18nTitle)));
    bodyEl.style.setProperty('--ph', JSON.stringify(t('ed.bodyPh')));
    applySettings();
    applyRail();
    updateSectionHeader();
    renderRail();
    renderTagFilters();
    renderList(false);
    const n = active();
    if (n) {
      updateMeta(n);
      updateReadMeta(n);
      updateModeExit();
      renderBanner(n);
    } else {
      renderEmptyState();
    }
    setSaveLabel(t('status.saved'), false);
  }

  /* ---------- синхронизация между вкладками ---------- */
  addEventListener('storage', (e) => {
    if (e.key === THEME_KEY) {
      const th = e.newValue;
      settings.theme = (th === 'light' || th === 'dark') ? th : 'auto';
      applyTheme(false);
      return;
    }
    if (e.key === TAGS_KEY) {
      tags = loadTags();
      pruneNoteTags();
      renderRail();
      renderTagFilters();
      const cur = active(); if (cur) renderNoteTags(cur);
      renderList();
    } else if (e.key === NOTES_KEY) {
      notes = loadNotes() || [];
      pruneNoteTags();
      if (!byId(activeId)) {
        const vis = visibleNotes();
        activeId = vis[0] ? vis[0].id : null;
        loadActive();
      } else {
        const n = active();
        const editing = edMain.contains(document.activeElement);
        if (!editing && (titleEl.value !== n.title || (!state.src && htmlToMd(bodyEl) !== n.md))) loadActive();
      }
      renderRail();
      renderList();
    }
  });

  /* ---------- Drag & Drop заметок на панель, теги и в док ---------- */
  const DND_MIME = 'application/x-itspage-note';
  let dragNoteIds = [];
  let dragGhost = null;

  function canDropOnNavNotes(ids) {
    const list = ids.map(byId).filter(Boolean);
    if (!list.length) return null;
    if (currentSection === 'archive' || currentSection === 'trash' || list.some((n) => n.status !== 'active')) return 'restore';
    const filterTag = currentSection === 'tag' ? activeTagId : (currentSection === 'notes' ? quickTagFilter : null);
    const hasTag = filterTag
      ? list.some((n) => n.tagIds.includes(filterTag))
      : list.some((n) => n.tagIds.length > 0);
    return hasTag ? 'untag' : null;
  }

  function applyTagByDrop(ids, gid) {
    const snapshot = [];
    ids.map(byId).filter(Boolean).forEach((n) => {
      if (!n.tagIds.includes(gid)) {
        snapshot.push({ id: n.id, updated: n.updated });
        n.tagIds.push(gid);
        n.updated = Date.now();
      }
    });
    if (!snapshot.length) {
      haptic(6);
      showToast(t('toast.alreadyTagged'));
      return;
    }
    flush();
    const cur = active(); if (cur) renderNoteTags(cur);
    renderList(false);
    haptic(8);
    showToast(t('dnd.tagged'), () => {
      snapshot.forEach((s) => {
        const n = byId(s.id);
        if (n) { n.tagIds = n.tagIds.filter((id) => id !== gid); n.updated = s.updated; }
      });
      flush();
      const c = active(); if (c) renderNoteTags(c);
      renderList(false);
      showToast(t('toast.undone'));
    });
  }

  function untagNotesByDrop(ids) {
    const filterTag = currentSection === 'tag' ? activeTagId : (currentSection === 'notes' ? quickTagFilter : null);
    const snapshot = [];
    ids.map(byId).filter((n) => n && n.status === 'active').forEach((n) => {
      const should = filterTag ? n.tagIds.includes(filterTag) : n.tagIds.length > 0;
      if (!should) return;
      snapshot.push({ id: n.id, tagIds: [...n.tagIds], updated: n.updated });
      n.tagIds = filterTag ? n.tagIds.filter((id) => id !== filterTag) : [];
      n.updated = Date.now();
    });
    if (!snapshot.length) return;
    flush();
    renderRail();
    renderTagFilters();
    const cur = active(); if (cur) renderNoteTags(cur);
    renderList(false);
    haptic(8);
    const many = snapshot.length > 1 || snapshot.some((s) => !filterTag && s.tagIds.length > 1);
    showToast(t(many ? 'toast.untaggedMany' : 'toast.untagged'), () => {
      snapshot.forEach((s) => {
        const n = byId(s.id);
        if (n) { n.tagIds = [...s.tagIds]; n.updated = s.updated; }
      });
      flush();
      renderRail();
      renderTagFilters();
      const c = active(); if (c) renderNoteTags(c);
      renderList(false);
      showToast(t('toast.undone'));
    });
  }

  function renderDndDock(show) {
    if (!dndDock) return;
    const activeDock = !!(show && !settings.rail && !mobile());
    nbListEl.classList.toggle('dnd-active', activeDock);
    if (!activeDock) { dndDock.hidden = true; dndDock.textContent = ''; return; }
    dndDock.textContent = '';
    const mkZone = (label, act, danger = false) => {
      const z = document.createElement('div');
      z.className = 'dnd-zone' + (danger ? ' is-danger' : '');
      z.textContent = label;
      z.addEventListener('dragover', (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; z.classList.add('is-drop-over'); });
      z.addEventListener('dragleave', () => z.classList.remove('is-drop-over'));
      z.addEventListener('drop', (e) => {
        e.preventDefault();
        z.classList.remove('is-drop-over');
        if (!dragNoteIds.length) return;
        const ids = [...dragNoteIds];
        endDrag();
        if (act === 'archive') moveNotesStatus(ids, 'archived');
        else if (act === 'trash') moveNotesStatus(ids, 'trashed');
        else if (act === 'restore') moveNotesStatus(ids, 'active', { from: currentSection });
        else if (act === 'untag') untagNotesByDrop(ids);
      });
      return z;
    };
    if (currentSection === 'archive' || currentSection === 'trash') {
      dndDock.append(mkZone(t('dnd.restore'), 'restore'), mkZone(t('dnd.trash'), 'trash', true));
    } else {
      if (canDropOnNavNotes(dragNoteIds) === 'untag') dndDock.append(mkZone(t('dnd.untagAction'), 'untag'));
      dndDock.append(mkZone(t('dnd.archive'), 'archive'), mkZone(t('dnd.trash'), 'trash', true));
    }
    dndDock.hidden = false;
  }

  function resetNavNotesLabel() {
    const lbl = $('#navNotes .rail-lbl');
    if (lbl) lbl.textContent = t('rail.notes');
  }

  function endDrag() {
    dragNoteIds = [];
    document.body.classList.remove('is-dragging-notes');
    resetNavNotesLabel();
    $$('.nb-item.is-dragging', listEl).forEach((el) => el.classList.remove('is-dragging'));
    if (railEl) $$('.is-drop-over', railEl).forEach((el) => el.classList.remove('is-drop-over'));
    if (tagFiltersEl) $$('.is-drop-over', tagFiltersEl).forEach((el) => el.classList.remove('is-drop-over'));
    renderDndDock(false);
    if (dragGhost) { dragGhost.remove(); dragGhost = null; }
  }

  listEl.addEventListener('dragstart', (e) => {
    const li = e.target.closest('.nb-item');
    if (!li || mobile()) { e.preventDefault(); return; }
    const id = li.dataset.id;
    const visSet = new Set(visibleNotes().map((n) => n.id));
    dragNoteIds = (selectMode && selectedIds.has(id)) ? [...selectedIds].filter((x) => visSet.has(x)) : [id];
    document.body.classList.add('is-dragging-notes');
    dragNoteIds.forEach((did) => {
      const el = listEl.querySelector(`.nb-item[data-id="${CSS.escape(did)}"]`);
      if (el) el.classList.add('is-dragging');
    });

    const first = byId(dragNoteIds[0]);
    dragGhost = document.createElement('div');
    dragGhost.className = 'dnd-ghost';
    const ico = document.createElement('span');
    ico.className = 'dnd-ghost-ico';
    ico.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M9 9h6M9 13h4"/></svg>';
    const gt = document.createElement('span'); gt.className = 'dnd-ghost-title';
    gt.textContent = (first && first.title.trim()) || t('list.untitled');
    dragGhost.append(ico, gt);
    if (dragNoteIds.length > 1) {
      const gc = document.createElement('span'); gc.className = 'dnd-ghost-cnt';
      gc.textContent = String(dragNoteIds.length);
      dragGhost.appendChild(gc);
    }
    document.body.appendChild(dragGhost);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData(DND_MIME, JSON.stringify(dragNoteIds));
    e.dataTransfer.setDragImage(dragGhost, 20, 20);
    requestAnimationFrame(() => { if (dragGhost) { dragGhost.remove(); dragGhost = null; } });
    renderDndDock(true);
  });

  listEl.addEventListener('dragend', endDrag);

  if (tagFiltersEl) {
    tagFiltersEl.addEventListener('dragover', (e) => {
      if (!dragNoteIds.length) return;
      const pill = e.target.closest('.tf-pill[data-tf-id]');
      if (!pill) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      $$('.is-drop-over', tagFiltersEl).forEach((el) => { if (el !== pill) el.classList.remove('is-drop-over'); });
      pill.classList.add('is-drop-over');
    });
    tagFiltersEl.addEventListener('dragleave', (e) => {
      const pill = e.target.closest('.tf-pill[data-tf-id]');
      if (pill && !pill.contains(e.relatedTarget)) pill.classList.remove('is-drop-over');
    });
    tagFiltersEl.addEventListener('drop', (e) => {
      const pill = e.target.closest('.tf-pill[data-tf-id]');
      if (!pill || !dragNoteIds.length) return;
      e.preventDefault();
      const ids = [...dragNoteIds];
      const gid = pill.dataset.tfId;
      endDrag();
      applyTagByDrop(ids, gid);
    });
  }

  if (railEl) {
    railEl.addEventListener('dragover', (e) => {
      if (!dragNoteIds.length) return;
      const target = e.target.closest('#navArchive, #navTrash, #navNotes, .rail-tag[data-tag-id]');
      if (!target) return;
      if (target.id === 'navNotes') {
        const mode = canDropOnNavNotes(dragNoteIds);
        if (!mode) { e.dataTransfer.dropEffect = 'none'; target.classList.remove('is-drop-over'); return; }
        if (mode === 'untag') {
          const lbl = $('#navNotes .rail-lbl');
          if (lbl) lbl.textContent = t('dnd.untag');
        }
      } else {
        resetNavNotesLabel();
      }
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      $$('.is-drop-over', railEl).forEach((el) => { if (el !== target) el.classList.remove('is-drop-over'); });
      target.classList.add('is-drop-over');
    });
    railEl.addEventListener('dragleave', (e) => {
      const target = e.target.closest('#navArchive, #navTrash, #navNotes, .rail-tag[data-tag-id]');
      if (target && !target.contains(e.relatedTarget)) {
        target.classList.remove('is-drop-over');
        if (target.id === 'navNotes') resetNavNotesLabel();
      }
    });
    railEl.addEventListener('drop', (e) => {
      const target = e.target.closest('#navArchive, #navTrash, #navNotes, .rail-tag[data-tag-id]');
      if (!target || !dragNoteIds.length) return;
      if (target.id === 'navNotes' && !canDropOnNavNotes(dragNoteIds)) return;
      e.preventDefault();
      const ids = [...dragNoteIds];
      const navMode = target.id === 'navNotes' ? canDropOnNavNotes(ids) : null;
      endDrag();
      if (target.id === 'navArchive') moveNotesStatus(ids, 'archived');
      else if (target.id === 'navTrash') moveNotesStatus(ids, 'trashed');
      else if (target.id === 'navNotes') {
        if (navMode === 'restore') moveNotesStatus(ids, 'active', { from: currentSection });
        else if (navMode === 'untag') untagNotesByDrop(ids);
      } else if (target.dataset.tagId) {
        applyTagByDrop(ids, target.dataset.tagId);
      }
    });
  }

  function renderLangChips() {
    const wrap = $('#chipsLang');
    if (!wrap) return;
    const thumb = $('.chips-thumb', wrap);
    wrap.textContent = '';
    if (thumb) wrap.appendChild(thumb);
    Object.keys(L).forEach((code) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.dataset.lang = code;
      b.setAttribute('aria-pressed', String(code === lang));
      b.textContent = (L[code] && L[code]['lang.name']) || code.toUpperCase();
      wrap.appendChild(b);
    });
  }

  async function initI18n() {
    if (location.protocol !== 'file:') {
      try {
        const res = await fetch('i18n.json');
        if (res.ok) {
          const data = await res.json();
          if (data && data.ru && data.en) L = data;
        }
      } catch {}
    }
    renderLangChips();
    applyLang();
  }

  /* ---------- старт ---------- */
  if (!reducedMotion()) {
    app.classList.add('is-booting');
    setTimeout(() => app.classList.remove('is-booting'), 450);
  }
  renderLangChips();
  applyLang();
  initI18n();
  if (!localStorage.getItem(NOTES_KEY)) flush();
  const initVis = visibleNotes();
  if (!initVis.some((n) => n.id === activeId)) activeId = initVis[0] ? initVis[0].id : null;
  loadActive(true);
  renderList(true);
  app.dataset.view = 'list';
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
})();
