// "Pick a flavour" on the front page.
const tray = document.getElementById('swatches');

flavours.forEach(([name, , ...colours]) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-pressed', name === flavourNow);
  const dot = document.createElement('i');
  dot.style.background = `linear-gradient(135deg, ${colours[0]} 50%, ${colours[6]} 50%)`;
  button.append(dot, name);
  button.addEventListener('click', () => {
    wearFlavour(name);
    tray.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  });
  tray.append(button);
});
