/* eslint-disable no-console */
import { copyFileSync, existsSync, mkdirSync } from 'fs';
import { join, dirname } from 'path';

try {
  const distDir = join(process.cwd(), 'dist');
  
  // Ensure dist directory exists
  if (!existsSync(distDir)) {
    mkdirSync(distDir, { recursive: true });
    console.log('✓ Created dist directory');
  }

  // Copy .htaccess to dist folder
  const htaccessSource = join(process.cwd(), 'public', '.htaccess');
  const htaccessDest = join(distDir, '.htaccess');

  if (existsSync(htaccessSource)) {
    // Ensure destination directory exists
    const destDir = dirname(htaccessDest);
    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }
    copyFileSync(htaccessSource, htaccessDest);
    console.log('✓ Copied .htaccess to dist folder');
  } else {
    console.warn('⚠ .htaccess not found in public folder');
  }

  // Copy _headers to dist folder (for Netlify)
  const headersSource = join(process.cwd(), 'public', '_headers');
  const headersDest = join(distDir, '_headers');

  if (existsSync(headersSource)) {
    // Ensure destination directory exists
    const destDir = dirname(headersDest);
    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }
    copyFileSync(headersSource, headersDest);
    console.log('✓ Copied _headers to dist folder');
  } else {
    console.warn('⚠ _headers not found in public folder');
  }

  // Copy web.config to dist folder (for IIS)
  const webConfigSource = join(process.cwd(), 'public', 'web.config');
  const webConfigDest = join(distDir, 'web.config');

  if (existsSync(webConfigSource)) {
    const destDir = dirname(webConfigDest);
    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }
    copyFileSync(webConfigSource, webConfigDest);
    console.log('✓ Copied web.config to dist folder');
  }

  // Copy nginx.conf to dist folder (for reference)
  const nginxSource = join(process.cwd(), 'public', 'nginx.conf');
  const nginxDest = join(distDir, 'nginx.conf');

  if (existsSync(nginxSource)) {
    const destDir = dirname(nginxDest);
    if (!existsSync(destDir)) {
      mkdirSync(destDir, { recursive: true });
    }
    copyFileSync(nginxSource, nginxDest);
    console.log('✓ Copied nginx.conf to dist folder');
  }

  console.log('✓ Build copy completed');
} catch (error) {
  console.error('✗ Error during build copy:', error.message);
  process.exit(1);
}
