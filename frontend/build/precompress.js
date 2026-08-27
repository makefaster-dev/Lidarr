/**
 * Precompress the built UI assets with maximum-quality Brotli and Gzip.
 *
 * The server's runtime response compression has to favour speed (it runs per
 * request), so it uses the fastest compression level. Static assets never
 * change after a build, so compressing them once here at maximum quality and
 * serving the pre-made `.br` / `.gz` siblings gives noticeably smaller
 * transfers for free (see StaticResourceMapperBase / PrecompressedFileResult).
 *
 * Runs as the `postbuild` step of `yarn build`.
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const root = path.join(__dirname, '..', '..', '_output', 'UI');

// Text assets worth compressing. Binary formats (woff2, png, ico) and
// sourcemaps (devtools-only) are intentionally excluded.
const extensions = new Set(['.js', '.css', '.html', '.json', '.svg', '.txt', '.xml']);

// Below this size the compression savings can't outweigh a filesystem probe.
const minSize = 1024;

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      walk(full, files);
    } else if (extensions.has(path.extname(entry.name))) {
      files.push(full);
    }
  }

  return files;
}

if (!fs.existsSync(root)) {
  console.error(`precompress: ${root} does not exist, run the build first`);
  process.exit(1);
}

let compressed = 0;

for (const file of walk(root)) {
  const source = fs.readFileSync(file);

  if (source.length < minSize) {
    continue;
  }

  const brotli = zlib.brotliCompressSync(source, {
    params: {
      [zlib.constants.BROTLI_PARAM_QUALITY]: zlib.constants.BROTLI_MAX_QUALITY,
      [zlib.constants.BROTLI_PARAM_SIZE_HINT]: source.length
    }
  });

  if (brotli.length < source.length) {
    fs.writeFileSync(`${file}.br`, brotli);
  }

  const gzip = zlib.gzipSync(source, { level: zlib.constants.Z_BEST_COMPRESSION });

  if (gzip.length < source.length) {
    fs.writeFileSync(`${file}.gz`, gzip);
  }

  compressed++;
}

console.log(`precompress: wrote brotli/gzip siblings for ${compressed} assets`);
