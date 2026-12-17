function normalize(value,seen=new Set()){
  if(value===null||typeof value==='string'||typeof value==='boolean')return value
  if(typeof value==='number'){if(!Number.isFinite(value))throw new TypeError('Canonical JSON cannot contain non-finite numbers');return Object.is(value,-0)?0:value}
  if(Array.isArray(value)){if(seen.has(value))throw new TypeError('Canonical JSON cannot contain cycles');seen.add(value);const out=value.map(item=>normalize(item,seen));seen.delete(value);return out}
  if(typeof value==='object'){if(seen.has(value))throw new TypeError('Canonical JSON cannot contain cycles');seen.add(value);const out={};for(const key of Object.keys(value).sort()){if(value[key]===undefined)throw new TypeError(`Undefined field ${key} is not canonical JSON`);out[key]=normalize(value[key],seen)}seen.delete(value);return out}
  throw new TypeError(`Unsupported canonical JSON value: ${typeof value}`)
}
export function canonicalJson(value){return JSON.stringify(normalize(value))}
export async function sha256Hex(value){if(!globalThis.crypto?.subtle)throw new Error('WebCrypto SHA-256 is unavailable');const bytes=new TextEncoder().encode(typeof value==='string'?value:canonicalJson(value));const digest=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,'0')).join('')}
