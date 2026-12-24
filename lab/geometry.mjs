// SPDX-License-Identifier: Apache-2.0
// Coordinates in doubled millionths of one CSS pixel. Every predicate is exact for
// the accepted decimal grid. Only *displayed* distances go through Math.hypot.
const U = 2_000_000n, R = 12n * U
const sq = a => a*a
const abs = a => a < 0n ? -a : a
const nonneg = a => a < 0n ? 0n : a
const px = n => Number(n) / Number(U)
const fields = new Set(['id','x','y','w','h','r'])

function units(n) {
  if (typeof n !== 'number' || !Number.isFinite(n) || Math.abs(n) > 1e6)
    throw new TypeError('Use finite CSS pixel numbers within ±1,000,000')
  const [a,b=''] = String(Math.abs(n)).split('.')
  if (!/^\d+$/.test(a) || !/^\d{0,6}$/.test(b))
    throw new RangeError('Use at most six decimal places. No silent rounding.')
  return (n < 0 ? -2n : 2n) * BigInt(a + b.padEnd(6,'0'))
}

// Each hit region is an axis-aligned rectangular core plus a radius-r disc.
// A sharp-cornered button uses r=0. A circle has w=h=2r.
function normalize(t) {
  if (!t || typeof t !== 'object' || Array.isArray(t) ||
      Object.keys(t).some(k => !fields.has(k)))
    throw new TypeError('Expected one hit area {id,x,y,w,h,r?}. Verify shape and clipping first.')
  if (typeof t.id !== 'string' || !/^[a-zA-Z0-9_-]{1,40}$/.test(t.id))
    throw new TypeError('Use an ASCII target id with 1–40 letters, digits, - or _')
  const [x,y,w,h,r] = [t.x,t.y,t.w,t.h,t.r === undefined ? 0 : t.r].map(units)
  if (w <= 0n || h <= 0n || r < 0n || 2n*r > w || 2n*r > h)
    throw new RangeError('Both spans must be positive. Radius must fit both spans.')
  const ax=w/2n-r, ay=h/2n-r
  // Convexity and central symmetry make the centered square the optimal one.
  // Test the distance of a corner from the core without taking a square root.
  const large = sq(nonneg(R-ax)) + sq(nonneg(R-ay)) <= sq(r)
  return {id:t.id,x:x+w/2n,y:y+h/2n,r,ax,ay,large}
}

function collision(a,b) {
  const dx=abs(a.x-b.x)-a.ax-b.ax, dy=abs(a.y-b.y)-a.ay-b.ay, r=a.r+b.r
  if (!r) return dx<0n && dy<0n
  return sq(nonneg(dx)) + sq(nonneg(dy)) < sq(r)
}

function witness(a,b,virtual) {
  const dx=nonneg(abs(a.x-b.x)-(virtual?0n:b.ax))
  const dy=nonneg(abs(a.y-b.y)-(virtual?0n:b.ay))
  const limit=R+(virtual?R:b.r)
  const delta=sq(dx)+sq(dy)-sq(limit)
  return {
    other:b.id, surface:virtual?'circle':'target',
    relation:delta<0n?'intrudes':delta===0n?'tangent':'clear',
    // Decimal strings expose the exact decision, including sub-pixel cases.
    dx:px(dx), dy:px(dy), limit:px(limit), deltaUnits2:String(delta),
    marginPx:Math.hypot(px(dx),px(dy))-px(limit)
  }
}

function evaluate(targets) {
  if (!Array.isArray(targets) || !targets.length || targets.length>128)
    throw new RangeError('Inspect a local cluster of 1 to 128 targets')
  const ts=Array.from(targets,normalize)
  if (new Set(ts.map(t=>t.id)).size !== ts.length) throw new TypeError('Duplicate target id')
  const overlaps=[]
  for (let i=0;i<ts.length;i++) for (let j=i+1;j<ts.length;j++)
    if (collision(ts[i],ts[j])) overlaps.push([ts[i].id,ts[j].id])
  // An overlap makes the effective hit shapes ambiguous. Never award a pass.
  if (overlaps.length) return {decision:'inspect',overlaps,targets:[]}
  const results=ts.map(a=>{
    const checks=[]
    if (!a.large) for (const b of ts) {
      if (b===a) continue
      checks.push(witness(a,b,false))
      if (!b.large) checks.push(witness(a,b,true))
    }
    const failed=checks.some(p=>p.relation==='intrudes')
    return {id:a.id,cx:px(a.x),cy:px(a.y),size:a.large,checks,
      decision:a.large?'size':failed?'blocked':'spacing'}
  })
  return {decision:results.some(a=>a.decision==='blocked')?'blocked':'clear',overlaps,targets:results}
}

// Search a finite edit space. First hit is optimal *in this space only*.
// No monotonicity assumption: a move can take a button nearer a third control.
function repair(targets,id,bounds,maxStep=48) {
  const before=evaluate(targets)
  if (!targets.some(t=>t.id===id)) throw new Error('Unknown moving target')
  if (!Number.isInteger(maxStep)||maxStep<0||maxStep>256) throw new RangeError('Invalid search budget')
  if (!bounds||units(bounds.w)<=0n||units(bounds.h)<=0n) throw new RangeError('Finite positive bounds required')
  const inside=t=>t.x>=0 && t.y>=0 && units(t.x)+units(t.w)<=units(bounds.w) && units(t.y)+units(t.h)<=units(bounds.h)
  if (!targets.every(inside)) throw new RangeError('Viewport must contain all initial targets')
  if (before.decision!=='blocked') return null
  for (let step=1;step<=maxStep;step++) {
    for (const [dx,dy] of [[step,0],[0,step],[-step,0],[0,-step]]) {
      const next=targets.map(t=>t.id!==id ? t : {...t,x:px(units(t.x)+BigInt(dx)*U),y:px(units(t.y)+BigInt(dy)*U)})
      if (next.every(inside)&&evaluate(next).decision==='clear') return {id,dx,dy,targets:next}
    }
  }
  return null
}

export { evaluate,repair }
