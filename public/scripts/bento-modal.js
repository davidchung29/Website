// Bento modal: opens from experience rows flagged with data-modal-org.
// The org header is persistent. Media slides horizontally through the projects;
// the right panel lists every project at once and underlines the current one.
(function() {
  const overlay = document.getElementById('bentoOverlay');
  if (!overlay) return;

  const modal = overlay.querySelector('.bento-modal');
  const closeBtn = document.getElementById('bentoClose');
  const mediaEl = document.getElementById('bentoMedia');
  const copyEl = document.getElementById('bentoCopy');
  const prevBtn = document.getElementById('bentoPrev');
  const nextBtn = document.getElementById('bentoNext');
  const pagerEl = document.getElementById('bentoPager');
  const controlsEl = document.getElementById('bentoControls');
  const titleEl = document.getElementById('bentoTitle');
  const subtitleEl = document.getElementById('bentoSubtitle');
  const linksEl = document.getElementById('bentoLinks');
  const authorsEl = document.getElementById('bentoAuthors');

  const EXTERNAL_ICON =
    '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
    '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>' +
    '<polyline points="15 3 21 3 21 9"></polyline>' +
    '<line x1="10" y1="14" x2="21" y2="3"></line></svg>';

  let lastFocused = null;
  let index = 0;
  let count = 0;
  let locked = false;
  // Views carrying copy. Fewer than the slide count when several views describe
  // the same project, in which case the one block is not a per-slide selector.
  let copyIndexes = [];

  function el(tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  // X's widget script is loaded once, lazily, and reused across opens.
  let twitterPromise = null;
  function loadTwitter() {
    if (window.twttr && window.twttr.widgets) return Promise.resolve(window.twttr);
    if (twitterPromise) return twitterPromise;

    twitterPromise = new Promise(function(resolve, reject) {
      const s = document.createElement('script');
      s.src = 'https://platform.twitter.com/widgets.js';
      s.async = true;
      s.onload = function() { resolve(window.twttr); };
      s.onerror = reject;
      document.head.appendChild(s);
    });
    return twitterPromise;
  }

  function buildYouTube(src, label) {
    const box = el('div', 'bento-video');
    const shell = el('div', 'bento-video-frame');
    const clip = el('div', 'bento-video-clip');
    const frame = document.createElement('iframe');
    frame.src = src;
    frame.title = label + ' video';
    frame.allow =
      'autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    frame.allowFullscreen = true;
    clip.appendChild(frame);
    shell.appendChild(clip);
    box.appendChild(shell);
    return box;
  }

  // A framed web page or PDF, filling the tile and scrolling internally.
  function buildFrame(src, label, kind, media) {
    const shell = el('div', 'bento-doc');

    // Browsers without a built-in PDF viewer render an empty frame, so offer a
    // link rather than a blank panel.
    if (kind === 'pdf' && navigator.pdfViewerEnabled === false) {
      const fallback = el('a', 'bento-doc-fallback');
      fallback.href = src;
      fallback.target = '_blank';
      fallback.rel = 'noopener noreferrer';
      fallback.innerHTML = '<span>Open the paper</span>' + EXTERNAL_ICON;
      shell.appendChild(fallback);
      return shell;
    }

    // Sites that send frame-ancestors or X-Frame-Options cannot be embedded at
    // all — the browser renders a blank panel and there is no way around it, so
    // such a page declares noFrame and gets a link card instead.
    if (media && media.noFrame) {
      const fallback = el('a', 'bento-doc-fallback');
      fallback.href = src;
      fallback.target = '_blank';
      fallback.rel = 'noopener noreferrer';
      fallback.innerHTML =
        '<span>' + (media.linkText || 'Open the page') + '</span>' + EXTERNAL_ICON;
      shell.appendChild(fallback);
      return shell;
    }

    const frame = document.createElement('iframe');
    frame.src = src;
    frame.title = label + ' ' + kind;
    frame.referrerPolicy = 'no-referrer-when-downgrade';

    // A page with a declared full height renders whole in a non-scrolling
    // frame inside a scroller we own: the site's native scrollbar never
    // appears (we can't restyle it across the origin boundary) and our own
    // dot indicator works, since the scroll position is ours to read.
    if (kind === 'page' && media && media.pageHeight) {
      shell.classList.add('bento-doc--scroll');
      frame.setAttribute('scrolling', 'no');
      frame.style.height = media.pageHeight + 'px';
      const canvas = el('div', 'bento-doc-canvas');
      // The scaled footprint the scroller actually scrolls over (transforms
      // don't affect layout, so the canvas supplies the real size)
      canvas.style.width = Math.round(1100 * 0.47) + 'px';
      canvas.style.height = Math.round(media.pageHeight * 0.47) + 'px';
      canvas.appendChild(frame);
      const scroller = el('div', 'bento-doc-scroll');
      scroller.appendChild(canvas);
      shell.appendChild(scroller);
      return shell;
    }

    shell.appendChild(frame);
    return shell;
  }

  // A small dot on the host's right edge tracks the scroller's progress in
  // place of native scrollbars. It stretches with scroll velocity — faster
  // flicks pull it longer — and relaxes back round when the scroll settles.
  function attachScrollDot(host, scroller) {
    const dot = el('div', 'bento-scroll-dot');
    let lastTop = 0;
    let lastTime = 0;
    let relaxTimer = 0;
    let hideTimer = 0;
    const update = function () {
      const range = scroller.scrollHeight - scroller.clientHeight;
      if (range <= 0) { dot.style.opacity = '0'; return; }
      dot.style.opacity = '1';
      // Fades away once the scroll has been still for a moment, the way
      // overlay scrollbars do; the next scroll brings it straight back
      clearTimeout(hideTimer);
      hideTimer = setTimeout(function () { dot.style.opacity = '0'; }, 1000);
      const now = performance.now();
      const velocity = (scroller.scrollTop - lastTop) / Math.max(1, now - lastTime);
      lastTop = scroller.scrollTop;
      lastTime = now;
      const stretch = Math.min(2.4, 1 + Math.abs(velocity) * 0.1);
      // Travel shrinks to the scrollable distance: a short document's dot
      // drifts within a small band centred in the frame instead of sweeping
      // the whole edge, so the motion matches how much there is to scroll
      const track = scroller.clientHeight - 9 - 16;
      const travel = Math.min(track, range);
      const start = 8 + (track - travel) / 2;
      const y = start + (scroller.scrollTop / range) * travel;
      dot.style.transform = 'translateY(' + y + 'px) scaleY(' + stretch + ')';
      clearTimeout(relaxTimer);
      relaxTimer = setTimeout(function () {
        dot.style.transform = 'translateY(' + y + 'px) scaleY(1)';
      }, 140);
    };
    scroller.addEventListener('scroll', update, { passive: true });
    host.appendChild(dot);
    return update;
  }

  // Pre-rendered page images in a scroller we own. No iframe means no
  // cross-origin boundary: scrolling scrolls the paper, clicks land normally,
  // and paging only happens once the reader reaches an end.
  function buildPaper(media, label) {
    const shell = el('div', 'bento-paper');

    for (let i = 1; i <= media.pages; i++) {
      const img = document.createElement('img');
      img.className = 'bento-paper-page';
      img.src = media.path + String(i).padStart(2, '0') + '.png';
      img.alt = label + ' paper, page ' + i + ' of ' + media.pages;
      // Only the first page blocks paint; the rest stream in as needed
      img.loading = i === 1 ? 'eager' : 'lazy';
      img.decoding = 'async';
      img.width = 850;
      img.height = 1100;
      shell.appendChild(img);
    }

    return shell;
  }

  function buildTweet(url) {
    const holder = el('div', 'bento-tweet');



    // Fallback renders immediately and is swapped out once the widget mounts,
    // so a blocked or slow widgets.js still leaves something usable.
    const fallback = el('a', 'bento-tweet-fallback');
    fallback.href = url;
    fallback.target = '_blank';
    fallback.rel = 'noopener noreferrer';
    fallback.innerHTML = '<span>View post on X</span>' + EXTERNAL_ICON;
    holder.appendChild(fallback);

    const id = (url.match(/status\/(\d+)/) || [])[1];
    if (!id) return holder;

    loadTwitter().then(function(twttr) {
      return twttr.widgets.createTweet(id, holder, {
        // Always dark — the embed sits on the black media tile, not the page
        theme: 'dark',
        dnt: true,
        conversation: 'none',
        align: 'center',
        // X clamps this to its own 250–550 range
        width: 400
      });
    }).then(function(node) {
      if (node && fallback.parentNode === holder) holder.removeChild(fallback);
      fitTweet(holder);
    }).catch(function() {
      /* keep the fallback link */
    });

    return holder;
  }

  // X sizes the card from its own content, so it can come back taller than the
  // frame and lose its bottom edge. Scale it down to fit rather than clip.
  // Only ever shrinks: a card smaller than the frame is left at its true size.
  function fitTweet(holder) {
    const slide = holder.closest('.bento-slide');
    if (!slide) return;

    // Measure unscaled, or the previous scale would compound into the next one
    holder.style.setProperty('--bento-tweet-scale', '1');

    // Two frames: one for the widget's iframe to lay out, one for that layout
    // to land in the holder's measured height.
    requestAnimationFrame(function() {
      requestAnimationFrame(function() {
        const available = slide.clientHeight;
        const actual = holder.scrollHeight;
        if (!available || !actual) return;

        // A hair under the frame so the card's edge isn't flush with it
        const scale = Math.min(1, (available - 8) / actual);
        holder.style.setProperty('--bento-tweet-scale', String(scale));
      });
    });
  }

  // LinkedIn serves a fixed-size iframe rather than a responsive card, so the
  // post is rendered at its native size and scaled to fit the frame — the same
  // treatment the tweet gets, but with the dimensions known up front.
  function buildLinkedIn(media, label) {
    const holder = el('div', 'bento-post');

    const frame = document.createElement('iframe');
    frame.src = media.src;
    frame.title = label + ' post';
    frame.width = String(media.width || 504);
    frame.height = String(media.height || 627);
    frame.allowFullscreen = true;
    frame.setAttribute('frameborder', '0');
    // The height is tuned so the card's bottom border lands on the frame edge,
    // where the clip crops it; a stray scrollbar would reintroduce an edge.
    frame.setAttribute('scrolling', 'no');
    holder.appendChild(frame);

    // The embed's own dimensions drive the fit, so CSS can size it without
    // waiting on a measurement that cross-origin content would withhold.
    holder.style.setProperty('--bento-post-w', (media.width || 504) + 'px');
    holder.style.setProperty('--bento-post-h', (media.height || 627) + 'px');

    return holder;
  }

  // A local, self-contained page with a fixed-size stage (an animated tile),
  // rendered at its native size and scaled to fit the frame whole — the same
  // treatment the LinkedIn embed gets, reused for pages we host ourselves.
  function buildTile(media, label) {
    const holder = el('div', 'bento-post');
    const frame = document.createElement('iframe');
    frame.src = media.src;
    frame.title = label + ' demo';
    frame.width = String(media.width || 1000);
    frame.height = String(media.height || 1000);
    frame.setAttribute('frameborder', '0');
    frame.setAttribute('scrolling', 'no');
    holder.appendChild(frame);
    holder.style.setProperty('--bento-post-w', (media.width || 1000) + 'px');
    holder.style.setProperty('--bento-post-h', (media.height || 1000) + 'px');
    return holder;
  }

  // A plain figure: contained in the frame, on the ground the data names so
  // the tile reads as part of the image rather than letterboxing it.
  function buildImage(media, label) {
    const holder = el('div', 'bento-image');
    const img = document.createElement('img');
    img.src = media.src;
    img.alt = media.alt || label;
    img.loading = 'lazy';
    img.decoding = 'async';
    holder.appendChild(img);
    return holder;
  }

  function buildMedia(media, label) {
    const slide = el('div', 'bento-slide');
    // Any view can name its own ground, matching its content's background
    if (media && media.bg) slide.style.background = media.bg;
    if (media && media.type === 'youtube') {
      slide.appendChild(buildYouTube(media.src, label));
    } else if (media && media.type === 'tweet') {
      slide.classList.add('bento-slide--tweet');
      slide.appendChild(buildTweet(media.src));
    } else if (media && media.type === 'linkedin') {
      slide.classList.add('bento-slide--post');
      slide.appendChild(buildLinkedIn(media, label));
    } else if (media && media.type === 'frame') {
      slide.classList.add('bento-slide--post');
      slide.appendChild(buildTile(media, label));
    } else if (media && media.type === 'image') {
      slide.classList.add('bento-slide--image');
      slide.appendChild(buildImage(media, label));
    } else if (media && media.type === 'paper') {
      slide.classList.add('bento-slide--paper');
      // A lone page (an abstract) gets slimmer gutters so it reads larger
      if (media.pages === 1) slide.classList.add('bento-slide--paper-single');
      // Native scrollbars are hidden; a small dot on the right edge tracks
      // scroll progress instead, so the reader still knows where they are.
      const scroller = el('div', 'bento-paper-scroll');
      scroller.appendChild(buildPaper(media, label));
      slide.appendChild(scroller);
      const updateDot = attachScrollDot(slide, scroller);
      // Page images change scrollHeight as they arrive, so refresh then too
      scroller.querySelectorAll('img').forEach(function (img) {
        img.addEventListener('load', updateDot);
      });
    } else if (media && (media.type === 'page' || media.type === 'pdf')) {
      slide.classList.add('bento-slide--doc');
      const doc = buildFrame(media.src, label, media.type, media);
      slide.appendChild(doc);
      const docScroller = doc.querySelector('.bento-doc-scroll');
      if (docScroller) {
        const updateDocDot = attachScrollDot(doc, docScroller);
        const docFrame = doc.querySelector('iframe');
        if (docFrame) docFrame.addEventListener('load', updateDocDot);
      }
    }
    return slide;
  }

  // One project block in the right-hand list. Every project is rendered at once
  // so the panel never scrolls; only the heading underline tracks the media.
  // Descriptions may carry markdown-style [text](url) links; everything else
  // stays plain text (no HTML injection path from the data).
  function appendRichText(node, text) {
    const pattern = /\[([^\]]+)\]\(([^)]+)\)/g;
    let last = 0;
    let match;
    while ((match = pattern.exec(text))) {
      if (match.index > last) node.appendChild(document.createTextNode(text.slice(last, match.index)));
      const link = document.createElement('a');
      link.href = match[2];
      link.textContent = match[1];
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      node.appendChild(link);
      last = match.index + match[0].length;
    }
    if (last < text.length) node.appendChild(document.createTextNode(text.slice(last)));
  }

  function buildCopy(view) {
    const project = el('div', 'bento-project');

    const heading = el('h3', 'bento-project-heading');
    heading.textContent = view.heading || '';
    project.appendChild(heading);

    if (view.description) {
      const desc = el('p', 'bento-project-desc');
      appendRichText(desc, view.description);
      project.appendChild(desc);
    }

    return project;
  }

  // Per-view tile grounds, aligned with the views; '' falls back to the
  // stylesheet's ground for that modal.
  let panelBgs = [];

  // Reopening must orphan the previous open's loader callbacks and bar timer
  let loadEpoch = 0;
  let loaderTick = null;

  // The startup screen's bar, over the media tile until its embeds fetch.
  // Lazy-loading is off for the modal's iframes (built only on open), so
  // everything fetches at once and one bar can speak for all of it.
  function buildLoader() {
    const mediaPanel = mediaEl.closest('.bento-panel--media');
    if (!mediaPanel) return;

    const old = mediaPanel.querySelector('.bento-loading');
    if (old) old.remove();
    if (loaderTick) clearInterval(loaderTick);

    const loader = el('div', 'bento-loading');
    const track = el('div', 'loading-bar-container');
    const bar = el('div', 'loading-bar');
    track.appendChild(bar);
    loader.appendChild(track);
    mediaPanel.appendChild(loader);

    const epoch = ++loadEpoch;
    const start = performance.now();

    // Trickles toward 90% on a fixed timeline, like the startup bar; the
    // final 10% is reserved for the actual ready signal.
    loaderTick = setInterval(function() {
      const progress = Math.min((performance.now() - start) / 2000, 0.9);
      bar.style.width = (progress * 100) + '%';
    }, 16);

    const waits = [];
    mediaEl.querySelectorAll('iframe').forEach(function(frame) {
      waits.push(new Promise(function(resolve) {
        frame.addEventListener('load', resolve, { once: true });
        frame.addEventListener('error', resolve, { once: true });
      }));
    });
    // Plain figures, and the paper's first page (the rest stream in on scroll)
    mediaEl
      .querySelectorAll('.bento-image img, .bento-paper-page:first-child')
      .forEach(function(img) {
        if (img.complete) return;
        waits.push(new Promise(function(resolve) {
          img.addEventListener('load', resolve, { once: true });
          img.addEventListener('error', resolve, { once: true });
        }));
      });

    // A slow or blocked embed must never trap the modal behind the bar
    const bail = new Promise(function(resolve) { setTimeout(resolve, 4000); });

    Promise.race([Promise.all(waits), bail]).then(function() {
      clearInterval(loaderTick);
      if (epoch !== loadEpoch) return;
      bar.style.width = '100%';
      // Long enough for the filled bar to register before the fade
      setTimeout(function() {
        if (epoch !== loadEpoch) return;
        loader.classList.add('hidden');
      }, 250);
    });
  }

  function show(next) {
    if (next < 0 || next >= count || next === index) return;
    index = next;
    render();
  }

  // Media rides a horizontal track; the copy list just marks the current entry.
  function render() {
    // Percentages resolve against the track's own width, which is count frames
    // wide — so one frame is 100/count of it, not a flat 100%.
    const shift = count ? (-index * 100) / count : 0;
    mediaEl.style.transform = 'translate3d(' + shift + '%, 0, 0)';

    // The whole tile — inset ring and control band too — takes the active
    // view's ground, cross-fading in step with the slide
    const mediaPanel = mediaEl.closest('.bento-panel--media');
    if (mediaPanel) mediaPanel.style.background = panelBgs[index] || '';

    mediaEl.querySelectorAll('.bento-slide').forEach(function(slide, i) {
      slide.classList.toggle('is-active', i === index);
    });

    // With one shared block there is nothing to track, so it stays plain.
    // Otherwise the active block is the last one at or before this slide.
    const activeCopy = copyIndexes.length > 1
      ? copyIndexes.filter(function(i) { return i <= index; }).length - 1
      : -1;

    copyEl.querySelectorAll('.bento-project').forEach(function(project, i) {
      project.classList.toggle('is-active', i === activeCopy);
    });

    pagerEl.querySelectorAll('.bento-dot').forEach(function(dot, i) {
      dot.classList.toggle('is-active', i === index);
      dot.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });

    // Non-wrapping at the ends, the way Apple's carousels dim an unavailable
    // arrow. The arrows stay in place rather than hiding: the bar is centred on
    // the pager, so removing one would shift the whole row off-centre.
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === count - 1;
  }

  // Role and date joined with a comma when the pair fits the panel's width
  // on one line; stacked on two lines (no comma) when it would wrap.
  let subtitleParts = [];

  function renderSubtitle() {
    subtitleEl.textContent = '';
    if (!subtitleParts.length) return;

    // Try the one-line form first and keep it if nothing overflows
    subtitleEl.style.whiteSpace = 'nowrap';
    appendRichText(subtitleEl, subtitleParts.join(', '));
    if (subtitleEl.scrollWidth <= subtitleEl.clientWidth) return;

    subtitleEl.textContent = '';
    subtitleEl.style.whiteSpace = 'pre-line';
    subtitleParts.forEach(function(line, i) {
      if (i > 0) subtitleEl.appendChild(document.createTextNode('\n'));
      appendRichText(subtitleEl, line);
    });
  }

  window.addEventListener('resize', function() {
    if (!overlay.hidden) renderSubtitle();
  });

  function populate(item) {
    mediaEl.innerHTML = '';
    copyEl.innerHTML = '';
    pagerEl.innerHTML = '';

    titleEl.textContent = item.dataset.modalOrg || '';
    const role = item.dataset.modalRole || '';
    const date = item.dataset.modalDate || '';
    subtitleParts = [role, date].filter(Boolean);
    renderSubtitle();

    // Author byline: linked where a profile exists, bold and unlinked where not
    authorsEl.innerHTML = '';
    let authors = [];
    try {
      authors = JSON.parse(item.dataset.modalAuthors || '[]');
    } catch (err) {
      authors = [];
    }

    authors.forEach(function(author, i) {
      if (i > 0) authorsEl.appendChild(document.createTextNode(', '));

      if (author.url) {
        const a = el('a', 'bento-author' + (author.self ? ' bento-author--self' : ''));
        a.href = author.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.textContent = author.name;
        authorsEl.appendChild(a);
      } else {
        const strong = el('strong', 'bento-author bento-author--self');
        strong.textContent = author.name;
        authorsEl.appendChild(strong);
      }
    });

    authorsEl.hidden = authors.length === 0;

    linksEl.innerHTML = '';
    let links = [];
    try {
      links = JSON.parse(item.dataset.modalLinks || '[]');
    } catch (err) {
      links = [];
    }
    links.forEach(function(link) {
      const a = el('a', 'bento-link');
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.innerHTML = '<span>' + link.text + '</span>' + EXTERNAL_ICON;
      linksEl.appendChild(a);
    });

    let views = [];
    try {
      views = JSON.parse(item.dataset.modalViews || '[]');
    } catch (err) {
      views = [];
    }

    const label = item.dataset.modalOrg || '';
    count = views.length;
    index = 0;

    // A view can name its own ground (media.bg, matching its content's
    // background); the whole tile takes it — inset ring and control band
    // included — and render() keeps it tracking the active slide.
    panelBgs = views.map(function(view) {
      return (view.media && view.media.bg) || '';
    });

    // The track is as wide as the view count so each slide occupies one frame
    mediaEl.style.width = (count * 100) + '%';
    mediaEl.style.setProperty('--bento-count', String(count || 1));
    // Re-entry starts at the first view, so skip the slide animation this time
    mediaEl.classList.add('is-instant');

    // A view with no copy of its own is another angle on the previous project,
    // so it reuses that block rather than repeating it.
    copyIndexes = [];
    views.forEach(function(view, i) {
      if ((view.copy && view.copy.length) || view.heading || view.description) copyIndexes.push(i);
    });
    // When every slide shares one block, that block describes the whole modal
    // and is not a selector: no highlight, no click target.
    const copyIsSelector = copyIndexes.length > 1;

    views.forEach(function(view, i) {
      mediaEl.appendChild(buildMedia(view.media, label));

      // A view may carry several copy blocks (view.copy), e.g. Classes and
      // Activities under one slide; a bare heading/description is one block.
      const blocks = (view.copy && view.copy.length)
        ? view.copy
        : ((view.heading || view.description) ? [view] : []);
      blocks.forEach(function(block) {
        const copy = buildCopy(block);
        if (copyIsSelector) {
          // Clicking a project jumps the media straight to it
          copy.classList.add('is-selectable');
          copy.addEventListener('click', function() { goTo(i); });
        }
        copyEl.appendChild(copy);
      });

      // Each dot targets its own view rather than just advancing, so the
      // indicator doubles as a control — matching the arrows either side.
      const dot = el('button', 'bento-dot');
      dot.type = 'button';
      dot.setAttribute('role', 'tab');
      dot.setAttribute('aria-label', view.heading || 'View ' + (i + 1));
      dot.addEventListener('click', function(e) {
        e.stopPropagation();
        goTo(i);
      });
      pagerEl.appendChild(dot);
    });

    // A single-view modal has nothing to page, so the whole bar goes away and
    // the media reclaims that height.
    controlsEl.hidden = count < 2;
    buildLoader();
    render();
    // Next frame, once the reset transform has landed, restore the transition
    requestAnimationFrame(function() {
      requestAnimationFrame(function() { mediaEl.classList.remove('is-instant'); });
    });
  }

  function goTo(next) {
    if (locked) return;
    if (next < 0 || next >= count || next === index) return;

    locked = true;
    show(next);
    // Matches the slide duration so one gesture advances one view
    setTimeout(function() { locked = false; }, 600);
  }

  // Clamped rather than wrapping: the arrows disable at the ends, so a gesture
  // past the last view should hold there instead of snapping back to the first.
  function step(delta) {
    if (!count) return;
    goTo(Math.max(0, Math.min(count - 1, index + delta)));
  }

  function open(item) {
    lastFocused = document.activeElement;
    populate(item);
    overlay.hidden = false;
    // The fit measurement needs real layout, which only exists once shown
    renderSubtitle();

    // Force reflow so the opacity/scale transition runs from its start value
    overlay.offsetHeight;

    overlay.classList.add('open');
    document.body.classList.add('bento-open');
    // Focus the dialog itself, not the close button: focusing a button draws a
    // focus ring even when opened by mouse. Escape and the arrow keys are bound
    // at the document level, so keyboard control still works from here.
    modal.focus();
  }

  function close() {
    overlay.classList.remove('open');
    document.body.classList.remove('bento-open');

    // Must outlast the sheet's slide-down, or it vanishes mid-flight
    setTimeout(function() {
      if (!overlay.classList.contains('open')) {
        overlay.hidden = true;
        // Drop the iframes so video/audio stops rather than playing on unseen
        mediaEl.innerHTML = '';
        copyEl.innerHTML = '';
      }
    }, 550);

    if (lastFocused) lastFocused.focus();
  }

  document.querySelectorAll('.modal-item').forEach(function(item) {
    item.addEventListener('click', function(e) {
      e.preventDefault();
      open(item);
    });
  });

  prevBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    step(-1);
  });

  nextBtn.addEventListener('click', function(e) {
    e.stopPropagation();
    step(1);
  });

  closeBtn.addEventListener('click', close);

  overlay.addEventListener('click', function(e) {
    if (!modal.contains(e.target)) close();
  });

  // The frame's height changes with the window, so the card is re-fitted to it
  let resizeTimer = null;
  window.addEventListener('resize', function() {
    if (overlay.hidden) return;
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
      mediaEl.querySelectorAll('.bento-tweet').forEach(fitTweet);
    }, 150);
  });

  // Horizontal wheel/trackpad intent pages the carousel. Bound to the window
  // because a cross-origin embed swallows the event before it reaches the modal
  // — with the cursor over the tweet, a modal-scoped listener never fires.
  // Vertical deltas are left alone so the paper and tweet slides still scroll.
  window.addEventListener('wheel', function(e) {
    if (overlay.hidden || count < 2) return;
    // Only a decisively sideways gesture navigates
    if (Math.abs(e.deltaX) < 12 || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;

    if (e.cancelable) e.preventDefault();
    step(e.deltaX > 0 ? 1 : -1);
  }, { passive: false });

  // Horizontal swipe pages; a mostly-vertical swipe is left to the slide.
  let touchStart = null;
  modal.addEventListener('touchstart', function(e) {
    touchStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  }, { passive: true });

  modal.addEventListener('touchend', function(e) {
    if (touchStart === null) return;
    const dx = touchStart.x - e.changedTouches[0].clientX;
    const dy = touchStart.y - e.changedTouches[0].clientY;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) step(dx > 0 ? 1 : -1);
    touchStart = null;
  }, { passive: true });

  document.addEventListener('keydown', function(e) {
    if (overlay.hidden) return;
    if (e.key === 'Escape') {
      close();
    } else if (e.key === 'ArrowRight' || e.key === 'PageDown') {
      e.preventDefault();
      step(1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      step(-1);
    }
  });
})();
