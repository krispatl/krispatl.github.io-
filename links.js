(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('.identity h1, .intro, .contact, .channel, footer').forEach((element, index) => {
    element.animate([
      { opacity: 0, transform: 'translateX(-12px) skewX(-5deg)', filter: 'blur(3px)', offset: 0 },
      { opacity: 0.8, transform: 'translateX(7px) skewX(3deg)', filter: 'blur(0)', offset: 0.2 },
      { opacity: 0.35, transform: 'translateX(-4px)', offset: 0.35 },
      { opacity: 1, transform: 'translateX(3px)', offset: 0.5 },
      { opacity: 0.85, transform: 'translateX(-1px)', offset: 0.7 },
      { opacity: 1, transform: 'none', filter: 'none', offset: 1 }
    ], { duration: 480, delay: index * 65, easing: 'steps(1, end)', fill: 'backwards' });
  });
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
