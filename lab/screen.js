// SPDX-License-Identifier: Apache-2.0
const $=id=>document.getElementById(id)
let zh=location.hash==='#zh',current=0,scene=cases[0],positions=[],fix=null
const words=(en,cn)=>zh?cn:en
const chinese=[
 ['方角','中心相距超过 24 像素，为什么还会挤到一起？','A 的方形区域是 24 × 24。小角标 B 的中心到 A 最近的角只有 √50 像素，半径 12 像素的检测圆探入了 A。'],
 ['圆角','保持边界框不变，只把 A 的实际命中区换成圆形。','两个控件都放不下边长 24 像素的正方形。两中心相距 √578 像素，检测圆之间和它们与对方命中区都没有侵入。余量非常小，实际设计应尽量留足空间。'],
 ['正好','两个 20 × 20 的方块之间留 4 像素，够吗？','两个圆心相距正好 24 像素。两圆相切，内部没有侵入。参考 W3C 图 5 的第二行。'],
 ['微调','如果只显示两位小数，差异还看得出来吗？','B 向左移动了 0.000001 像素。两位小数仍然显示 24.00，精确计算的结论却变了。'],
 ['长条','中心足够远，还要看什么？','A 的高度不足，B 的检测圆碰到了 A 的真实下边缘。只测两圆之间的距离会漏掉它。'],
 ['三连','把 B 向右移一像素会怎样？','B 向右移能解决左侧的问题，却会挤到右侧的 C。改成沿竖直方向移动 7 像素，可以同时避开两个邻居。'],
 ['重叠','点在重叠位置时，谁会收到事件？','两个标注的区域重叠，现有信息不足以判断点击会落在哪里。先检查叠放顺序、遮挡和事件处理。'],
 ['满尺寸','每一对控件之间都必须留缝吗？','两个方形区域都能放下完整的 24 像素正方形。它们都符合尺寸条件。实际操作时，保留额外空间更友好。']
]
const bounds={w:160,h:96}
const offset=(a,b)=>Number((a+b).toFixed(6))
const put=(id,en,cn)=>$(id).textContent=words(en,cn)
function frame(){
 document.documentElement.lang=zh?'zh-CN':'en'
 put('lang','中文','English')
 put('heading','Same boxes. Enough room to tap?','同样的边界框，点击空间够吗？')
 put('lead','Keep the boxes in place. Switch from a square to a circle, then nudge B. Test eight small layouts against the size and spacing geometry in WCAG 2.2.','方形换成圆形，再挪一挪 B。用八个例子检验 WCAG 2.2 中按钮的尺寸和间距条件。')
 put('hit','Hit area','实际命中区');put('probe','24 px probe','直径 24 像素的检测圆');put('conflict','Intrusion','侵入')
 put('move','Move B · 1 CSS px','移动 B · 每步 1 像素')
 put('reset','Reset','复位')
 put('actual','1 ∶ 1','原始尺寸')
 put('local','Offline · no tracking','离线运行 · 不收集数据')
 put('querytitle','Two verified receipts. Which one helps?','两份凭证都是真的，哪份能解决问题？')
 put('queryintro','In the overlap case, the reviewer needs to know which control receives the event. Replay two real searches of the same local pack. The receipt checks the retrieval. The geometry and the decision need their own evidence.','在重叠案例中，需要查清哪个按钮收到点击事件。两次检索都来自相同的本地知识包。凭证能核验检索过程，具体几何关系仍需另行计算。')
 put('about','See the recorded searches, pin and limits','查看查询记录、知识包标识与适用范围')
 put('layout','Inspect current coordinates and exact comparisons','查看当前坐标和精确比较过程')
 $('scenes').setAttribute('aria-label',words('Cases','案例'))
 const entries=cases.map((x,i)=>{
   const b=document.createElement('button');b.type='button';b.innerHTML='<b>0'+(i+1)+'</b>'+words(x.label,chinese[i][0])
   b.addEventListener('click',()=>selectCase(i));return b
 })
 $('scenes').replaceChildren(...entries)
 document.querySelectorAll('[data-x]').forEach((b,i)=>b.setAttribute('aria-label',words(['Left','Up','Down','Right'][i]+' one pixel','向'+['左','上','下','右'][i]+'一像素')))
 $('flow').innerHTML=['broad','scope'].map((id,i)=>{
   const row=records.find(x=>x.id===id)
   const desc=i?words('One matching note asks who receives the interaction. With overlapping regions, request better evidence before deciding.','只找到一篇讨论事件派发的笔记。区域重叠时，应先核实真实命中区。'):
   words('Three notes match. Taking the first one would send the reviewer to the dimensions of a shape. Keep the question open.','三篇笔记都命中。第一篇只在讲形状，暂时不下判断。')
   return '<article><span class="tag">'+words('Verified query','已核验的查询')+' 0'+(i+1)+'</span><h3>“'+row.query+'”</h3><div class="guide">'+row.sources.map(k=>'<b>'+k+'</b>').join(' → ')+'</div><p>'+desc+'</p></article>'
 }).join('')
 $('evidence').textContent=words('Recorded Knolo retrievals. The browser makes no live calls. Verify with npm run verify.\\nCluster checks cover only disjoint, axis-aligned rounded rectangles in CSS px. Review actual dispatch, other states, and WCAG exceptions separately. No page-level verdict.','下方为已保存的 Knolo 结果，页面不发起实时请求。可运行 npm run verify 复核。\\n这里只检查互不重叠、与坐标轴对齐的矩形和等半径圆角矩形。请单独核实真实点击区域、其他界面状态和例外条款。结论仅覆盖示例。').replaceAll('\\n','\n')+'\n\n'+JSON.stringify({pin,queries:records},null,2)
}
function selectCase(i){current=i;scene=cases[i];positions=scene.targets.map(t=>({...t}));draw()}
function draw(message=''){
 const v=evaluate(positions),actual=$('visual').classList.contains('actual')
 Array.from($('scenes').children).forEach((b,i)=>b.setAttribute('aria-pressed',i===current))
 put('title',scene.title,scene.zh);put('question',scene.ask,chinese[current][1])
 put('scale',actual?'160 × 96 CSS px':'Magnified · CSS px',actual?'160 × 96 CSS 像素':'放大展示 · CSS 像素')
 put('why','Original layout · '+scene.why,'原始布局 · '+chinese[current][2])
 const b=positions.find(t=>t.id==='B')
 $('coord').textContent='('+b.x+', '+b.y+')'
 const names={inspect:words('Inspect the hit areas','需要查明真实命中区'),blocked:words('Spacing conflict','存在间距冲突'),clear:words('Geometry clears','几何检查通过')}
 $('decision').textContent=names[v.decision];$('decision').className=v.decision
 let s='<defs><pattern id="grid" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M4 0H0V4" fill="none" stroke="#9cb9ca" opacity=".24" stroke-width=".17"/></pattern></defs><rect width="160" height="96" fill="url(#grid)"/>'
 const evidenceLines=[]
 positions.forEach((t,i)=>{
   const cx=t.x+t.w/2,cy=t.y+t.h/2
   s+='<rect x="'+t.x+'" y="'+t.y+'" rx="'+t.r+'" width="'+t.w+'" height="'+t.h+'" fill="'+(i===1?'#ffc76a':'#acf4cd')+'" fill-opacity=".93"/>'
   const reach=Math.max(t.h/2,12),sy=cy<48?Math.max(6,cy-reach-6):Math.min(92,cy+reach+8)
   s+='<text x="'+cx+'" y="'+sy+'" font-family="system-ui" text-anchor="middle" fill="#eef9f8" font-size="3.65">'+t.id+' · '+t.w+'×'+t.h+'</text>'
 })
 for(const a of v.targets) {
   if(!a.size)s+='<circle cx="'+a.cx+'" cy="'+a.cy+'" r="12" stroke="#ffd06b" stroke-width=".65" stroke-dasharray="1.6 1.25" fill="#ffd588" fill-opacity=".08"/>'
   s+='<circle cx="'+a.cx+'" cy="'+a.cy+'" r=".78" fill="#152d38" stroke="#f9faf0" stroke-width=".28"/>'
   for(const test of a.checks.filter(p=>p.relation==='intrudes')){
    const other=v.targets.find(k=>k.id===test.other),z=Math.sign(other.cx-a.cx),h=Math.sign(other.cy-a.cy)
    const x=a.cx+test.dx*z,y=a.cy+test.dy*h
    s+='<path stroke="#ff704f" stroke-width=".95" d="M'+a.cx+' '+a.cy+'L'+x+' '+y+'"/><circle cx="'+x+'" cy="'+y+'" r="1" fill="#ff704f"/>'
    evidenceLines.push(a.id+' → '+test.other+' · '+(test.surface==='circle'?words('probe','检测圆'):words('hit area','命中区'))+' · '+test.dx+'² + '+test.dy+'² < '+test.limit+'²')
   }
 }
 const desc=positions.map(a=>a.id+' '+a.w+'×'+a.h+' @ '+a.x+','+a.y).join('. ')
 $('visual').innerHTML='<svg viewBox="0 0 160 96" role="img" aria-label="'+desc+'">'+s+'</svg>'
 $('numbers').textContent=v.decision==='inspect'?words('Overlap','重叠')+' · '+v.overlaps.map(x=>x.join(' + ')).join(', '):
   evidenceLines[0]||v.targets.map(t=>t.id+' '+(t.size?words('size','尺寸'):words('spacing','间距'))).join('  ·  ')
 $('coords').textContent=JSON.stringify({positions,result:v},null,2)
 fix=repair(positions,'B',bounds)
 const hint=fix?words('Try move','试用位移')+' · Δx '+fix.dx+' / Δy '+fix.dy:v.decision==='clear'?words('All supplied targets clear','当前布局已通过'):words('Review manually','需要人工核对')
 $('repair').textContent=hint;$('repair').disabled=!fix
 $('change').textContent=message
}
$('lang').onclick=()=>{zh=!zh;frame();draw()}
$('actual').onclick=()=>{$('actual').setAttribute('aria-pressed',$('visual').classList.toggle('actual'));draw()}
$('reset').onclick=()=>selectCase(current)
$('repair').onclick=()=>{if(fix){positions=fix.targets;draw(words('Whole-pixel move applied. All neighbors checked.','已移动 B，并重新检查所有相邻控件。'))}}
document.querySelectorAll('[data-x]').forEach(el=>el.onclick=()=>{
 const b=positions.find(t=>t.id==='B'),x=offset(b.x,Number(el.dataset.x)),y=offset(b.y,Number(el.dataset.y))
 if(x<0||x+b.w>bounds.w||y<0||y+b.h>bounds.h){$('change').textContent=words('Viewport edge reached.','已到达边界。');return}
 b.x=x;b.y=y;draw()
})
frame();selectCase(0)
