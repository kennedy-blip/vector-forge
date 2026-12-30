import test from 'node:test'
import assert from 'node:assert/strict'
import { duplicateNode } from '../../src/lib/vector/duplicate.js'

test('duplicates an editable shape with a fresh identity, copy name, and offset', () => {
  const original = { id: 'shape-1', kind: 'rect', name: 'Card', x: 10, y: 20, width: 80, height: 40, fill: '#a99cff', metadata: { role: 'button' } }
  const copy = duplicateNode(original, 'shape-2')

  assert.deepEqual(copy, { ...original, id: 'shape-2', name: 'Card copy', x: 26, y: 36 })
  assert.notEqual(copy.metadata, original.metadata)
  assert.equal(original.x, 10)
})

test('duplicates line endpoints along with the line geometry', () => {
  const copy = duplicateNode({ id: 'line-1', kind: 'line', name: 'Guide', x: 3, y: 4, x2: 30, y2: 40 }, 'line-2', 5)
  assert.deepEqual({ x: copy.x, y: copy.y, x2: copy.x2, y2: copy.y2 }, { x: 8, y: 9, x2: 35, y2: 45 })
})

test('does not duplicate path data until translated-path editing is supported', () => {
  assert.equal(duplicateNode({ id: 'path-1', kind: 'path', d: 'M0 0L10 10', x: 0, y: 0 }, 'path-2'), null)
})

test('rejects invalid offsets rather than mutating geometry unpredictably', () => {
  assert.throws(() => duplicateNode({ kind: 'rect', x: 0, y: 0 }, 'rect-2', -1), RangeError)
})
