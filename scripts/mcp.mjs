// SPDX-License-Identifier: Apache-2.0
// Minimal line-delimited MCP client. Only the local Knolo server is launched.
import {spawn} from 'node:child_process'
import {createInterface} from 'node:readline'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {bins,env} from './common.mjs'

export async function queryServer(home,config,callback){
  const proc=spawn(process.execPath,[bins.mcp,'--config',config],{
    cwd:home,env:env(home),windowsHide:true,stdio:['pipe','pipe','inherit']
  })
  const lines=createInterface({input:proc.stdout,crlfDelay:Infinity})
  let id=0
  const pending=new Map()
  const send=message=>proc.stdin.write(JSON.stringify({jsonrpc:'2.0',...message})+'\n')
  function fail(err){for(const p of pending.values()){clearTimeout(p.timer);p.reject(err)}pending.clear()}
  proc.on('error',fail)
  proc.stdin.on('error',fail)
  proc.once('exit',()=>fail(Error('MCP exited before returning a reply')))
  lines.on('line',line=>{
    let msg
    try{msg=JSON.parse(line)}catch{fail(Error('Malformed MCP response'));return}
    const waiter=pending.get(msg.id)
    if(!waiter)return
    pending.delete(msg.id);clearTimeout(waiter.timer)
    if(msg.error||msg.result?.isError)return waiter.reject(Error('MCP failed for '+waiter.method))
    waiter.resolve(msg.result)
  })
  function request(method,params){
    const n=++id
    return new Promise((resolve,reject)=>{
      const timer=setTimeout(()=>{pending.delete(n);reject(Error('Timeout '+method))},20000)
      pending.set(n,{resolve,reject,timer,method})
      send({method,id:n,params})
    })
  }
  try{
    const init=await request('initialize',{protocolVersion:'2025-11-25',capabilities:{},clientInfo:{name:'tapgap-local',version:'1.0.0'}})
    assert.equal(init.serverInfo.name,'knolo')
    send({method:'notifications/initialized'})
    const {tools}=await request('tools/list',{})
    assert.ok(tools.some(t=>t.name==='knolo_search'))
    return await callback(async query=>{
      const result=await request('tools/call',{name:'knolo_search',arguments:{query,imageIds:['skills']}})
      return result.structuredContent
    })
  }finally{
    lines.close()
    const end=once(proc,'exit').catch(()=>{})
    proc.stdin.end()
    const kill=setTimeout(()=>proc.kill(),1500)
    if(proc.exitCode===null&&proc.signalCode===null)await end
    clearTimeout(kill)
  }
}
