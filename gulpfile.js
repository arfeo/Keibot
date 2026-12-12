/* eslint-disable */
const fs = require('node:fs');
const gulp = require('gulp');
const buffer = require('vinyl-buffer');
const source = require('vinyl-source-stream');
const browserify = require('browserify');
const tsify = require('tsify');
const { ESLint } = require('eslint');
const sass = require('gulp-sass')(require('sass'));
const concat = require('gulp-concat');
const terser = require('gulp-terser');
const browserSync = require('browser-sync').create();

function clean(done) {
  fs.rmSync('dist', { recursive: true, force: true });
  done();
}

function build(done) {
  gulp.series(
    clean,
    combine,
    linter,
    ts,
    scss,
    assets,
  )(done);
}

function serve(done) {
  browserSync.init({
    server: {
      baseDir: './dist',
    },
  });

  done();
}

function reload(done) {
  browserSync.reload();
  done();
}

function run(done) {
  gulp.series(
    build,
    serve,
    watchers,
  )(done);
}

function watchers() {
  gulp.watch('./src/**/*.ts', gulp.series(linter, ts, assets, reload));
  gulp.watch('./src/**/*.scss', gulp.series(scss, assets, reload));
}

function scss() {
  return gulp.src('./src/**/*.scss')
    .pipe(sass({ outputStyle: 'compressed', quietDeps: true }).on('error', sass.logError))
    .pipe(concat('app.css'))
    .pipe(gulp.dest('./dist'));
}

function assets() {
  return gulp.src('./src/assets/images/**/*')
    .pipe(gulp.dest('./dist/static'));
}

async function linter() {
  const eslint = new ESLint();
  const results = await eslint.lintFiles(['src/**/*.ts']);
  const formatter = await eslint.loadFormatter('stylish');
  const output = formatter.format(results);

  if (output) {
    console.log(output);
  }

  const errorCount = results.reduce((sum, result) => sum + result.errorCount, 0);

  if (errorCount > 0) {
    throw new Error(`ESLint found ${errorCount} error(s)`);
  }
}

function ts() {
  return browserify().add('./src/index.ts')
    .plugin(tsify)
    .bundle().on('error', function (error) {
      console.error(error.toString());
    })
    .pipe(source('app.js'))
    .pipe(buffer())
    .pipe(terser())
    .pipe(gulp.dest('./dist'));
}

function combine() {
  return gulp.src('./public/index.html')
    .pipe(gulp.dest('./dist'));
}

gulp.task('build', build);
gulp.task('default', run);