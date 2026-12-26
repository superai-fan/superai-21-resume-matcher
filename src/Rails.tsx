import { useState } from 'react'
import { Activity, ArrowDownToLine, BriefcaseBusiness, Check, ChevronDown, ChevronRight, Circle, CircleCheck, FileText, FileUp, FolderOpen, ListChecks, LoaderCircle, Maximize2, Pencil, ScanLine, Settings2, SlidersHorizontal, Sparkles, Upload, X } from 'lucide-react'
import { intensities, roleNames, stages, type ResumeAuditJobRequest, type Role, type Translate } from './domain'
import { Dialog } from './Dialogs'

interface Inputs {
  t:Translate; role:Role; pick:(r:Role)=>void; req:ResumeAuditJobRequest; busy:boolean; live:boolean
  editor:(kind:'resume'|'jd')=>void; updateJD:(text:string)=>void; intensity:(value:ResumeAuditJobRequest['intensity'])=>void; run:()=>void
}
export function Workspace({t,role,pick,req,busy,editor,updateJD,intensity,run,live}:Inputs){
  const names = roleNames(t)
  const [parse,show] = useState(false)
  const fields = [[t('工作经历','Experience'),/经历|工作|experience|work/i],[t('教育背景','Education'),/教育|学位|education|degree/i],[t('技能','Skills'),/技能|技术|skills|technologies/i],[t('量化指标','Metrics'),/\d+%/]] as const
  return <aside className="card workspace" aria-label={t('分析配置','Setup')}>
    <div className="line"><h2><SlidersHorizontal/>{t('分析配置','Setup')}</h2><button className="icon" disabled={busy} title={t('简历库','Resume library')} aria-label={t('简历库','Resume library')} onClick={()=>editor('resume')}><FolderOpen/></button></div>
    <fieldset disabled={busy} className="flex flex-col flex-1 gap-5">
      <div><label htmlFor="role">{t('目标岗位','Target role')}</label>
        <div className="select field mt-2"><BriefcaseBusiness/><select id="role" value={role} onChange={e=>pick(e.target.value as Role)}><option value="engineer">{names.engineer}</option><option value="product">{names.product}</option></select><ChevronDown/></div>
      </div>
      <div><div className="line mb-2"><span id="resume-label">{t('个人简历','Resume')}</span><button className="link plain" onClick={()=>editor('resume')}><Upload/>{t('上传','Upload')}</button></div>
        <button className="doc" aria-describedby="resume-label" onClick={()=>editor('resume')}><span className="fileicon"><FileText/></span><span className="truncate text-left"><b className="block truncate">{req.resumeTitle}</b><small>{new TextEncoder().encode(req.resumeMarkdown).length} B · {t('已载入','Loaded')}</small></span><Pencil className="ml-auto"/></button>
        <button onClick={()=>show(true)} className="link plain parse"><ScanLine/> {t('ATS 解析检查','ATS parse check')}<ChevronRight/></button>
      </div>
      <div className="jd"><div className="line mb-2"><label htmlFor="jd">{t('岗位描述','Job description')} (JD)</label><button className="icon" aria-label={t('上传岗位描述','Upload job description')} onClick={()=>editor('jd')}><FileUp/></button></div>
        <div className="text-box"><textarea id="jd" value={req.jobDescription} onChange={e=>updateJD(e.target.value)} placeholder={t('粘贴岗位描述…','Paste a job description…')}/><div className="line"><small>{req.jobDescription.length} {t('字符','characters')}</small><button className="icon" aria-label={t('展开编辑','Expand editor')} onClick={()=>editor('jd')}><Maximize2/></button></div></div>
      </div>
      <div><span id="intensity-label" className="flex items-center gap-2">{t('改写强度','Rewrite intensity')}<Settings2 className="muted"/></span><div role="group" aria-labelledby="intensity-label" className="segments strength mt-2">{intensities.map((item,i)=><button key={item} aria-pressed={req.intensity===item} onClick={()=>intensity(item)}>{[t('保守','Gentle'),t('均衡','Balanced'),t('激进','Bold')][i]}</button>)}</div></div>
      <button className="primary launch" disabled={!req.jobDescription.trim()} onClick={run}>{busy?<LoaderCircle className="animate-spin"/>:<Sparkles/>}{live?t('检查桥接服务','Check bridge'):busy?t('分析中…','Analyzing…'):t('分析并优化','Analyze & tailor')}</button>
    </fieldset>
    {parse&&<Dialog title={t('ATS 解析检查','ATS parse check')} close={()=>show(false)} t={t}>{fields.map(([label,re])=><div className="line py-3" key={label}>{label}{re.test(req.resumeMarkdown)?<span className="link"><CircleCheck/>{t('已识别','Detected')}</span>:<span className="text-amber-400">{t('未识别','Not found')}</span>}</div>)}</Dialog>}
  </aside>
}

interface QueueProps { t:Translate; role:Role; step:number; cancel:()=>void; exportReport:()=>void; dirty:boolean }
const statusLabels = (t:Translate)=>[t('准备中','Draft'),t('已投递','Applied'),t('面试中','Interview'),t('已录用','Offer'),t('已结束','Closed')]
function Tracker({t,role}:{t:Translate;role:Role}){
  const [rows,setRows]=useState([{name:'Nova Labs',status:2},{name:'Orbit Studio',status:1},{name:'Vertex AI',status:0}])
  const [add,setAdd]=useState(false)
  const [name,setName]=useState('')
  return <section className="card tracker">
    <div className="line"><h2><BriefcaseBusiness/>{t('求职追踪','Applications')}</h2><button className="icon plus" aria-label={t('新增申请','Add application')} onClick={()=>setAdd(true)}>+</button></div>
    {rows.map((row,i)=><div className="application" key={i}>
      <div className={`company logo${i%3}`} aria-hidden="true"><svg viewBox="0 0 32 32">{[<path d="M4 25V7h6l12 11V7h6v18h-6L10 14v11Z"/>,<g fill="none" stroke="currentColor" strokeWidth="3.5" transform="rotate(-42 16 16)"><ellipse cx="16" cy="16" rx="13" ry="7"/><circle cx="16" cy="16" r="2"/></g>,<path d="M3 6h7l6 12L22 6h7L16 28Z"/>][i%3]}</svg></div>
      <div className="min-w-0"><b className="block truncate">{row.name}</b><small className="block truncate">{roleNames(t)[role]}</small></div>
      <div className={`state state${row.status}`}><span>{statusLabels(t)[row.status]}</span><ChevronDown/><select aria-label={`${row.name} · ${t('申请状态','Application status')}`} value={row.status} onChange={e=>setRows(rows.map((r,j)=>i===j?{...r,status:Number(e.target.value)}:r))}>{statusLabels(t).map((s,k)=><option key={k} value={k}>{s}</option>)}</select></div>
    </div>)}
    {add&&<Dialog title={t('新增申请','Add application')} close={()=>setAdd(false)} t={t}><form onSubmit={e=>{e.preventDefault();if(name.trim()){setRows([{name:name.trim(),status:0},...rows]);setAdd(false);setName('')}}}><label>{t('公司名称','Company name')}<input className="field mt-3" value={name} onChange={e=>setName(e.target.value)}/></label><button className="primary mt-5" disabled={!name.trim()}>{t('添加','Add')}</button></form></Dialog>}
  </section>
}
export function Queue({t,role,step,cancel,exportReport,dirty}:QueueProps){
  const busy=step>=0 && step<5
  const progress=step<0?0:step===5?100:step*20+5
  return <aside className="right-rail" aria-label={t('任务与申请','Tasks and applications')}>
    <section className="card queue">
      <div className="line"><h2><ListChecks/>{t('任务队列','Task queue')}</h2>{busy?<button className="icon" aria-label={t('取消分析','Cancel analysis')} onClick={cancel}><X/></button>:<span className="badge cyan"><Activity/>{step<0?t('待运行','Ready'):t('已完成','Complete')}</span>}</div>
      <div className="progress-label line"><span>{t('简历诊断与优化','Resume optimization')}</span><b>{progress}%</b></div>
      <div role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-label={t('进度','Progress')} aria-valuenow={progress} className="track"><i style={{width:`${progress}%`}}/></div>
      <span role="status" className="sr-only">{busy?stages(t)[step]:step===5?t('分析完成','Analysis complete'):t('待运行','Ready')}</span>
      <ol>{stages(t).map((s,i)=><li key={i} className={step>i?'done':step===i?'running':''}>
        {step>i?<Check/>:step===i?<LoaderCircle className="animate-spin"/>:<Circle/>}{s}<small>{step>i?['0.4s','0.6s','0.5s','0.8s','0.7s'][i]:step===i?'…':'—'}</small>
      </li>)}</ol>
    </section>
    <Tracker t={t} role={role} key={role}/>
    <button className="secondary export" onClick={exportReport} disabled={busy||dirty}><ArrowDownToLine/>{t('导出报告','Export report')}<ChevronDown/></button>
  </aside>
}
