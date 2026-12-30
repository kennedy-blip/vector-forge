const DUPLICATEABLE_KINDS = new Set(['rect', 'ellipse', 'line', 'text', 'frame'])

export function duplicateNode(node, id, offset = 16) {
  if (!node || !DUPLICATEABLE_KINDS.has(node.kind)) return null
  if (!Number.isFinite(offset) || offset < 0) throw new RangeError('Duplicate offset must be a non-negative number.')

  const copy = structuredClone(node)
  copy.id = id
  copy.name = `${node.name || node.kind} copy`
  copy.x = node.x + offset
  copy.y = node.y + offset

  if (node.kind === 'line') {
    copy.x2 = (node.x2 ?? node.x + node.width) + offset
    copy.y2 = (node.y2 ?? node.y + node.height) + offset
  }

  return copy
}
