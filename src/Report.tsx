import { useState } from 'react'
import { ArrowRight, ArrowUpRight, Check, ChevronRight, CircleCheck, FileSearch, GitCompareArrows, Minus, Plus, ScanSearch, Sparkles, Tags, TriangleAlert, Undo2 } from 'lucide-react'
import type { Audit, Translate } from './domain'
import { Dialog } from './Dialogs'

// Decorative contour field, independent of the ATS values.
function contour(u:number,v:number) {
  const x = u * 530 + 95*v
  const peak = (center:number, width:number) => Math.exp(-(((x-center)/width)**2))
  const y = 158 + 64*v - (108 - 50*v)*peak(386+104*v, 69+40*v) - 39*peak(196-80*v,77) + 16*Math.sin(u*14 + v*5)
  return `${x.toFixed(1)},${y.toFixed(1)}`
}
const lines = (n:number,m:number,swap=false) => Array.from({length:n+1},(_,i)=>Array.from({length:m+1},(_,j)=>swap?contour(i/n,j/m):contour(j/m,i/n)).join(' '))
const waves = lines(36,95)
const mesh = lines(76,28,true)
function Terrain(){
  return <svg className="terrain" aria-hidden="true" viewBox="0 0 525 220" preserveAspectRatio="none">
    <defs>
      <linearGradient id="ridge"><stop stopColor="#22D3EE" stopOpacity="0"/><stop offset=".32" stopColor="#22D3EE" stopOpacity=".55"/><stop offset=".78" stopColor="#B5FF49"/><stop offset="1" stopColor="#A3E635" stopOpacity=".4"/></linearGradient>
      <pattern id="grid" width="36" height="36" patternUnits="userSpaceOnUse"><path d="M36 0H0V36" fill="none" stroke="#97d8ad" strokeOpacity=".16"/></pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#grid)"/>
    <g fill="none" stroke="url(#ridge)">{waves.map((points,i)=><polyline key={i} points={points} strokeWidth={i===0?1.5:0.7} opacity={1-i/52}/>)}</g>
    <g fill="none" stroke="#b8ff69" strokeWidth="0.5" opacity=".36">{mesh.map((points,i)=><polyline key={i} points={points}/>)}</g>
    {[[.42,.08],[.58,.24],[.72,0],[.78,.58],[.84,.28],[.93,.8]].map(([u,v])=><g key={u} transform={`translate(${contour(u,v)})`} fill={u<.61?'#5aefff':'#deff91'}><circle r="7" opacity=".12"/><circle r="2.5"/></g>)}
  </svg>
}

export interface Result {
  t:Translate; audit:Audit; score:number; target:number; applied:boolean; confirmed:boolean; busy:boolean
  apply:()=>void; confirm:()=>void; openRewrite:()=>void; edit:(value:string)=>void
}
export function Report(props:Result){
  const {t,score,target,audit,applied,busy,apply} = props
  const [details,show] = useState(false)
  const matched = applied ? [...audit.matched,...audit.missing] : audit.matched
  const title = t('ATS 解析详情','ATS parse details')
  return <>
    <section className="card hero">
      <Terrain/>
      <div className="gauge" role="meter" aria-label={t('匹配度','Match score')} aria-valuenow={score} aria-valuemin={0} aria-valuemax={100} title={`${score} / 100`} tabIndex={0}>
        <svg viewBox="0 0 180 180" aria-hidden="true">
          <circle cx="90" cy="90" r="87" stroke="#84918b" strokeDasharray="1 4.466" strokeWidth="3" opacity=".6"/>
          <circle cx="90" cy="90" r="76" stroke="#29312f" strokeWidth="10"/>
          <circle className="arc" cx="90" cy="90" r="76" pathLength="100" transform="rotate(-90 90 90)" stroke="#A3E635" strokeLinecap="round" strokeDasharray={`${score} 100`} strokeWidth="10"/>
        </svg>
        <div><b>{score}</b><span>/ 100</span></div>
      </div>
      <div className="relative"><div className="flex gap-3 items-center flex-wrap"><h1>{t('ATS 匹配度','ATS match')}</h1><span className={'badge '+(score<80?'amber':'lime')}>{score<80?t('待优化','Fair'):t('优秀','Strong')}</span></div>
        <div className="projection">{score<target?t('预计优化后','Projected'):t('已提升','Improved by')} <strong>{score<target?target:`+${score-audit.score}`}</strong><ArrowUpRight className="text-limebrand"/></div>
        <button className="link plain" onClick={()=>show(true)}>{t('查看解析详情','View parse details')}<ChevronRight/></button>
      </div>
    </section>
    {details && <Dialog t={t} title={title} close={()=>show(false)}><div className="space-y-5">
      {[t('关键词覆盖','Keyword coverage'),t('工作经历','Work experience'),t('结构可读性','Structure'),t('成果量化','Measurable impact')].map((name,i)=>{
        const val = i===0 && applied?100:i===3 && props.confirmed?Math.min(100,audit.metrics[i]+56):audit.metrics[i]
        return <div key={i} title={`${name}: ${val}%`}><div className="line mb-2"><span>{name}</span><b>{val}%</b></div><div className="track"><i style={{width:`${val}%`,background:'#7aab29'}}/></div></div>
      })}<p className="muted">{t('演示评分基于关键词、格式和经历特征模拟，仅供练习。','Demo estimates use keywords, structure and experience signals for practice only.')}</p>
    </div></Dialog>}
    <section className="card keywords">
      <div className="line"><h2><Tags/>{t('关键词匹配','Keyword match')}</h2>
        <button className="link" disabled={busy||!audit.missing.length} onClick={apply}>{applied?<Undo2/>:<Sparkles/>}{applied?t('撤销应用','Undo keywords'):t('应用关键词','Apply keywords')}</button></div>
      <div className="keygroup"><h3><CircleCheck className="text-limebrand"/>{t('已匹配','Matched')} <small>{matched.length}</small></h3><div className="chips">{matched.map(s=><span key={s}>{s}</span>)}</div></div>
      <div className="keygroup"><h3><TriangleAlert className="text-amber-400"/>{t('待补充','Missing')} <small>{applied?0:audit.missing.length}</small></h3>
        {applied?<p className="muted mt-2">{t('已加入草稿，请核实后再投递。','Added to the draft. Verify before applying.')}</p>:<div className="chips missing">{audit.missing.map(s=><span key={s}>{s}</span>)}</div>}
      </div>
    </section>
    <Diff {...props}/>
  </>
}

export function Diff({t,audit,confirmed,confirm,openRewrite,busy,edit,full=false}: Result & {full?:boolean}){
  return <section className="card diff">
    <div className="line"><h2><GitCompareArrows/>{full?t('岗位精准改写','Tailor resume'):t('STAR 改写预览','STAR rewrite preview')}</h2>
      {!full&&<button className="link plain" onClick={openRewrite}>{t('进入改写','Edit draft')}<ArrowRight/></button>}</div>
    {full && <p className="note"><ScanSearch/>{t('按情境、任务、行动与结果组织经历。请核对数字与事实。','Describe the situation, task, action and result. Verify all facts and metrics.')}</p>}
    <div className={'comparison '+(full?'expanded':'')}>
      <div><h3><Minus/>{t('原始描述','Original')}</h3><p>{audit.original}</p></div>
      <div><h3><Plus/>{t('优化建议','Suggested rewrite')}</h3>{full?<textarea className="field" aria-label={t('优化建议','Suggested rewrite')} rows={6} value={audit.revised} disabled={busy||confirmed} onChange={e=>edit(e.target.value)}/>:<p>{audit.revised.split(/(\d+%)/).map((s,i)=>i%2?<strong key={i} className="text-telemetry">{s}</strong>:s)}</p>}</div>
    </div>
    <div className="line mt-4"><span className="muted flex gap-2 items-center"><FileSearch/>{t('工作经历','Experience')} · 01</span><button className="secondary" disabled={busy||!audit.revised.trim()} onClick={confirm}>{confirmed?<Undo2/>:<Check className="text-limebrand"/>}{confirmed?t('撤销改写','Undo rewrite'):t('采纳改写','Accept rewrite')}</button></div>
  </section>
}
