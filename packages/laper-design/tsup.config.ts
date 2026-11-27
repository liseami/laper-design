import { defineConfig } from 'tsup';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

function collectCssFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      collectCssFiles(full, out);
    } else if (entry.endsWith('.css')) {
      out.push(full);
    }
  }
  return out;
}

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    'tokens/index': 'src/tokens/index.ts',
    'motion/index': 'src/motion/index.ts',
    'caret/index': 'src/caret/index.ts',
    'utils/index': 'src/utils/index.ts',
    'hooks/index': 'src/hooks/index.ts',
    'primitives/index': 'src/primitives/index.ts',
    'signature/index': 'src/signature/index.ts',
    'ai/index': 'src/ai/index.ts',
    'effects/index': 'src/effects/index.ts',
    'charts/index': 'src/charts/index.ts',
  },
  format: ['esm'],
  dts: true,
  sourcemap: true,
  splitting: true,
  clean: true,
  treeshake: true,
  external: [
    'react',
    'react-dom',
    'react/jsx-runtime',
    'framer-motion',
    'lucide-react',
    'ogl',
    '@tanstack/react-table',
    'd3-scale',
    'd3-shape',
    'overlayscrollbars',
    'overlayscrollbars-react',
    'react-day-picker',
    'slot-text',
    'modern-screenshot',
    /^@radix-ui\//,
  ],
  async onSuccess() {
    const stylesSrc = resolve('src/styles');
    const stylesDist = resolve('dist/styles');
    mkdirSync(stylesDist, { recursive: true });

    for (const file of ['tokens.css', 'animations.css', 'base.css']) {
      const from = join(stylesSrc, file);
      if (existsSync(from)) {
        copyFileSync(from, join(stylesDist, file));
      }
    }

    // Use dist/index.css (deduplicated root aggregate of all subpath component CSS) when emitted
    const rootCss = resolve('dist/index.css');
    const mergedComponentsCss = existsSync(rootCss)
      ? readFileSync(rootCss, 'utf8').trim()
      : collectCssFiles(resolve('dist'))
          .filter((p) => !p.startsWith(stylesDist))
          .sort()
          .map((p) => readFileSync(p, 'utf8').trim())
          .filter(Boolean)
          .join('\n\n');

    writeFileSync(
      join(stylesDist, 'components.css'),
      mergedComponentsCss
        ? `${mergedComponentsCss}\n`
        : '/* Component styles aggregated during build */\n',
      'utf8',
    );

    // Emit dist/styles/index.css bundling foundation + aggregated component styles + Tailwind v4 @source scan
    const indexCss = [
      '@import "./tokens.css";',
      '@import "./animations.css";',
      '@import "./base.css";',
      '@import "./components.css";',
      '@source "../";',
      '',
    ].join('\n');
    writeFileSync(join(stylesDist, 'index.css'), indexCss, 'utf8');
  },
});
