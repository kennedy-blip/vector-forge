const PARAMS = { M:2,L:2,H:1,V:1,C:6,S:4,Q:4,T:2,A:7,Z:0 }
const NUMBER = /[-+]?(?:\d*\.\d+|\d+\.?)(?:[eE][-+]?\d+)?/y

function tokenize(source) {
  const tokens = []
  let i = 0
  while (i < source.length) {
    if (/[\s,]/.test(source[i])) { i++; continue }
    if (/[a-z]/i.test(source[i])) { tokens.push(source[i++]); continue }
    NUMBER.lastIndex = i
    const match = NUMBER.exec(source)
    if (!match) throw new SyntaxError(`Invalid SVG path character at offset ${i}`)
    tokens.push({value:Number(match[0]),raw:match[0]}); i = NUMBER.lastIndex
  }
  return tokens
}
const point = (x,y) => [x,y]
const add = (a,b) => [a[0]+b[0],a[1]+b[1]]
const reflect = (p, around) => [2*around[0]-p[0],2*around[1]-p[1]]

// SVG 1.1 F.6.5 endpoint-to-center conversion; arcs are emitted as ≤90° cubic segments.
export function arcToCubics(start, rxInput, ryInput, rotation, largeArc, sweep, end) {
  let rx=Math.abs(rxInput), ry=Math.abs(ryInput)
  if (rx===0 || ry===0 || (start[0]===end[0] && start[1]===end[1])) return []
  const phi=rotation*Math.PI/180, cos=Math.cos(phi), sin=Math.sin(phi)
  const dx=(start[0]-end[0])/2, dy=(start[1]-end[1])/2
  const xp=cos*dx+sin*dy, yp=-sin*dx+cos*dy
  const scale=xp*xp/(rx*rx)+yp*yp/(ry*ry)
  if(scale>1){const factor=Math.sqrt(scale);rx*=factor;ry*=factor}
  const numerator=Math.max(0,rx*rx*ry*ry-rx*rx*yp*yp-ry*ry*xp*xp)
  const denominator=rx*rx*yp*yp+ry*ry*xp*xp
  const sign=Boolean(largeArc)===Boolean(sweep)?-1:1
  const coefficient=denominator===0?0:sign*Math.sqrt(numerator/denominator)
  const cxp=coefficient*(rx*yp/ry), cyp=coefficient*(-ry*xp/rx)
  const cx=cos*cxp-sin*cyp+(start[0]+end[0])/2
  const cy=sin*cxp+cos*cyp+(start[1]+end[1])/2
  const angle=(ux,uy,vx,vy)=>Math.atan2(ux*vy-uy*vx,ux*vx+uy*vy)
  const ux=(xp-cxp)/rx, uy=(yp-cyp)/ry, vx=(-xp-cxp)/rx, vy=(-yp-cyp)/ry
  let theta=Math.atan2(uy,ux), delta=angle(ux,uy,vx,vy)
  if(!sweep&&delta>0)delta-=2*Math.PI
  if(sweep&&delta<0)delta+=2*Math.PI
  const segments=Math.ceil(Math.abs(delta)/(Math.PI/2)), step=delta/segments, out=[]
  const map=(x,y)=>[cx+rx*cos*x-ry*sin*y,cy+rx*sin*x+ry*cos*y]
  for(let i=0;i<segments;i++){
    const a=theta+i*step,b=a+step,k=4/3*Math.tan((b-a)/4)
    const p0=[Math.cos(a),Math.sin(a)],p3=[Math.cos(b),Math.sin(b)]
    const p1=[p0[0]-k*p0[1],p0[1]+k*p0[0]],p2=[p3[0]+k*p3[1],p3[1]-k*p3[0]]
    const c1=map(...p1),c2=map(...p2),to=i===segments-1?end:map(...p3)
    out.push([...c1,...c2,...to])
  }
  return out
}

export function parseSvgPath(source) {
  const tokens=tokenize(String(source)), output=[]
  let i=0, command=null, current=[0,0], subpath=[0,0], previous=''
  let cubicControl=null, quadraticControl=null
  const isCommand=t=>typeof t==='string'
  while(i<tokens.length){
    if(isCommand(tokens[i]))command=tokens[i++]
    else if(!command)throw new SyntaxError('SVG path must begin with a command')
    const upper=command.toUpperCase(), relative=command!==upper
    if(!(upper in PARAMS))throw new SyntaxError(`Unsupported SVG path command ${command}`)
    if(upper==='Z'){
      output.push({cmd:'Z',values:[]});current=[...subpath];previous='Z';cubicControl=quadraticControl=null;command=null;continue
    }
    const arity=PARAMS[upper]
    if(upper==='A'&&tokens[i+3]&&!isCommand(tokens[i+3])&&/^[01]{2}$/.test(tokens[i+3].raw)){const raw=tokens[i+3].raw;tokens.splice(i+3,1,...[...raw].map(rawFlag=>({value:Number(rawFlag),raw:rawFlag})))}
    if(i+arity>tokens.length||tokens.slice(i,i+arity).some(isCommand))throw new SyntaxError(`Incomplete ${command} command`)
    const values=tokens.slice(i,i+arity).map(t=>t.value);i+=arity
    if(upper==='A'&&(![0,1].includes(values[3])||![0,1].includes(values[4])))throw new SyntaxError('Arc flags must be 0 or 1')
    const abs=(x,y)=>relative?[current[0]+x,current[1]+y]:[x,y]
    if(upper==='M'||upper==='L'||upper==='T'){
      const p=abs(values[0],values[1])
      if(upper==='M'){output.push({cmd:'M',values:p});current=p;subpath=[...p];command=relative?'l':'L'}
      else if(upper==='T'){
        const control='QT'.includes(previous)&&quadraticControl?reflect(quadraticControl,current):current
        const end=p,c1=add(current,[(control[0]-current[0])*2/3,(control[1]-current[1])*2/3]),c2=add(end,[(control[0]-end[0])*2/3,(control[1]-end[1])*2/3])
        output.push({cmd:'C',values:[...c1,...c2,...end]});current=end;quadraticControl=control
      }else{output.push({cmd:'L',values:p});current=p}
      previous=upper
      if(upper!=='T')quadraticControl=null
      cubicControl=null
    }else if(upper==='H'||upper==='V'){
      const p=upper==='H'?[relative?current[0]+values[0]:values[0],current[1]]:[current[0],relative?current[1]+values[0]:values[0]]
      output.push({cmd:'L',values:p});current=p;previous=upper;cubicControl=quadraticControl=null
    }else if(upper==='C'){
      const p1=abs(values[0],values[1]),p2=abs(values[2],values[3]),p3=abs(values[4],values[5])
      output.push({cmd:'C',values:[...p1,...p2,...p3]});current=p3;cubicControl=p2;quadraticControl=null;previous='C'
    }else if(upper==='S'){
      const p1='CS'.includes(previous)&&cubicControl?reflect(cubicControl,current):[...current]
      const p2=abs(values[0],values[1]),p3=abs(values[2],values[3])
      output.push({cmd:'C',values:[...p1,...p2,...p3]});current=p3;cubicControl=p2;quadraticControl=null;previous='S'
    }else if(upper==='Q'){
      const q=abs(values[0],values[1]),end=abs(values[2],values[3])
      const c1=add(current,[(q[0]-current[0])*2/3,(q[1]-current[1])*2/3]),c2=add(end,[(q[0]-end[0])*2/3,(q[1]-end[1])*2/3])
      output.push({cmd:'C',values:[...c1,...c2,...end]});current=end;quadraticControl=q;cubicControl=null;previous='Q'
    }else if(upper==='A'){
      const end=abs(values[5],values[6]),curves=arcToCubics(current,values[0],values[1],values[2],values[3],values[4],end)
      if(values[0]===0||values[1]===0){output.push({cmd:'L',values:end})}else for(const curve of curves)output.push({cmd:'C',values:curve})
      current=end;cubicControl=quadraticControl=null;previous='A'
    }
    if(i<tokens.length&&isCommand(tokens[i]))command=tokens[i]
  }
  return output
}

const fmt=n=>{if(!Number.isFinite(n))throw new TypeError('Path coordinates must be finite');const value=Number(n.toFixed(6));return Object.is(value,-0)?'0':String(value)}
export function serializeSvgPath(commands){return commands.map(({cmd,values})=>cmd+(values.length?values.map(fmt).join(' '):'')).join(' ')}
export function normalizeSvgPath(source){return serializeSvgPath(parseSvgPath(source))}
