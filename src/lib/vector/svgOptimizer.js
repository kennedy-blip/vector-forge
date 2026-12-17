import { parseSvgPath, serializeSvgPath } from './svgPath.js'

const round=(n,p)=>{const f=10**p,v=Math.round((n+Number.EPSILON)*f)/f;return Object.is(v,-0)?0:v}
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])

export function optimizePathData(input,{precision=2,collapseCollinear=true,removeEmpty=true}={}){
  if(!Number.isInteger(precision)||precision<0||precision>4)throw new RangeError('Precision must be an integer from 0 to 4')
  let commands=parseSvgPath(input).map(c=>({cmd:c.cmd,values:c.values.map(n=>round(n,precision))}))
  if(removeEmpty){const clean=[];for(const c of commands){if(c.cmd==='M'&&clean.at(-1)?.cmd==='M')clean.pop();clean.push(c)}commands=clean}
  if(collapseCollinear){const result=[];let current=null,subpathStart=null;for(let i=0;i<commands.length;i++){const c=commands[i];if(c.cmd==='M'){current=c.values;subpathStart=current;result.push(c);continue}if(c.cmd==='L'&&result.at(-1)?.cmd==='L'){const prev=result.at(-1),origin=i>=2?commands[i-2]?.values:null;const a=origin||current,b=prev.values,d=c.values;if(a?.length===2&&Math.abs(area(a,b,d))<1e-9&&(b[0]-a[0])*(d[0]-b[0])+(b[1]-a[1])*(d[1]-b[1])>=0){result[result.length-1]=c;current=d;continue}}if(c.cmd==='L')current=c.values;if(c.cmd==='Z')current=subpathStart;result.push(c)}commands=result}
  return serializeSvgPath(commands)
}

export function optimizeSvgMarkup(markup,{precision=2,stripComments=true,stripEditorAttributes=true}={}){
  const before=String(markup),passes=[],parser=new DOMParser(),doc=parser.parseFromString(before,'image/svg+xml')
  if(doc.querySelector('parsererror'))throw new SyntaxError('Invalid SVG XML')
  if(stripComments){const walker=doc.createTreeWalker(doc,NodeFilter.SHOW_COMMENT);const comments=[];while(walker.nextNode())comments.push(walker.currentNode);for(const node of comments)node.remove();passes.push('comments')}
  if(stripEditorAttributes){for(const el of doc.querySelectorAll('*'))for(const attr of [...el.attributes])if(/^(?:data-|inkscape:|sodipodi:|editor:)/i.test(attr.name))el.removeAttribute(attr.name);passes.push('editor-attributes')}
  for(const path of doc.querySelectorAll('path[d]'))path.setAttribute('d',optimizePathData(path.getAttribute('d'),{precision}))
  const after=new XMLSerializer().serializeToString(doc.documentElement)
  return {beforeBytes:new TextEncoder().encode(before).byteLength,afterBytes:new TextEncoder().encode(after).byteLength,differenceBytes:new TextEncoder().encode(after).byteLength-new TextEncoder().encode(before).byteLength,percentChange:before.length?((after.length-before.length)/before.length)*100:0,passes,svg:after}
}
