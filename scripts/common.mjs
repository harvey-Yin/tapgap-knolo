// SPDX-License-Identifier: Apache-2.0
import { readFileSync, writeFileSync, existsSync, mkdirSync, mkdtempSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, dirname } from 'node:path'
import { tmpdir } from 'node:os'
import { fileURLToPath } from 'node:url'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'

export const root=dirname(dirname(fileURLToPath(import.meta.url)))
export const pack=join(root,'pack')
export const evidence=join(root,'evidence')
export const notes=['shape','spacing','scope','contact','recheck']
export const json=file=>JSON.parse(readFileSync(file,'utf8'))
export const write=(file,obj)=>writeFileSync(file,JSON.stringify(obj,null,2)+'\n')
export const digest=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
export function tmp(label){return mkdtempSync(join(tmpdir(),'tapgap-'+label+'-'))}
export const bins=Object.fromEntries(['cli','mcp','box'].map(name=>[
 name,join(root,'node_modules','@knolo',name,'bin',name==='cli'?'knolo.mjs':'knolo-'+name+'.mjs')
]))
export function env(home){
 const vars={HOME:home,USERPROFILE:home,APPDATA:home,LOCALAPPDATA:home,
   TEMP:home,TMP:home,TMPDIR:home,XDG_CONFIG_HOME:home,XDG_CACHE_HOME:home,
   NO_COLOR:'1',TZ:'UTC'}
 for(const key of ['SystemRoot','SYSTEMROOT','WINDIR','Path','PATH','PATHEXT','COMSPEC','LANG'])
   if(process.env[key])vars[key]=process.env[key]
 return vars
}
export function run(bin,args,home){
 assert.ok(existsSync(bins[bin]),'Run npm ci --ignore-scripts from the project root first')
 return execFileSync(process.execPath,[bins[bin],...args],{
   cwd:home,env:env(home),timeout:60000,encoding:'utf8',maxBuffer:4*1024*1024,windowsHide:true
 }).trim()
}
export function publicText(body,home){
 const s=body.replaceAll('\\','/').toLowerCase()
 for(const dir of [root,home])assert.ok(!s.includes(dir.replaceAll('\\','/').toLowerCase()),'Unexpected absolute path')
 assert.ok(!/([a-z]:\/|\/(?:users|home|tmp)\/|[\w.+-]+@[\w.-]+\.[a-z]{2,})/i.test(s.replaceAll('https://','')),'Inspect local details before sharing')
 return body
}
export function mount(home){
 const audit=join(home,'audit'),config=join(home,'knolo-mcp.json')
 mkdirSync(audit,{recursive:true})
 const pin=json(join(pack,'pin.json')),file=join(pack,'skills.v5')
 assert.equal(digest(file),pin.sha256)
 run('cli',['mount','add','sha256:'+pin.sha256,'--path',file,'--policy',join(pack,'policy.json'),'--config',config,'--id','skills','--agent','receiver','--audit-dir',audit],home)
 return {config,audit}
}
