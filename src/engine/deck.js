import { readdir } from 'node:fs/promises';
import { basename, dirname, join, relative, sep } from 'node:path';

async function findMarkdownFiles(dir, files = []) {
  let entries;

  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch (error) {
    if (error.code === 'ENOENT') return files;
    throw error;
  }

  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === '.git') continue;

    const fullPath = join(dir, entry.name);

    if (entry.isDirectory()) {
      await findMarkdownFiles(fullPath, files);
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      files.push(fullPath);
    }
  }

  return files;
}

function titleFromPath(path) {
  const name = basename(path)
    .replace(/^\d+[-_]/, '')
    .replace(/[-_]+/g, ' ')
    .trim();

  return name ? name[0].toUpperCase() + name.slice(1) : 'Presentación';
}

function stripQuotes(value) {
  return value.replace(/^['"]|['"]$/g, '').trim();
}

export async function findDecks(slidesDir, outDir) {
  const files = await findMarkdownFiles(slidesDir);

  return files
    .map((source) => {
      const relativeSource = relative(slidesDir, source);
      const relativeUrl = relativeSource.split(sep).join('/');
      const dirRelative = dirname(relativeUrl);
      const fileName = basename(source, '.md');
      const output = join(outDir, dirRelative, `${fileName}.html`);
      const url = relative(outDir, output).split(sep).join('/');

      return {
        source,
        dir: dirname(source),
        dirRelative,
        relative: relativeUrl,
        outputDir: join(outDir, dirRelative),
        output,
        url,
        title: titleFromPath(dirRelative === '.' ? relativeUrl : dirRelative),
      };
    })
    .sort((a, b) => a.relative.localeCompare(b.relative));
}

export function extractTitle(markdown, deck) {
  const frontmatter = markdown.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const frontmatterTitle = frontmatter?.[1].match(/^title:\s*(.+?)\s*$/m)?.[1];

  if (frontmatterTitle) return stripQuotes(frontmatterTitle);

  const heading = markdown.match(/^#\s+(.+?)\s*$/m)?.[1];
  if (heading) return heading.replace(/[*_`]/g, '').trim();

  return deck.title;
}
