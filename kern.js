// The type's own kerning, given back to words cut into letters for their animation: a browser kerns only letters that stand side by side in one run of text,
// so each letter that is its own element is moved by exactly the amount the font sets for it and the next letter (measured with the font itself), and the word looks as it was drawn
(() => {
  const cv = document.createElement('canvas').getContext('2d');
  const isLetter = el => el.nodeType === 1 && el.childElementCount === 0 && [...el.textContent].length === 1;
  function kern(box) {
    const L = [...box.children]; if (L.length < 2 || !L.every(isLetter) || L.some(l => l.style.marginLeft || l.style.marginRight)) return;   // only words cut into single letters, and none set by hand already
    const cs = getComputedStyle(L[0]), fs = parseFloat(cs.fontSize); if (!fs) return;
    cv.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; if ('fontKerning' in cv) cv.fontKerning = 'normal'; if ('letterSpacing' in cv) cv.letterSpacing = '0px';
    const up = cs.textTransform === 'uppercase', ch = l => { const t = l.textContent.replace(/ /g, ' '); return up ? t.toUpperCase() : t; };
    for (let i = 0; i < L.length - 1; i++) { const a = ch(L[i]), b = ch(L[i + 1]); if (a === ' ' || b === ' ') continue;
      const k = cv.measureText(a + b).width - cv.measureText(a).width - cv.measureText(b).width; if (Math.abs(k) > .01 * fs / 10) L[i].style.marginRight = (k / fs).toFixed(4) + 'em'; }
    box.dataset.kerned = '1'; }
  const scan = root => { (root.querySelectorAll ? root : document).querySelectorAll('*:not([data-kerned])').forEach(el => { if (el.childElementCount > 1 && el.firstElementChild && isLetter(el.firstElementChild)) kern(el); }); if (root.nodeType === 1 && root.childElementCount > 1 && !root.dataset.kerned) kern(root); };
  let q = new Set(), t = 0; const flush = () => { t = 0; const s = q; q = new Set(); s.forEach(n => n.isConnected && scan(n)); };
  const run = () => { scan(document.body); new MutationObserver(ms => { ms.forEach(m => { const n = m.target; if (n.nodeType === 1) q.add(n); }); if (!t) t = requestAnimationFrame(flush); }).observe(document.body, { childList: true, subtree: true }); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { if (document.readyState === 'loading') addEventListener('DOMContentLoaded', run); else run(); });
})();
