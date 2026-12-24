// SPDX-License-Identifier: Apache-2.0
import {join} from 'node:path'
import {readFileSync,writeFileSync,copyFileSync,mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
import {root,pack,evidence,run,mount,tmp,json,publicText,write} from './common.mjs'
import {queryServer} from './mcp.mjs'
import {cases} from '../lab/cases.mjs'
import {evaluate} from '../lab/geometry.mjs'

const home=tmp('reader'),{config}=mount(home)
const output=process.argv.includes('--record')?evidence:join(home,'evidence')
mkdirSync(output,{recursive:true})
const question=json(join(root,'examples','questions.json')),image=join(pack,'skills.v5')
const report=[]
await queryServer(home,config,async search=>{
 for(const {id,query,marker,case:fixture} of question) {
  const result=await search(query)
  const hit=result?.hits?.[0],receipt=result?.receipts?.[0]?.receiptId
  console.log(id,result.hits.length,hit?.excerpt?.slice(0,90))
  assert.equal(hit?.imageId,'skills')
  const wanted=id==='broad'?'scope':id
  const sources=result.hits.map(h=>h.excerpt?.match(/^source: skills\/([a-z]+)\/SKILL\.md/m)?.[1])
  assert.ok(sources.every(Boolean))
  const safeRoute=sources.length===1&&sources[0]===wanted
  assert.equal(safeRoute,id!=='broad')
  if (!safeRoute) assert.ok(sources.includes(wanted) && sources[0]!==wanted)
  assert.ok(hit.excerpt.toLowerCase().includes(marker.toLowerCase()),'Expected hit for '+id)
  assert.match(receipt,/^qr_[0-9a-f]+$/)
  const bundle=join(home,id+'.receipt.json')
  run('cli',['receipt','export',receipt,'--config',config,'--out',bundle,'--redact'],home)
  const body=publicText(readFileSync(bundle,'utf8'),home)
  assert.ok(body.includes(query) && body.includes(receipt))
  const verify=run('cli',['receipt','verify',bundle,'--pack',image],home)
  const cite=run('cli',['receipt','cite',bundle,'--pack',image],home)
  assert.ok(verify.length&&cite.length)
  const verified=JSON.parse(cite)
  assert.equal(verified.version,'knolo-verified-answer-v1')
  publicText(verify+'\n'+cite,home)
  const c=cases.find(row=>row.id===fixture)
  const decision=evaluate(c.targets).decision
  assert.equal(decision,c.expected)
  copyFileSync(bundle,join(output,id+'.receipt.json'))
  writeFileSync(join(output,id+'.verify.txt'),verify+'\n')
  writeFileSync(join(output,id+'.cite.json'),cite+'\n')
  report.push({id,query,fixture,receipt,decision,sources,route:safeRoute?'matched':'abstain'})
 }
})
write(join(output,'index.json'),report)
console.log('MCP, receipt export, verify and cite:',report.length,'queries complete')
