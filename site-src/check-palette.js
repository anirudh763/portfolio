// Confirm that stylesheet colors originate in the shared palette.
async function paletteErrors(page) {
  try {
    return await page.evaluate(() => {
      const errors = [];
      const colorLiteral = /#[\da-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/i;
      const allowed = ['currentcolor', 'transparent', 'linktext', 'buttontext', 'highlight', 'inherit', 'initial', 'unset', 'revert', 'revert-layer'];
      const isColorWord = value => !allowed.includes(value.toLowerCase()) && CSS.supports('color', value);
      const check = rules => {
        for (const rule of rules) {
          if (rule.cssRules) check(rule.cssRules);
          const selector = rule.selectorText || rule.keyText;
          if (!selector) continue;
          for (const name of rule.style) {
            const value = rule.style.getPropertyValue(name).replace(/var\(--[\w-]+\)/g, '');
            if (rule.selectorText === ':root' && name.startsWith('--')) continue;
            if (colorLiteral.test(value) || value.split(/[\s,()]+/).some(isColorWord)) {
              errors.push({ selector, property: name, value });
            }
          }
        }
      };
      for (const sheet of document.styleSheets) {
        // Requests to other origins are checked by the browser network audit.
        if (sheet.href && new URL(sheet.href).origin !== location.origin) continue;
        check(sheet.cssRules);
      }
      return errors;
    });
  } finally {
    await page.close();
  }
}

module.exports = { paletteErrors };
