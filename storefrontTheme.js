function themedColor(color, foreground) {
  let hex = ({ white: 'ffffff', black: '000000' })[color.toLowerCase()] ?? color.slice(1);
  if (hex.length < 5) hex = [...hex].map(char => char + char).join('');
  const [r, g, b] = hex.match(/../g).slice(0, 3).map(channel => parseInt(channel, 16));
  const lightness = (r * .2126 + g * .7152 + b * .0722) / 255;
  let dark;
  if (foreground && lightness < .55) {
    dark = r > g * 1.6 && r > 100 ? 'ff859a' : lightness < .25 ? 'fff4f6' : 'd8c6cb';
  } else if (!foreground && lightness > .72) {
    dark = lightness > .96 ? '20191d' : lightness > .88 ? '302429' : '503e45';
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
        const value = decl.value.replace(/url\([^)]*\)|#[\da-f]{3,8}\b|\bwhite\b|\bblack\b/gi,
          token => token.startsWith('url(') ? token : themedColor(token, foreground));
        if (value !== decl.value) decl.cloneAfter({ value });
      });
    }
  };
}
