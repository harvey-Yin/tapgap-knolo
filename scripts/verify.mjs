// SPDX-License-Identifier: Apache-2.0
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {root,pack,evidence,run,tmp,json,publicText,digest,notes} from './common.mjs'
import {cases} from '../lab/cases.mjs'
import {evaluate} from '../lab/geometry.mjs'

const home=tmp('verifier')
const qs=json(join(root,'examples','questions.json')),report=json(join(evidence,'index.json'))
const pin=json(join(pack,'pin.json')),files=json(join(pack,'sources.json')),image=join(pack,'skills.v5')
assert.equal(digest(image),pin.sha256)
assert.deepEqual(Object.keys(files).sort(),[...notes].sort())
for (const id of notes) assert.equal(files[id],digest(join(root,'source',id,'SKILL.md')))
run('cli',['verify',image],home)
assert.deepEqual(report.map(s=>s.id),qs.map(s=>s.id))
const objectIds=new Map()
for(const row of report) {
  const {id,decision,fixture,receipt,query,route,sources}=row
  const expected=qs.find(q=>q.id===id)
  assert.equal(query,expected.query)
  assert.equal(fixture,expected.case)
  const c=cases.find(t=>t.id===fixture)
  assert.equal(evaluate(c.targets).decision,decision)
  assert.equal(decision,c.expected)
  const b=join(evidence,id+'.receipt.json')
  const d=JSON.parse(publicText(readFileSync(b,'utf8'),home))
  assert.equal(d.redacted.caller,true)
  assert.equal(d.receipt.query,query)
  assert.equal(d.receipt.receiptId,receipt)
  assert.equal(d.receipt.hitCount,sources.length)
  assert.equal(d.receipt.returned.length,sources.length)
  assert.equal(d.pack.byteSha256,pin.sha256)
  assert.equal(d.pack.stateRoot,pin.stateRoot)
  const v=JSON.parse(run('cli',['receipt','verify',b,'--pack',image],home))
  const cite=JSON.parse(run('cli',['receipt','cite',b,'--pack',image],home))
  assert.deepEqual(v,json(join(evidence,id+'.verify.txt')))
  assert.deepEqual(cite,json(join(evidence,id+'.cite.json')))
  assert.ok(v.ok&&v.redactedCaller&&v.integrity==='record-and-replay'&&v.decision==='allow')
  assert.equal(cite.bundleSha256,'sha256-'+digest(b))
  assert.equal(cite.pack.byteSha256,pin.sha256)
  if (id!=='broad') {
    assert.deepEqual(sources,[id])
    assert.equal(route,'matched')
    objectIds.set(id,d.receipt.returned[0].objectId)
  } else {
    assert.equal(route,'abstain')
    assert.ok(sources.length>1&&sources[0]!=='scope'&&sources.includes('scope'))
    assert.deepEqual(sources.map(k=>objectIds.get(k)),d.receipt.returned.map(v=>v.objectId))
  }
  console.log(id,query,'=>',sources.join(', '),route,decision)
}
assert.equal(new Set(objectIds.values()).size,notes.length)
console.log('All six saved receipts, citations, source hashes and example outcomes checked.')
