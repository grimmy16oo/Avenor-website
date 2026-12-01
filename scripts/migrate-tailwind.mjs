import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';

const dir = path.resolve('src');
const files = ['styles.css', 'motion.css', 'landing.css', 'workspace-theme.css', 'spacing-theme.css', 'design-system.css', 'homepage-polish.css', 'responsive-polish.css'];
const root = postcss.parse(fs.readFileSync(path.join(dir, files[0]), 'utf8'));
const fontImports = new Set();

function inKeyframes(node) {
  for (let p = node.parent; p; p = p.parent) if (p.type === 'atrule' && /keyframes$/i.test(p.name)) return true;
  return false;
}

function utilityFor(decl) {
  if (decl.important || /[{};]/.test(decl.value)) return null;
  const value = decl.value.replace(/\\/g, '\\\\').replace(/_/g, '\\_').replace(/\s+/g, '_');
  return `[${decl.prop}:${value}]`;
}

function convertDeclarations(cssRoot) {
  cssRoot.walkRules(rule => {
    if (inKeyframes(rule)) return;
    const declarations = rule.nodes?.filter(n => n.type === 'decl') ?? [];
    if (!declarations.length) return;
    const candidates = [];
    const retained = [];
    for (const decl of declarations) {
      const candidate = utilityFor(decl);
      if (candidate) candidates.push(candidate);
      else retained.push(decl.clone());
    }
    rule.removeAll();
    if (candidates.length) rule.append(postcss.atRule({ name: 'apply', params: candidates.join(' ') }));
    retained.forEach(decl => rule.append(decl));
  });
}

convertDeclarations(root);
for (const file of files.slice(1)) {
  const other = postcss.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
  other.walkAtRules('import', at => {
    if (at.params.startsWith('url(')) fontImports.add(at.toString());
    at.remove();
  });
  convertDeclarations(other);
  other.nodes.forEach(node => root.append(node.clone()));
}

const imports = [...fontImports].map(x => postcss.parse(x).first);
for (const node of imports.reverse()) root.prepend(node);
fs.writeFileSync(path.join(dir, 'tailwind.css'), root.toResult({ map: false }).css);
