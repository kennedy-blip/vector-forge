import test from 'node:test'
import assert from 'node:assert/strict'
import { multiply, invert, transformPoint } from '../../src/lib/vector/matrix.js'
import { splitCubic, cubicAt } from '../../src/lib/vector/bezier.js'
import { contrastRatio } from '../../src/lib/vector/color.js'
import { solveLayout } from '../../src/lib/vector/layout.js'

test('affine matrix identity and singular guard',()=>{assert.deepEqual(multiply([1,0,0,1,0,0],[2,0,0,2,3,4]),[2,0,0,2,3,4]);assert.equal(invert([1,2,2,4,0,0]),null);assert.deepEqual(transformPoint(invert([1,0,0,1,3,4]),{x:3,y:4}),{x:0,y:0})})
test('cubic split joins at evaluated midpoint',()=>{const p=[[0,0],[0,1],[1,1],[1,0]], halves=splitCubic(p,.5);assert.deepEqual(halves[0][3],halves[1][0]);assert.ok(Math.abs(halves[0][3][0]-cubicAt(0,0,1,1,.5))<1e-12)})
test('WCAG contrast for black and white',()=>assert.equal(contrastRatio('#000','#fff'),21))
test('row auto layout positions children in order',()=>{const r=solveLayout({direction:'row',width:300,height:60,gap:10,padding:{left:10,right:10,top:0,bottom:0},children:[{width:50,height:20},{width:70,height:20}]});assert.equal(r.children[0].x,10);assert.equal(r.children[1].x,70)})
