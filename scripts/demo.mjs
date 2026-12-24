// SPDX-License-Identifier: Apache-2.0
// Build a portable offline page from the exact tested modules. No bundler needed.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {root,evidence,pack,json} from './common.mjs'
const read=name=>readFileSync(join(root,'lab',name),'utf8')
const bundle=name=>read(name).replace(/^export \{[^}]*\}\s*$/gm,'')
const data=name=>JSON.stringify(name).replaceAll('<','\\u003c')
const code=["'use strict'",bundle('geometry.mjs'),bundle('cases.mjs'),
  'const records='+data(json(join(evidence,'index.json'))),
  'const pin='+data(json(join(pack,'pin.json'))),read('screen.js')].join('\n')
const html=read('page.html').replace('/*CODE*/',()=>code)
if(/<script[^>]* src|<iframe|https?:\/\/(?!www\.w3\.org)|\bfetch\s*\(/i.test(html))throw Error('Unexpected browser dependency')
writeFileSync(join(root,'index.html'),html)
console.log('index.html · '+Buffer.byteLength(html)+' bytes')
