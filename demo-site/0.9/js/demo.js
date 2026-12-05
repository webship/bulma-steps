// The script of the demo site of bulma-steps. Bulma ships no JavaScript: a page that uses its components carries a
// script of its own that sets their classes. Each part below is the one Bulma's documentation gives for the component
// (the navbar burger, the modal, the notification's delete), or a small one in the same style where it gives none
// (the drop-down menu, the tabs, the message's delete, the file input's name), and the ARIA a person's assistive
// technology reads (aria-expanded on the burger and the drop-down's button).
document.addEventListener('DOMContentLoaded', () => {
  // The navbar burger (Bulma's documentation): is-active on the burger and its menu; and aria-expanded on the burger.
  Array.prototype.slice.call(document.querySelectorAll('.navbar-burger'), 0).forEach((el) => {
    el.addEventListener('click', () => {
      const $target = document.getElementById(el.dataset.target);
      el.classList.toggle('is-active');
      $target.classList.toggle('is-active');
      el.setAttribute('aria-expanded', el.classList.contains('is-active') ? 'true' : 'false');
    });
  });

  // The modal (Bulma's documentation): is-active opens it; its background, its close button, the delete of its card's
  // head, the buttons of its card's foot and Escape close it.
  function openModal($el) { $el.classList.add('is-active'); }
  function closeModal($el) { $el.classList.remove('is-active'); }
  function closeAllModals() { (document.querySelectorAll('.modal') || []).forEach(($modal) => closeModal($modal)); }
  (document.querySelectorAll('.js-modal-trigger') || []).forEach(($trigger) => {
    const $target = document.getElementById($trigger.dataset.target);
    $trigger.addEventListener('click', () => openModal($target));
  });
  (document.querySelectorAll('.modal-background, .modal-close, .modal-card-head .delete, .modal-card-foot .button') || []).forEach(($close) => {
    const $target = $close.closest('.modal');
    // A modal marked data-static stays open on a click on its background (only its buttons close it).
    if ($close.classList.contains('modal-background') && $target.hasAttribute('data-static')) return;
    $close.addEventListener('click', () => closeModal($target));
  });
  document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeAllModals(); });

  // The notification's delete (Bulma's documentation): the notification is taken off the page. The message's delete
  // the same.
  (document.querySelectorAll('.notification .delete, .message-header .delete') || []).forEach(($delete) => {
    const $box = $delete.closest('.notification, .message');
    $delete.addEventListener('click', () => $box.parentNode.removeChild($box));
  });

  // The drop-down menu: its button toggles is-active (and aria-expanded); a click outside it, or Escape, closes it;
  // choosing an item closes it and shows the choice.
  (document.querySelectorAll('.dropdown:not(.is-hoverable)') || []).forEach(($dropdown) => {
    const $button = $dropdown.querySelector('.dropdown-trigger button');
    const set = (open) => { $dropdown.classList.toggle('is-active', open); $button.setAttribute('aria-expanded', open ? 'true' : 'false'); };
    $button.addEventListener('click', (event) => { event.stopPropagation(); set(!$dropdown.classList.contains('is-active')); });
    $dropdown.querySelectorAll('.dropdown-item').forEach(($item) => {
      $item.addEventListener('click', (event) => {
        event.preventDefault();
        if ($item.hasAttribute('disabled') || $item.classList.contains('is-disabled')) return;
        $dropdown.querySelectorAll('.dropdown-item').forEach((i) => i.classList.remove('is-active'));
        $item.classList.add('is-active');
        const $out = document.getElementById($dropdown.dataset.output || '');
        if ($out) $out.textContent = `Chosen: ${$item.textContent.trim()}`;
        set(false);
      });
    });
    document.addEventListener('click', (event) => { if (!$dropdown.contains(event.target)) set(false); });
    document.addEventListener('keydown', (event) => { if (event.key === 'Escape') set(false); });
  });

  // The tabs: a click on a tab's link moves is-active to its li and shows its panel (the element its data-panel names).
  (document.querySelectorAll('.tabs') || []).forEach(($tabs) => {
    const $items = $tabs.querySelectorAll('li');
    $items.forEach(($li) => {
      $li.querySelector('a').addEventListener('click', (event) => {
        event.preventDefault();
        $items.forEach((i) => { i.classList.remove('is-active'); const p = document.getElementById(i.dataset.panel || ''); if (p) p.hidden = true; });
        $li.classList.add('is-active');
        const $panel = document.getElementById($li.dataset.panel || '');
        if ($panel) $panel.hidden = false;
      });
    });
  });

  // The file input: the file's name in its .file-name.
  (document.querySelectorAll('.file input[type=file]') || []).forEach(($input) => {
    $input.addEventListener('change', () => {
      const $name = $input.closest('.file').querySelector('.file-name');
      if ($name && $input.files.length) $name.textContent = $input.files[0].name;
    });
  });

  // The upload's progress: a click on its button shows the button loading (is-loading) for as long as an upload of
  // the readings takes, about eight seconds, while the page's own interval timer fills the progress bar step by step
  // to 100%; then the button stops loading. An interval, not a chain of timeouts: a test tool that waits for the
  // page's pending timeouts after a click would otherwise wait through the whole upload and never see it loading.
  (document.querySelectorAll('[data-progress]') || []).forEach(($button) => {
    $button.addEventListener('click', () => {
      if ($button.classList.contains('is-loading')) return;
      const $bar = document.getElementById($button.dataset.progress);
      let v = 0;
      $bar.value = 0;
      $bar.textContent = '0%';
      $button.classList.add('is-loading');
      const timer = setInterval(() => {
        v += 5;
        $bar.value = v;
        $bar.textContent = `${v}%`;
        if (v >= 100) { clearInterval(timer); $button.classList.remove('is-loading'); }
      }, 400);
    });
  });
});
