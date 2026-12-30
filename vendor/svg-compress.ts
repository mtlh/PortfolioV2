import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { optimize } from 'svgo';
import type { AstroIntegration } from 'astro';

// Replaces the SVG pass of astro-compress, which had to be removed because its
// html-minifier-terser dependency has no patched release (see GHSA advisories
// on html-minifier-terser <= 8.0.0). The SVGO options are that package's
// defaults, so the emitted SVGs are unchanged; HTML minification is dropped
// (Astro/Vite already minify the inlined JS/CSS, and no HTML minifier without
// outstanding advisories is available).
const collectSvgs = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return collectSvgs(fullPath);
    return entry.isFile() && entry.name.endsWith('.svg') ? [fullPath] : [];
  });

export default (): AstroIntegration => ({
  name: 'svg-compress',

  hooks: {
    'astro:build:done': ({ dir, logger }) => {
      const buildLogger = logger.fork('svg-compress');
      const files = collectSvgs(fileURLToPath(dir));
      let saved = 0;

      for (const file of files) {
        try {
          const source = fs.readFileSync(file, 'utf8');
          const { data } = optimize(source, {
            multipass: true,
            js2svg: { indent: 0, pretty: false },
            plugins: ['preset-default'],
          });
          if (data.length < source.length) {
            fs.writeFileSync(file, data);
            saved += source.length - data.length;
          }
        } catch (error) {
          buildLogger.warn(
            `Skipping ${path.basename(file)}: ${error instanceof Error ? error.message : String(error)}`
          );
        }
      }

      buildLogger.info(`Optimised ${files.length} SVG files, saved ${(saved / 1024).toFixed(1)} KB.`);
    },
  },
});
