// Minimal Gulp pipeline: compile Preact (.ts/.tsx) and Vue (.vue) components only
// - No bundler, no server, no asset copying
// - Outputs to dist/ mirroring src/ structure

const { src, dest, parallel } = require('gulp');
const sourcemaps = require('gulp-sourcemaps');
const babel = require('gulp-babel');
const ts = require('gulp-typescript');
const through = require('through2');
const path = require('path');
const crypto = require('crypto');
const { parse, compileScript, compileTemplate } = require('@vue/compiler-sfc');

const paths = {
  src: 'src',
  dist: 'out',
};

// TypeScript project uses tsconfig.json, but we ensure JSX is preserved for Babel (for Preact)
const tsProject = ts.createProject('tsconfig.json', {
  jsx: 'preserve',
  declaration: false,
  sourceMap: true,
});

// Compile .ts/.tsx (Preact components) -> JS via TS then Babel; 1:1 output structure
function compilePreact() {
  return src([
    `${paths.src}/**/*.{ts,tsx}`,
    `!${paths.src}/**/*.d.ts`,
  ], { base: paths.src })
    .pipe(sourcemaps.init())
    .pipe(tsProject())
    .js
    .pipe(babel()) // uses your babel.config.json
    .pipe(sourcemaps.write('.'))
    .pipe(dest(paths.dist));
}

// Simple Vue SFC -> JS transform with @vue/compiler-sfc (Vue 3)
// - Supports <script> and <script setup> with inline template compilation
// - Emits ESM .js files side-by-side in dist, preserving folder structure
function vueSFCTransform() {
  return through.obj(function (file, _enc, cb) {
    if (file.isNull()) return cb(null, file);
    if (file.isStream()) {
      cb(new Error('Streaming not supported'));
      return;
    }

    try {
      const source = file.contents.toString('utf8');
      const filename = file.path;
      const { descriptor } = parse(source, { filename });

      const hasScriptBlock = !!(descriptor.script || descriptor.scriptSetup);
      const scriptContent = [descriptor.script?.content, descriptor.scriptSetup?.content]
        .filter(Boolean)
        .join('\n');
      const hasScriptContent = (scriptContent || '').trim().length > 0;
      const hasTemplate = !!descriptor.template && (descriptor.template.content || '').trim().length > 0;

      // Unique id for scope/hoist cache keys
      const id = crypto
        .createHash('sha256')
        .update(path.relative(process.cwd(), filename))
        .digest('hex')
        .slice(0, 8);

      let code = '';

      if (!hasScriptBlock || !hasScriptContent) {
        // No meaningful script content
        if (hasTemplate) {
          // Compile template into a render function and export a basic component
          const tpl = compileTemplate({
            id,
            filename,
            source: descriptor.template.content,
            isProd: process.env.NODE_ENV === 'production',
          });
          code = `${tpl.code}\nexport default { render };`;
        } else {
          // Neither template nor script content -> empty component
          code = 'export default {}';
        }
      } else {
        // There is a script (or script setup) with content
        const compiled = compileScript(descriptor, {
          id,
          inlineTemplate: hasTemplate,
          babelParserPlugins: ['typescript', 'decorators-legacy'],
        });
        code = compiled.content;

        // If no template to inline, ensure at least default export exists
        if (!hasTemplate && !/export\s+default/.test(code)) {
          code += `\nexport default {};`;
        }
      }

      // Output as .js
      file.path = file.path.replace(/\.vue$/i, '.js');
      file.contents = Buffer.from(code);
      cb(null, file);
    } catch (err) {
      cb(err);
    }
  });
}

function compileVue() {
  return src([`${paths.src}/**/*.vue`], { base: paths.src })
    .pipe(vueSFCTransform())
    .pipe(babel()) // optional: run through Babel to match target
    .pipe(dest(paths.dist));
}

exports.preact = compilePreact;
exports.vue = compileVue;
exports.build = parallel(compilePreact, compileVue);
exports.default = exports.build;
