// SPDX-License-Identifier: Apache-2.0
import { test } from 'node:test'
import assert from 'node:assert/strict'
import {evaluate,repair} from '../lab/geometry.mjs'
import {cases} from '../lab/cases.mjs'
const byId=id=>cases.find(t=>t.id===id).targets
const at=(id,x,y,w,h=w,r=0)=>({id,x,y,w,h,r})
const bounds={w:160,h:96}
for(const c of cases) test('fixture '+c.id,()=>{
  const q=evaluate(c.targets)
  assert.equal(q.decision,c.expected)
  const fix=repair(c.targets,c.moving,bounds)
  if(c.expected==='blocked') {
    assert.ok(fix)
    assert.equal(evaluate(fix.targets).decision,'clear')
  } else assert.equal(fix,null)
})
test('same bounds, different geometry and different witness',()=>{
  const sharp=evaluate(byId('corner')),round=evaluate(byId('round'))
  assert.deepEqual(sharp.targets.map(t=>t.decision),['size','blocked'])
  assert.deepEqual(round.targets.map(t=>t.decision),['spacing','spacing'])
  const [p]=sharp.targets[1].checks
  assert.deepEqual([p.other,p.surface,p.dx,p.dy,p.limit],['A','target',5,5,12])
  assert.ok(round.targets[1].checks.every(x=>x.relation==='clear'))
})
test('closed size square, empty interior at spacing contact',()=>{
  assert.equal(evaluate(byId('touch')).targets[0].checks[1].relation,'tangent')
  assert.equal(evaluate(byId('fraction')).targets[0].checks[1].relation,'intrudes')
  for (const [w,large] of [[23.999999,false],[24,true],[24.000001,true]])
    assert.equal(evaluate([at('a',0,0,w)]).targets[0].size,large)
  assert.equal(evaluate([at('a',0,0,24,24,.001)]).targets[0].size,false)
  for(const [d,large] of [[33.941124,false],[33.941126,true]])
    assert.equal(evaluate([at('a',0,0,d,d,d/2)]).targets[0].size,large)
})
test('one edit is checked against a third neighbor and viewport',()=>{
  const ts=byId('neighbors'),original=JSON.stringify(ts)
  assert.equal(repair(ts,'B',bounds,6),null)
  const fix=repair(ts,'B',bounds,7)
  assert.deepEqual([fix.dx,fix.dy],[0,7])
  assert.equal(JSON.stringify(ts),original)
  const row=[at('left',0,0,20),at('right',23,0,20)]
  assert.equal(repair(row,'right',{w:43,h:20}),null)
  assert.equal(repair(row,'right',{w:44,h:20}).dx,1)
})
test('all relevant neighbor surfaces are inspected',()=>{
  const q=evaluate(byId('strip'))
  assert.deepEqual(q.targets[1].checks.map(p=>[p.surface,p.relation]),[['target','intrudes'],['circle','clear']])
})
test('rounded rectangles, exact contact and true overlap',()=>{
  const a=at('a',0,0,40,20,10)
  assert.equal(evaluate([a,at('b',32,16,20,20,10)]).overlaps.length,0)
  assert.equal(evaluate([a,at('b',31,16,20,20,10)]).overlaps.length,1)
  assert.equal(evaluate([a,at('b',40,0,24)]).targets[0].decision,'spacing')
})
test('reject incomplete inputs and unsupported geometry',()=>{
  const a=at('a',1,1,20)
  for(const q of [[],[a,a],[{...a,rotation:10}],[{...a,h:0}],[{...a,r:11}],
    [{...a,w:NaN}],[{...a,x:1.00000001}],[{...a,x:0.0000001}],[{...a,y:Infinity}],
    [{...a,id:'hi there'}],[{...a,y:null}],Array(129).fill(a)]) assert.throws(()=>evaluate(q))
})
test('an independent enumerator checks all 65,025 integer offsets on a sharp pair',()=>{
  // Oracle projects an external point by clamping to the other rectangle's faces.
  // It uses native integer arithmetic directly, independent of the core model.
  const a=at('a',-8,-6,16,12)
  function into(x,y,rx,ry){
    const cx=Math.min(rx+8,Math.max(x,rx-8)), cy=Math.min(ry+6,Math.max(y,ry-6))
    return (x-cx)**2+(y-cy)**2 < 144
  }
  for (let dx=-127;dx<=127;dx++) for (let dy=-127;dy<=127;dy++){
    const b=at('b',dx-8,dy-6,16,12)
    const overlap=Math.abs(dx)<16&&Math.abs(dy)<12
    const blocked=dx*dx+dy*dy<576||into(0,0,dx,dy)||into(dx,dy,0,0)
    assert.equal(evaluate([a,b]).decision,overlap?'inspect':blocked?'blocked':'clear')
  }
})
test('reflection, translation, order and 90° rotation preserve the decision',()=>{
  for(const c of cases)for(const [dx,dy] of [[100,100],[-8,-72],[1047,800]]){
    const move=c.targets.map(t=>({...t,x:Number((dy-t.y-t.h).toFixed(6)),y:Number((dx+t.x).toFixed(6)),w:t.h,h:t.w}))
    assert.equal(evaluate(move.reverse()).decision,c.expected)
    assert.equal(evaluate(c.targets.map(t=>({...t,x:Number((-t.x-t.w).toFixed(6))}))).decision,c.expected)
  }
})
