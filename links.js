(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const title = document.getElementById('siteTitle');
  if (!title) return;
  const lines = [...title.querySelectorAll('.name-line')];
  const names = lines.map(line => line.textContent);
  const glyphs = '█▓▒░<>/\\|=+*#@%&$?!01';
  const length = names.join('').length;
  let frame = 0;
  function scramble() {
    const settled = Math.floor((++frame / 30) * length);
    let offset = 0;
    lines.forEach((line, index) => {
      line.textContent = [...names[index]].map((letter, i) =>
        offset + i < settled ? letter : glyphs[Math.floor(Math.random() * glyphs.length)]
      ).join('');
      offset += names[index].length;
    });
    if (settled < length) requestAnimationFrame(scramble);
  }
  requestAnimationFrame(scramble);
})();
