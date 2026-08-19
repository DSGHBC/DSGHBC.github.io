/* ── 侧栏折叠 ─────────────────────────────────── */
function foldLeft() {
    var side = document.getElementById('leftSide');
    var btn  = document.getElementById('leftBtn');

    var nowFolded = side.classList.toggle('folded');
    btn.classList.toggle('show', nowFolded);
    btn.setAttribute('aria-expanded', String(!nowFolded));
    saveSidebarState('post-left-open', !nowFolded);
    syncDrawerState();
}

function foldRight() {
    var toc = document.getElementById('rightToc');
    var btn = document.getElementById('rightBtn');

    var nowFolded = toc.classList.toggle('folded');
    btn.classList.toggle('show', nowFolded);
    btn.setAttribute('aria-expanded', String(!nowFolded));
    saveSidebarState('post-right-open', !nowFolded);
    syncDrawerState();
}

function saveSidebarState(key, isOpen) {
    try {
        localStorage.setItem(key, String(isOpen));
    } catch (error) {
        // 隐私模式或存储被禁用时，侧栏仍可在当前页面正常使用。
    }
}

function readSidebarState(key) {
    try {
        return localStorage.getItem(key) === 'true';
    } catch (error) {
        return false;
    }
}

function syncDrawerState() {
    var layout = document.getElementById('postLayout');
    var leftOpen = !document.getElementById('leftSide').classList.contains('folded');
    var rightOpen = !document.getElementById('rightToc').classList.contains('folded');
    var drawerOpen = leftOpen || rightOpen;
    layout.classList.toggle('drawer-open', drawerOpen);
    document.body.classList.toggle('post-drawer-open', drawerOpen && window.innerWidth <= 1000);
}

function closeSidebars() {
    var leftSide = document.getElementById('leftSide');
    var rightToc = document.getElementById('rightToc');
    var leftBtn = document.getElementById('leftBtn');
    var rightBtn = document.getElementById('rightBtn');

    leftSide.classList.add('folded');
    rightToc.classList.add('folded');
    leftBtn.classList.add('show');
    rightBtn.classList.add('show');
    leftBtn.setAttribute('aria-expanded', 'false');
    rightBtn.setAttribute('aria-expanded', 'false');
    saveSidebarState('post-left-open', false);
    saveSidebarState('post-right-open', false);
    syncDrawerState();
}

/* ── 浮钮拖拽 ─────────────────────────────────── */
function makeDraggable(btn) {
    var startY = 0, startTop = 0, dragging = false;

    function onStart(e) {
        dragging = true;
        var y = e.touches ? e.touches[0].clientY : e.clientY;
        startY = y;
        startTop = parseInt(getComputedStyle(btn).top, 10) || btn.getBoundingClientRect().top;
        btn.style.transition = 'none';
        btn.style.cursor = 'grabbing';
        e.preventDefault();
    }

    function onMove(e) {
        if (!dragging) return;
        var y = e.touches ? e.touches[0].clientY : e.clientY;
        var dy = y - startY;
        var newTop = startTop + dy;
        var minY = 56;                           // nav-h + gap
        var maxY = window.innerHeight - 56;      // bottom gap
        newTop = Math.max(minY, Math.min(maxY, newTop));
        btn.style.top = newTop + 'px';
    }

    function onEnd() {
        if (!dragging) return;
        dragging = false;
        btn.style.transition = '';
        btn.style.cursor = '';
        localStorage.setItem(btn.id + '-top', btn.style.top);
    }

    btn.addEventListener('mousedown', onStart);
    btn.addEventListener('touchstart', onStart, { passive: false });
    document.addEventListener('mousemove', onMove);
    document.addEventListener('touchmove', onMove, { passive: false });
    document.addEventListener('mouseup', onEnd);
    document.addEventListener('touchend', onEnd);
}

function restoreBtnPosition(btn) {
    var saved = localStorage.getItem(btn.id + '-top');
    if (saved) btn.style.top = saved;
}

/* ── 初始状态 ─────────────────────────────────── */
function initSidebars() {
    var leftSide  = document.getElementById('leftSide');
    var leftBtn   = document.getElementById('leftBtn');
    var rightToc  = document.getElementById('rightToc');
    var rightBtn  = document.getElementById('rightBtn');
    var overlay   = document.getElementById('postOverlay');

    var leftOpen = readSidebarState('post-left-open');
    var rightOpen = readSidebarState('post-right-open');

    leftSide.classList.toggle('folded', !leftOpen);
    rightToc.classList.toggle('folded', !rightOpen);
    leftBtn.classList.toggle('show', !leftOpen);
    rightBtn.classList.toggle('show', !rightOpen);
    leftBtn.setAttribute('aria-expanded', String(leftOpen));
    rightBtn.setAttribute('aria-expanded', String(rightOpen));
    overlay.addEventListener('click', closeSidebars);

    // 如果文章没有标题（无目录），隐藏右侧入口。
    var headings = document.querySelectorAll('#content h1, #content h2, #content h3');
    if (!headings.length) {
        rightToc.style.display = 'none';
        rightBtn.style.display = 'none';
    }

    syncDrawerState();
}

/* ── 目录生成 ─────────────────────────────────── */
function buildToc() {
    var toc = document.getElementById('rightToc');
    var content = document.getElementById('content');
    var tocList = document.getElementById('tocList');
    var rightBtn = document.getElementById('rightBtn');

    var headings = content.querySelectorAll('h1, h2, h3');

    if (!headings.length) {
        toc.style.display = 'none';
        rightBtn.style.display = 'none';
        return;
    }

    headings.forEach(function(heading, index) {
        heading.id = 'heading-' + index;

        var li = document.createElement('li');
        li.innerHTML = heading.innerHTML;
        li.dataset.index = index;

        var indent = { H1: 0, H2: 14, H3: 28 }[heading.tagName] || 0;
        if (indent) li.style.marginLeft = indent + 'px';

        li.addEventListener('click', function() {
            heading.scrollIntoView({ behavior: 'smooth' });
        });

        tocList.appendChild(li);
    });
}

function highlightToc() {
    var content = document.getElementById('content');
    var headings = content.querySelectorAll('h1, h2, h3');
    var tocItems = document.querySelectorAll('#tocList li');

    if (!headings.length || !tocItems.length) return;

    var threshold = 72; // nav-h(52) + buffer
    var currentIndex = 0;
    for (var i = 0; i < headings.length; i++) {
        if (headings[i].getBoundingClientRect().top > threshold) break;
        currentIndex = i;
    }

    tocItems.forEach(function(item) { item.classList.remove('active'); });
    if (tocItems[currentIndex]) {
        tocItems[currentIndex].classList.add('active');
    }
}

/* ── 启动 ─────────────────────────────────────── */
window.addEventListener('DOMContentLoaded', function() {
    initSidebars();
    buildToc();
    highlightToc();

    var leftBtn  = document.getElementById('leftBtn');
    var rightBtn = document.getElementById('rightBtn');
    if (window.innerWidth > 1000) {
        makeDraggable(leftBtn);
        makeDraggable(rightBtn);
        restoreBtnPosition(leftBtn);
        restoreBtnPosition(rightBtn);
    }
});

window.addEventListener('scroll', highlightToc, { passive: true });
