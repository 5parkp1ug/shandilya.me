export default function rehypeMermaidShiki() {
  return function addMermaidClass(tree) {
    function visit(node) {
      if (node.type === 'element' && node.tagName === 'pre') {
        const language = node.properties?.['data-language'] ?? node.properties?.dataLanguage;
        if (language === 'mermaid') {
          const current = node.properties.className;
          const classes = Array.isArray(current) ? current : typeof current === 'string' ? [current] : [];
          node.properties.className = [...classes, 'mermaid'];
        }
      }
      node.children?.forEach(visit);
    }

    visit(tree);
  };
}
