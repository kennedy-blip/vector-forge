import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
const root=process.cwd(),bad=[]
async function walk(dir){for(const ent of await readdir(dir,{withFileTypes:true})){if(['.git','node_modules','dist'].includes(ent.name))continue;const file=path.join(dir,ent.name);if(ent.isDirectory())await walk(file);else if(/\.(tsx?|mts|cts)$/.test(ent.name)||ent.name==='tsconfig.json')bad.push(file);else if(/\.(vue|html)$/.test(ent.name)){const s=await readFile(file,'utf8');if(/lang\s*=\s*(['"])ts\1/.test(s))bad.push(`${file}: lang=ts`)}}}
await walk(root);if(bad.length){console.error(bad.join('\n'));process.exitCode=1}else console.log('TypeScript source guard passed (0 authored TypeScript files).')
