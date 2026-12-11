export function mergeHsnDirectory(existing, source) {
  if (!Array.isArray(existing) || !Array.isArray(source) || !source.length) throw new Error('Invalid HSN directory.');
  const seen = new Set(existing.map(row => String(row[0])));
  const additions = [];
  for (const item of source) {
    const code = String(item?.code ?? '').trim();
    const desc = String(item?.desc ?? '').trim();
    if (!/^(?:\d{2}|\d{4}|\d{6}|\d{8})$/.test(code) || !desc || item.type !== 'goods') continue;
    if (code.length === 2 || seen.has(code)) continue;
    seen.add(code);
    additions.push([code, desc, '', '', '', '']);
  }
  return [...existing, ...additions];
}
export function searchHsnDirectory(rows, query, limit = 100) {
  const terms = String(query ?? '').toLowerCase().trim().split(/\s+/).filter(Boolean);
  return rows.filter(row => terms.every(term => `${row[0]} ${row[1]}`.toLowerCase().includes(term))).slice(0, limit);
}
