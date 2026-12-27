// The flavours, shared by the front page and the demo. Name, mode, then ground, panel, ink, muted, line, accent, primary.
const flavours = [
  ['Clotted cream', 'light', '#FBF5E9', '#F3EAD7', '#2B2118', '#6B5B4B', '#DCCFB6', '#B4540A', '#8C2F1B'],
  ['Black olive', 'dark', '#1C2420', '#27322D', '#FFFFFF', '#C3CBC5', '#3F4E46', '#F2A33A', '#C7361F'],
  ['Avocado', 'light', '#B5DDB9', '#F0F9F0', '#10281A', '#365240', '#9CC9A2', '#14613A', '#1B7A45'],
  ['Orange zest', 'light', '#FFA64D', '#FFF1DF', '#2B1505', '#5C3414', '#F0B676', '#972D00', '#C43C00'],
  ['Blueberry', 'dark', '#14181F', '#1E2530', '#F4F6FA', '#B7C0CE', '#38445A', '#5BA8F0', '#2F6FD0'],
  ['Latte', 'light', '#EBDCC8', '#F8F0E5', '#2C1B10', '#5E4634', '#CDB596', '#7A4A24', '#4A2C1A'],
  ['Sea salt', 'light', '#F2F7F9', '#FFFFFF', '#14252E', '#4C606B', '#CFDDE3', '#0B6E80', '#12507A'],
  ['Beetroot', 'light', '#FBF4F6', '#FFFFFF', '#2A1B22', '#6A5560', '#E5D2D9', '#9B2257', '#7A1B45'],
  ['High contrast', 'light', '#FFFFFF', '#FFFFFF', '#000000', '#1F1F1F', '#000000', '#0033A0', '#000000']
];

function wearFlavour(name) {
  const [, mode, ...colours] = flavours.find(f => f[0] === name) || flavours[0];
  const root = document.documentElement;
  root.dataset.mode = mode;
  ['ground', 'panel', 'ink', 'muted', 'line', 'accent', 'primary'].forEach((part, i) => root.style.setProperty('--' + part, colours[i]));
  document.querySelector('meta[name=theme-color]').content = colours[0];
  try { sessionStorage.setItem('flavour', name); } catch (e) { /* private browsing: just don't remember it */ }
}

// Remembered from page to page until the tab is closed.
let flavourNow = flavours[0][0];
try { flavourNow = sessionStorage.getItem('flavour') || flavourNow; } catch (e) { /* as above */ }
if (!flavours.some(f => f[0] === flavourNow)) flavourNow = flavours[0][0];
wearFlavour(flavourNow);
