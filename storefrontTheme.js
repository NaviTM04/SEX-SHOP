// Capas del modo oscuro: fondo de página, tarjeta, relieve y líneas visibles.
const NIGHT = '140d10', SURFACE = '21171b', RAISED = '2d2025', STRONG = '46333a', LINE = '44323a';

function themedColor(color, foreground, border, raised) {
  let hex = ({ white: 'ffffff', black: '000000' })[color.toLowerCase()] ?? color.slice(1);
  if (hex.length < 5) hex = [...hex].map(char => char + char).join('');
  const [r, g, b] = hex.match(/../g).slice(0, 3).map(channel => parseInt(channel, 16));
  const lightness = (r * .2126 + g * .7152 + b * .0722) / 255;
  let dark;
  if (foreground && lightness < .55) {
    dark = r > g * 1.6 && r > 100 ? 'ff859a' : lightness < .25 ? 'fff4f6' : 'd8c6cb';
  } else if (border && lightness > .72) {
    dark = lightness > .985 ? NIGHT : LINE;
  } else if (!foreground && lightness > .72) {
    dark = lightness > .96 ? (raised ? SURFACE : NIGHT) : lightness > .88 ? RAISED : STRONG;
  }
  return dark ? 'light-dark(' + color + ', #' + dark + hex.slice(6) + ')' : color;
}

// Adapt legacy storefront declarations in place so responsive and lazy-loaded
// rules keep their original cascade. Preserve images, shadows and brand fills.
export default function storefrontTheme() {
  return {
    postcssPlugin: 'osadia-color-scheme',
    Once(root) {
      root.walkDecls(decl => {
        if (decl.value.includes('light-dark(')) return;
        const foreground = decl.prop === 'color';
        if (!foreground && !/^(background(-color|-image)?|border(-[\w-]+)?|outline(-color)?)$/.test(decl.prop)) return;
        const border = /^(border|outline)/.test(decl.prop);
        // Un fondo claro con esquinas redondeadas o sombra es una tarjeta, no la página.
        const raised = !border && decl.parent.nodes.some(node => /^(border-radius|box-shadow)$/.test(node.prop) && !/^(0|none)$/.test(node.value));
        const value = decl.value.replace(/url\([^)]*\)|#[\da-f]{3,8}\b|\bwhite\b|\bblack\b/gi,
          token => token.startsWith('url(') ? token : themedColor(token, foreground, border, raised));
        if (value !== decl.value) decl.cloneAfter({ value });
      });
    }
  };
}
