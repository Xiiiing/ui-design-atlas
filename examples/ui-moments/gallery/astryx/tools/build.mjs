import {readFile} from 'node:fs/promises';
import {dirname, join, resolve, sep} from 'node:path';
import {transformSync} from '@babel/core';
import stylexPlugin from '@stylexjs/babel-plugin';
import {build} from 'esbuild';
import {officialShowcases} from '../showcases.mjs';
import {otherShowcases} from '../other.mjs';
import {writeBundle} from './write-bundle.mjs';

const root = resolve(import.meta.dirname, '..');
const dist = join(root, 'dist');
// Atlas prepares the editable template source in tools/sync-showcases.mjs.
const templates = 'templates';
const templateRoot = join(root, templates) + sep;
const styleRules = new Map();
const showcasePlugin = {
  name: 'astryx-official-showcases',
  setup(builder) {
    builder.onResolve({filter: /^\.\/official-demos$/}, () => ({path: 'official-demos', namespace: 'astryx'}));
    builder.onResolve({filter: /^@astryx-docs\/demo-content$/}, () => ({path: join(root, 'src/template-support.jsx')}));
    builder.onLoad({filter: /.*/, namespace: 'astryx'}, () => ({
      contents: `export default new Map([${[...officialShowcases, ...otherShowcases].map(([key, , file]) =>
        `[${JSON.stringify(key)}, () => import(${JSON.stringify(`./${templates}/${file}`)})]`).join(',')}]);`,
      resolveDir: root,
    }));
    builder.onLoad({filter: /\.tsx$/}, async ({path}) => {
      if (!path.startsWith(templateRoot)) return;
      let contents = await readFile(path, 'utf8');
      if (contents.includes("from '@stylexjs/stylex'")) {
        const compiled = transformSync(contents, {
          filename: path, babelrc: false, configFile: false, parserOpts: {plugins: ['jsx', 'typescript']},
          plugins: [[stylexPlugin, {
            dev: false, runtimeInjection: false, classNamePrefix: 'umx',
            unstable_moduleResolution: {type: 'commonJS', rootDir: root},
          }]],
        });
        contents = compiled.code;
        styleRules.set(path, compiled.metadata.stylex || []);
      }
      return {contents, loader: 'tsx', resolveDir: dirname(path)};
    });
  },
};
const result = await build({
  absWorkingDir: root,
  entryPoints: ['src/demo.jsx'],
  outdir: dist,
  bundle: true,
  format: 'esm',
  splitting: true,
  chunkNames: 'chunks/[name]-[hash]',
  target: 'es2022',
  jsx: 'automatic',
  minify: true,
  define: {'process.env.NODE_ENV': '"production"'},
  legalComments: 'inline',
  metafile: true,
  write: false,
  plugins: [showcasePlugin],
});

await writeBundle({
  root, dist, result,
  fallbackLicenses: new Map([
    ['@astryxdesign/core@0.7.17', 'vendor/astryx/LICENSE'],
    ['@astryxdesign/theme-neutral@0.7.17', 'vendor/astryx/LICENSE'],
    ['@stylexjs/stylex@0.19.2', 'vendor/stylex/LICENSE'],
  ]),
  extraCss: stylexPlugin.processStylexRules([...styleRules].sort().flatMap(([, rules]) => rules), false),
});
