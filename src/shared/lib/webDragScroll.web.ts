// react-native-web 의 가로 ScrollView/FlatList 는 마우스로 끌 수 없어서(트랙패드·shift+휠만 됨)
// 문서 전체에 한 번만 걸어 두고, 마우스로 누른 곳에서 가장 가까운 가로 스크롤 영역을 끌어 넘긴다.
// pagingEnabled(scroll-snap) 목록은 놓을 때 끈 방향으로 한 장씩 맞춘다.

const DRAG_THRESHOLD = 5; // 이만큼 움직여야 끌기로 본다 (그 전엔 그냥 탭)
const PAGE_FLIP_RATIO = 0.15; // 한 장 너비의 이 비율 넘게 끌면 다음/이전 장으로

interface DragSession {
  el: HTMLElement;
  startX: number;
  startY: number;
  startScrollLeft: number;
  dragging: boolean;
  paging: boolean;
  prevSnap: string;
  prevBehavior: string;
}

let installed = false;
let session: DragSession | null = null;
let prevBodyUserSelect = "";
let prevBodyCursor = "";

function isEditable(target: Element) {
  return !!target.closest("input, textarea, select, [contenteditable='true']");
}

function findHorizontalScroller(target: Element | null): HTMLElement | null {
  let el: Element | null = target;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el instanceof HTMLElement && el.scrollWidth > el.clientWidth + 1) {
      const overflowX = getComputedStyle(el).overflowX;
      if (overflowX === "auto" || overflowX === "scroll") return el;
    }
    el = el.parentElement;
  }
  return null;
}

// 끌고 놓으면 그 자리 Pressable 의 click(onPress)이 뒤따라 오므로 한 번 막는다.
// 놓은 자리가 달라 click 이 안 오면 다음 mousedown 에서 풀어 다음 탭은 막지 않는다
let blockClick = false;

function onClickCapture(event: MouseEvent) {
  if (!blockClick) return;
  blockClick = false;
  event.preventDefault();
  event.stopPropagation();
  event.stopImmediatePropagation();
}

function onMouseDown(event: MouseEvent) {
  blockClick = false;
  if (event.button !== 0 || event.ctrlKey || event.metaKey) return;
  const target = event.target;
  if (!(target instanceof Element) || isEditable(target)) return;
  const el = findHorizontalScroller(target);
  if (!el) return;
  const style = getComputedStyle(el);
  session = {
    el,
    startX: event.clientX,
    startY: event.clientY,
    startScrollLeft: el.scrollLeft,
    dragging: false,
    paging: style.scrollSnapType.includes("mandatory"),
    prevSnap: el.style.scrollSnapType,
    prevBehavior: el.style.scrollBehavior,
  };
}

function startDragging(s: DragSession) {
  s.dragging = true;
  // 끄는 동안 손을 따라오게 스냅·부드러운 스크롤을 잠시 끈다
  s.el.style.scrollSnapType = "none";
  s.el.style.scrollBehavior = "auto";
  prevBodyUserSelect = document.body.style.userSelect;
  prevBodyCursor = document.body.style.cursor;
  document.body.style.userSelect = "none";
  document.body.style.cursor = "grabbing";
  window.getSelection()?.removeAllRanges();
}

function onMouseMove(event: MouseEvent) {
  const s = session;
  if (!s) return;
  if ((event.buttons & 1) === 0) {
    finish();
    return;
  }
  const dx = event.clientX - s.startX;
  if (!s.dragging) {
    const dy = event.clientY - s.startY;
    if (Math.abs(dx) < DRAG_THRESHOLD) return;
    // 세로로 더 많이 움직였으면 가로 끌기가 아님
    if (Math.abs(dy) > Math.abs(dx)) {
      session = null;
      return;
    }
    startDragging(s);
  }
  event.preventDefault();
  s.el.scrollLeft = s.startScrollLeft - dx;
}

function finish() {
  const s = session;
  session = null;
  if (!s || !s.dragging) return;

  document.body.style.userSelect = prevBodyUserSelect;
  document.body.style.cursor = prevBodyCursor;
  blockClick = true;

  const { el } = s;
  const restore = () => {
    el.style.scrollSnapType = s.prevSnap;
    el.style.scrollBehavior = s.prevBehavior;
  };
  if (!s.paging || el.clientWidth === 0) {
    restore();
    return;
  }

  const pageWidth = el.clientWidth;
  const lastPage = Math.max(0, Math.ceil((el.scrollWidth - pageWidth) / pageWidth));
  const startPage = Math.round(s.startScrollLeft / pageWidth);
  const moved = el.scrollLeft - s.startScrollLeft;
  let page = startPage;
  if (Math.abs(moved) > pageWidth * PAGE_FLIP_RATIO) {
    page = startPage + Math.sign(moved) * Math.max(1, Math.round(Math.abs(moved) / pageWidth));
  }
  page = Math.min(lastPage, Math.max(0, page));

  // 맞춰 넘어간 뒤에 스냅을 되돌린다 (먼저 되돌리면 가까운 장으로 튀어 버림)
  let restored = false;
  const done = () => {
    if (restored) return;
    restored = true;
    el.removeEventListener("scrollend", done);
    restore();
  };
  el.addEventListener("scrollend", done);
  setTimeout(done, 600);
  el.scrollTo({ left: page * pageWidth, behavior: "smooth" });
}

function onDragStart(event: DragEvent) {
  // 이미지 기본 끌기(고스트 이미지)가 mousemove 를 가로채지 않게
  if (session) event.preventDefault();
}

export function installWebDragScroll() {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener("mousedown", onMouseDown, true);
  window.addEventListener("mousemove", onMouseMove, { passive: false });
  window.addEventListener("mouseup", finish);
  window.addEventListener("blur", finish);
  window.addEventListener("click", onClickCapture, true);
  document.addEventListener("dragstart", onDragStart, true);
}
