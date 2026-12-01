import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const root = path.resolve('src');
const walk = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((item) =>
      item.isDirectory()
        ? walk(path.join(dir, item.name))
        : [path.join(dir, item.name)],
    );
const files = walk(root).filter(
  (file) => /\.tsx?$/.test(file) && !file.endsWith('.test.ts'),
);
const graph = new Map();
for (const file of files) {
  const source = ts.createSourceFile(
    file,
    fs.readFileSync(file, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
  );
  const imports = [];
  source.forEachChild((node) => {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const name = node.moduleSpecifier.text;
      if (!name.startsWith('.') && !name.startsWith('@/')) return;
      const base = name.startsWith('@/')
        ? path.join(root, name.slice(2))
        : path.resolve(path.dirname(file), name);
      const target = [
        base,
        `${base}.ts`,
        `${base}.tsx`,
        path.join(base, 'index.ts'),
        path.join(base, 'index.tsx'),
      ].find((f) => files.includes(f));
      if (target) imports.push(target);
    }
  });
  graph.set(file, imports);
}
const roots = files.filter(
  (file) =>
    file.includes(`${path.sep}app${path.sep}`) ||
    file === path.join(root, 'proxy.ts') ||
    file === path.join(root, 'i18n', 'request.ts'),
);
const reached = new Set();
function visit(file) {
  if (reached.has(file)) return;
  reached.add(file);
  for (const imported of graph.get(file) ?? []) visit(imported);
}
roots.forEach(visit);
const unused = files.filter((file) => !reached.has(file));
if (unused.length) {
  console.error(
    'Unused source files (verify before removing):\n' +
      unused.map((file) => path.relative(process.cwd(), file)).join('\n'),
  );
  process.exitCode = 1;
} else
  console.log(
    `Architecture check passed: all ${files.length} source files are reachable.`,
  );
