// SPDX-License-Identifier: Apache-2.0
import {copyFileSync, mkdirSync, readFileSync, readdirSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {root,pack,json,write,tmp,notes,digest,run,publicText} from './common.mjs'

const home=tmp('builder'),config=join(home,'box.config.json')
const authored=join(root,'source'),scoped=join(home,'skills')
for(const name of notes){
  const dst=join(scoped,name)
  mkdirSync(dst,{recursive:true})
  const source=join(authored,name,'SKILL.md')
  publicText(readFileSync(source,'utf8'),home)
  copyFileSync(source,join(dst,'SKILL.md'))
}
mkdirSync(join(home,'managed'))
run('box',['init','--config',config,'--skills',scoped,'--managed-skills',join(home,'managed'),'--agent','publisher'],home)
run('box',['build','--config',config],home)
const built=join(home,'.knolo','box')
const v5=join(built,'skills.v5')
run('cli',['verify',v5],home)
const info=json(join(built,'pins.json'))
const pins=info.scopes?.skills||info.skills||info.images?.skills
if (!pins?.stateRoot || !pins?.sha256) {
 console.log('Pin format',Object.keys(info),Object.keys(info.scopes||{}))
 throw Error('Unexpected pin format')
}
const pin={sha256:pins.sha256.replace(/^sha256[:-]/,''),stateRoot:pins.stateRoot}
assert.equal(pin.sha256,digest(v5))
for (const file of ['skills.v5','policy.json']) publicText(readFileSync(join(built,file),'utf8'),home)
const dest=process.argv.includes('--record')?pack:join(home,'rebuilt')
mkdirSync(dest,{recursive:true})
for(const file of ['skills.v5','policy.json'])copyFileSync(join(built,file),join(dest,file))
write(join(dest,'pin.json'),pin)
write(join(dest,'sources.json'),Object.fromEntries(notes.map(n=>[n,digest(join(scoped,n,'SKILL.md'))])))
console.log('Local skills only. Files prepared:',readdirSync(dest).length)
console.log(JSON.stringify(pin))
