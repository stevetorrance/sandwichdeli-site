// Name, mode, then ground, panel, ink, muted, line, accent, primary.
const flavours = [
  ['Warm cream', 'light', '#FBF5E9', '#F3EAD7', '#2B2118', '#6B5B4B', '#DCCFB6', '#B4540A', '#8C2F1B'],
  ['Classic dark', 'dark', '#1C2420', '#27322D', '#FFFFFF', '#C3CBC5', '#3F4E46', '#F2A33A', '#C7361F'],
  ['Garden green', 'light', '#B5DDB9', '#F0F9F0', '#10281A', '#365240', '#9CC9A2', '#14613A', '#1B7A45'],
  ['Orange zest', 'light', '#FFA64D', '#FFF1DF', '#2B1505', '#5C3414', '#F0B676', '#972D00', '#C43C00'],
  ['Midnight blue', 'dark', '#14181F', '#1E2530', '#F4F6FA', '#B7C0CE', '#38445A', '#5BA8F0', '#2F6FD0'],
  ['Latte', 'light', '#EBDCC8', '#F8F0E5', '#2C1B10', '#5E4634', '#CDB596', '#7A4A24', '#4A2C1A'],
  ['Seaside', 'light', '#F2F7F9', '#FFFFFF', '#14252E', '#4C606B', '#CFDDE3', '#0B6E80', '#12507A'],
  ['Berry', 'light', '#FBF4F6', '#FFFFFF', '#2A1B22', '#6A5560', '#E5D2D9', '#9B2257', '#7A1B45'],
  ['High contrast', 'light', '#FFFFFF', '#FFFFFF', '#000000', '#1F1F1F', '#000000', '#0033A0', '#000000']
];
const parts = ['ground', 'panel', 'ink', 'muted', 'line', 'accent', 'primary'];
const tray = document.getElementById('swatches');

flavours.forEach(([name, mode, ...colours], n) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.setAttribute('aria-pressed', n === 0);
  const dot = document.createElement('i');
  dot.style.background = `linear-gradient(135deg, ${colours[0]} 50%, ${colours[6]} 50%)`;
  button.append(dot, name);
  button.addEventListener('click', () => {
    const root = document.documentElement;
    root.dataset.mode = mode;
    parts.forEach((part, i) => root.style.setProperty('--' + part, colours[i]));
    document.querySelector('meta[name=theme-color]').content = colours[0];
    tray.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === button));
  });
  tray.append(button);
});
