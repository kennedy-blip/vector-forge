import test from 'node:test'
import assert from 'node:assert/strict'
import { parseSvgPath, normalizeSvgPath, arcToCubics } from '../../src/lib/vector/svgPath.js'
import { cubicLength, cubicCurvature, cubicInflections, cubicBounds, flattenCubic, nearestCubicPoint, cubicPoint } from '../../src/lib/vector/bezier.js'

test('SVG tokenizer handles adjacent signs and decimals',()=>{assert.equal(normalizeSvgPath('M0 0L10-5.5L.25.5'),'M0 0 L10 -5.5 L0.25 0.5')})
test('path shorthand and quadratic commands normalize to absolute cubic form',()=>{const parsed=parseSvgPath('M1 2 q3 3 6 0 t6 0 s3-2 6 0');assert.deepEqual(parsed.map(x=>x.cmd),['M','C','C','C']);assert.deepEqual(parsed.at(-1).values.slice(4),[19,2])})
test('compact arc flags parse and arc conversion reaches endpoint',()=>{const parsed=parseSvgPath('M0 0a25,25 0 10-50,0');assert.equal(parsed[0].cmd,'M');assert.equal(parsed[1].cmd,'C');assert.deepEqual(parsed.at(-1).values.slice(4),[-50,0]);const curves=arcToCubics([1,0],1,1,0,0,1,[0,1]);assert.equal(curves.length,1);assert.ok(Math.abs(curves[0][4])<1e-12&&Math.abs(curves[0][5]-1)<1e-12)})
test('malformed path data is rejected',()=>{assert.throws(()=>parseSvgPath('M0 0 C1 2 3'),/Incomplete/);assert.throws(()=>parseSvgPath('M0 0 A4 4 0 2 0 10 10'),/flags/);assert.throws(()=>parseSvgPath('M0 0 ?'),/Invalid/ )})
test('cubic evaluation, length, extrema, curvature and inflection',()=>{const p=[[0,0],[0,1],[1,1],[1,0]];assert.deepEqual(cubicPoint(p,.5),[.5,.75]);assert.ok(Math.abs(cubicLength(p)-2)<1e-8);assert.ok(cubicBounds(p).height>.74);assert.ok(cubicCurvature(p,.5)<0);assert.deepEqual(cubicInflections(p),[])})
test('flattening and nearest point stay close to the curve',()=>{const p=[[0,0],[0,20],[20,20],[20,0]],flat=flattenCubic(p,{tolerance:.1}),near=nearestCubicPoint(p,[10,16]);assert.ok(flat.length>3);assert.ok(near.distance<=1+1e-9);assert.ok(near.t>.4&&near.t<.6)})
