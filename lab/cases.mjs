// SPDX-License-Identifier: Apache-2.0
// 160 × 96 CSS px. Letter IDs are stable across the guide, browser and CLI.
const tile=(id,x,y,w,h=w,r=0)=>({id,x,y,w,h,r})
const cases=[
  {id:'corner',label:'The square',title:'Does the badge have room?',
    zh:'方形按钮旁的小角标',ask:'The centers are over 24 px apart. Which test could still fail?',
    why:'A is 24 × 24. B is just 6 × 6. The nearest point of the real square is only √50 px from B’s center. Its 12 px probe cuts that corner.',
    guide:'spacing',moving:'B',expected:'blocked',targets:[tile('A',58,30,24),tile('B',84,56,6)]},
  {id:'round',label:'Same boxes',title:'Change only the hit shape',
    zh:'同一对边界框，改为圆形',ask:'What happens if A is a disc inscribed in the same box?',
    why:'Neither shape can contain a 24 px square. Their centers are √578 px apart. Both 12 px probes clear each other and the opposite hit areas. This fragile result is a diagnostic, not advice to shrink controls.',
    guide:'shape',moving:'B',expected:'clear',targets:[tile('A',58,30,24,24,12),tile('B',84,56,6)]},
  {id:'touch',label:'Touch',title:'The exact contact case',
    zh:'间距恰好够',ask:'Can two 20 × 20 buttons share a 4 px gutter?',
    why:'Their centers are exactly 24 CSS px apart. The two probes meet at one point, with no interior overlap. This matches row 2 of W3C figure 5.',
    guide:'contact',moving:'B',expected:'clear',targets:[tile('A',58,38,20),tile('B',82,38,20)]},
  {id:'fraction',label:'Nudge',title:'One millionth of a pixel',
    zh:'只差百万分之一像素',ask:'Both displayed distances may round to 24. Are they equal?',
    why:'B moved left by 0.000001 CSS px. The exact squared-distance comparison flips, even though a two-decimal display still says 24.00.',
    guide:'contact',moving:'B',expected:'blocked',targets:[tile('A',58,38,20),tile('B',81.999999,38,20)]},
  {id:'strip',label:'Wide bar',title:'The other shape still counts',
    zh:'长条命中区不能只看中心',ask:'Do distant centers settle the question?',
    why:'A is a long, thin hit area. Both controls need spacing. B’s probe meets the real lower edge of A before it can reach the far-away probe of A.',
    guide:'spacing',moving:'B',expected:'blocked',targets:[tile('A',22,26,103,16),tile('B',105,45,12)]},
  {id:'neighbors',label:'Third control',title:'A one-pixel fix can backfire',
    zh:'下一颗按钮会挡住修复位置',ask:'Does sliding B one pixel right solve the row?',
    why:'The two gaps need independent checks. Moving B right helps the first pair and hurts the second. A small vertical move clears both. The search tests the complete cluster again.',
    guide:'recheck',moving:'B',expected:'blocked',targets:[tile('A',46,38,20),tile('B',69,38,20),tile('C',93,38,20)]},
  {id:'stack',label:'Overlap',title:'A reason to ask for better evidence',
    zh:'命中区域不清楚时停止推断',ask:'Which control actually receives a pointer at the overlap?',
    why:'The two supplied hit regions overlap. Without the actual dispatch regions, the checker declines to give either target a result. Inspect layering and event handling first.',
    guide:'scope',moving:'B',expected:'inspect',targets:[tile('A',54,32,32),tile('B',78,43,24)]},
  {id:'rail',label:'Full size',title:'Large targets can abut',
    zh:'相邻的达标按钮',ask:'Is a gap mandatory between every two controls?',
    why:'These square controls each hold a complete 24 px square. Neither requires a spacing probe. The guide still recommends generous, easy-to-hit controls.',
    guide:'shape',moving:'B',expected:'clear',targets:[tile('A',56,36,24),tile('B',80,36,24)]}
]
export { cases }
