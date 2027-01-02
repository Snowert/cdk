#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const REDIRECT_RESTORE_SCRIPT = `<script>
  (function () {
    var params = new URLSearchParams(window.location.search);
    var redirect = params.get('__cdk_redirect');
    if (redirect && redirect.charAt(0) === '/' && redirect.charAt(1) !== '/') {
      var baseEl = document.querySelector('base');
      var base = (baseEl ? baseEl.getAttribute('href') : '/') || '/';
      window.history.replaceState(null, '', base.replace(/\\/+$/, '') + redirect);
    }
  })();
</script>`;

function parseFlags(argv) {
  const flags = {};
  for (const arg of argv) {
    if (!arg.startsWith('--')) continue;
    const eqIdx = arg.indexOf('=');
    if (eqIdx === -1) {
      flags[arg.slice(2)] = 'true';
    } else {
      flags[arg.slice(2, eqIdx)] = arg.slice(eqIdx + 1);
    }
  }
  return flags;
}

function normalizeBaseHref(raw) {
  let base = (raw || '/').trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

function ensureRedirectRestoreScript(indexPath) {
  if (!existsSync(indexPath)) {
    throw new Error(`Missing index.html at "${indexPath}"`);
  }
  const html = readFileSync(indexPath, 'utf8');
  if (html.includes('__cdk_redirect')) {
    return false;
  }
  const closeHeadRe = /<\/head>/i;
  if (!closeHeadRe.test(html)) {
    throw new Error(`Could not find </head> in "${indexPath}"`);
  }
  const updated = html.replace(closeHeadRe, `${REDIRECT_RESTORE_SCRIPT}\n</head>`);
  writeFileSync(indexPath, updated, 'utf8');
  return true;
}

function renderNotFoundHtml(baseHref, hasNext) {
  return `<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <title>Redirection…</title>
    <script>
      (function () {
        var stableBase = ${JSON.stringify(baseHref)};
        var hasNext = ${hasNext ? 'true' : 'false'};
        var baseNoSlash = stableBase.replace(/\\/+$/, '');
        var nextBase = stableBase + 'next/';
        var nextNoSlash = baseNoSlash + '/next';
        var pathname = window.location.pathname;
        var relPath;
        var targetBase;
        if (pathname === nextNoSlash || pathname.indexOf(nextBase) === 0) {
          relPath = pathname.indexOf(nextBase) === 0 ? pathname.slice(nextBase.length) : '';
          targetBase = hasNext ? nextBase : stableBase;
        } else {
          relPath = pathname.indexOf(stableBase) === 0
            ? pathname.slice(stableBase.length)
            : pathname.replace(/^\\/+/, '');
          targetBase = stableBase;
        }
        var rest = window.location.search + window.location.hash;
        var target = relPath
          ? targetBase + '?__cdk_redirect=' + encodeURIComponent('/' + relPath + rest)
          : targetBase + rest;
        window.location.replace(target);
      })();
    </script>
    <noscript>
      <meta http-equiv="refresh" content="0; url=${baseHref}" />
    </noscript>
  </head>
  <body></body>
</html>
`;
}

function main() {
  const flags = parseFlags(process.argv.slice(2));
  const stableDir = flags['stable-dir'];
  const stableVersion = (flags['stable-version'] || '').trim();
  const nextDir = (flags['next-dir'] || '').trim();
  const nextVersion = (flags['next-version'] || 'unstable (dev)').trim();
  const rawBaseHref = flags['base-href'];
  const outDir = flags['out-dir'];

  if (!stableDir || !stableVersion || !rawBaseHref || !outDir) {
    throw new Error(
      'Usage: node scripts/assemble-docs-site.mjs --stable-dir=<dir> --stable-version=<ver> --base-href=<path> --out-dir=<dir> [--next-dir=<dir>] [--next-version=<ver>]',
    );
  }

  const baseHref = normalizeBaseHref(rawBaseHref);
  if (!existsSync(stableDir)) {
    throw new Error(`Stable build directory not found: "${stableDir}"`);
  }

  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  cpSync(stableDir, outDir, { recursive: true });
  const injectedStable = ensureRedirectRestoreScript(path.join(outDir, 'index.html'));

  const hasNext = Boolean(nextDir) && existsSync(nextDir);
  let injectedNext = false;
  if (hasNext) {
    const nextOutDir = path.join(outDir, 'next');
    mkdirSync(nextOutDir, { recursive: true });
    cpSync(nextDir, nextOutDir, { recursive: true });
    injectedNext = ensureRedirectRestoreScript(path.join(nextOutDir, 'index.html'));
  }

  const manifest = {
    stable: {
      label: stableVersion,
      path: baseHref,
    },
    next: hasNext
      ? {
          label: nextVersion,
          path: `${baseHref}next/`,
        }
      : null,
  };

  writeFileSync(path.join(outDir, 'versions.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  writeFileSync(path.join(outDir, '404.html'), renderNotFoundHtml(baseHref, hasNext), 'utf8');
  writeFileSync(path.join(outDir, '.nojekyll'), '', 'utf8');

  process.stdout.write(
    `[assemble-docs-site] out=${outDir} base=${baseHref} stable="${stableVersion}" next=${hasNext ? `"${nextVersion}"` : 'none'} injected_stable=${injectedStable} injected_next=${injectedNext}\n`,
  );
}

main();
