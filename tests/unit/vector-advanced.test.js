import test from 'node:test'
import assert from 'node:assert/strict'
import { optimizePathData } from '../../src/lib/vector/svgOptimizer.js'
import { snapPoint } from '../../src/lib/vector/snap.js'
import { canonicalJson, sha256Hex } from '../../src/lib/vector/hash.js'

test('path optimizer rounds and merges forward collinear lines',()=>{assert.equal(optimizePathData('M0 0L1 0L2 0L2 2',{precision:2}), 'M0 0 L2 0 L2 2');assert.equal(optimizePathData('M0.126 0',{precision:1}),'M0.1 0')})
test('snap ties use kind priority and lexical node identifier',()=>{const guides=[{axis:'x',position:11,kind:'grid',nodeId:'z'},{axis:'x',position:9,kind:'edge',nodeId:'b'},{axis:'x',position:9,kind:'anchor',nodeId:'z'},{axis:'x',position:11,kind:'anchor',nodeId:'a'},{axis:'y',position:20,kind:'center',nodeId:'b'}];const result=snapPoint({x:10,y:18},guides,{threshold:2});assert.equal(result.dx,1);assert.equal(result.dy,2);assert.equal(result.guides[0].nodeId,'a')})
test('canonical hash is key-order independent and matches SHA-256 vectors',async()=>{assert.equal(canonicalJson({z:2,a:{b:true}}),'{"a":{"b":true},"z":2}');assert.equal(await sha256Hex('abc'),'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');assert.equal(await sha256Hex({b:2,a:1}),await sha256Hex({a:1,b:2}))})
