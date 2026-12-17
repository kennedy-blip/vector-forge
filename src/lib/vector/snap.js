const PRIORITY={anchor:0,edge:1,center:2,grid:3}
const compare=(a,b)=>Math.abs(a.delta)-Math.abs(b.delta)||(PRIORITY[a.kind]??99)-(PRIORITY[b.kind]??99)||String(a.nodeId||'').localeCompare(String(b.nodeId||''))||a.position-b.position
export function snapPoint(point,guides,{threshold=6,enabled=true}={}){
  if(!enabled)return {dx:0,dy:0,guides:[]}
  if(!(threshold>=0))throw new RangeError('Snap threshold must be non-negative')
  const axes=['x','y'].map(axis=>guides.filter(g=>g.axis===axis&&Number.isFinite(g.position)).map(g=>({...g,delta:g.position-point[axis]})).filter(g=>Math.abs(g.delta)<=threshold).sort(compare))
  const chosen=axes.map(list=>list[0]).filter(Boolean)
  return {dx:chosen.find(g=>g.axis==='x')?.delta||0,dy:chosen.find(g=>g.axis==='y')?.delta||0,guides:chosen.map(({delta,...guide})=>({...guide,delta}))}
}
