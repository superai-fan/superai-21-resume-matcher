import { useEffect, useState } from 'react'
import { AudioLines, CircleDot, Download, FilePenLine, FileSearch, Plug, Settings as Gear, ShieldCheck } from 'lucide-react'
import { diagnose, sample, saveFile, type ResumeAuditJobRequest, type Role, type TailorIntensity, type Translate } from './domain'
import { defaults, Dialog, Editor, Settings, type DocumentFile } from './Dialogs'
import { Queue, Workspace } from './Rails'
import { Report, Diff } from './Report'
import { Interview } from './Interview'

function Mark(){return <svg viewBox="0 0 38 38" className="mark" aria-hidden="true"><path d="M36 3H13L3 16h23l-4 5H9L0 34h24l11-14H12l4-5h12Z" fill="currentColor"/><path d="M9 18h20" stroke="#0A0B0E" strokeWidth="3"/></svg>}

type Modal = 'resume' | 'jd' | 'settings' | 'export' | null
export default function App(){
  const [en,english]=useState(false)
  const t:Translate=(zh,eng)=>en?eng:zh
  const [live,setLive]=useState(false)
  const [bridge,status]=useState<'idle'|'checking'|'online'|'offline'>('idle')
  const [view,go]=useState(0)
  const [role,setRole]=useState<Role>('engineer')
  const [modal,show]=useState<Modal>(null)
  const [config,saveConfig]=useState(defaults)
  const [resume,setResume]=useState<DocumentFile>()
  const [jd,setJD]=useState<DocumentFile>()
  const [library,store]=useState<DocumentFile[]>([])
  const [intensity,setIntensity]=useState<TailorIntensity>('balanced')
  const [step,stage]=useState(5)
  const [revision,refresh]=useState(0)
  const [applied,apply]=useState(false)
  const [confirmed,confirm]=useState(false)
  const [draft,edit]=useState<string>()
  const [dirty,markDirty]=useState(false)
  const data=sample(role,t)
  const req:ResumeAuditJobRequest={resumeTitle:resume?.name??data.name,resumeMarkdown:resume?.text??data.resume,jobTitle:data.title,jobDescription:jd?.text??data.jd,intensity,generateMockQuestions:true,language:en?'en-US':'zh-CN'}
  const busy=step>=0&&step<5
  const title=t('SuperAI 职涯面试官','SuperAI CareerCoach Studio')
  useEffect(()=>{document.documentElement.lang=en?'en':'zh-CN';document.title=title},[en,title])
  useEffect(()=>{
    if(!busy)return
    const timers=[400,1000,1500,2300,3000].map((ms,i)=>window.setTimeout(()=>stage(i+1),ms))
    return ()=>timers.forEach(id=>window.clearTimeout(id))
  },[busy])
  const clearResult=()=>{apply(false);confirm(false);edit(undefined);refresh(n=>n+1)}
  function pick(r:Role){setRole(r);setResume(undefined);setJD(undefined);clearResult();stage(5);markDirty(false);show(null)}
  function change(){clearResult();markDirty(true);stage(-1)}
  function run(){
    if(live){
      status('checking')
      fetch('http://127.0.0.1:8787/api/health',{signal:AbortSignal.timeout(3000)})
        .then(r=>status(r.ok?'online':'offline')).catch(()=>status('offline'))
      return
    }
    clearResult();stage(0);markDirty(false);go(0)
  }
  const audit=diagnose(req,role,t)
  if(draft!==undefined)audit.revised=draft
  const gain=audit.missing.length?Math.round((100-audit.metrics[0])/4):0
  const target=Math.min(100,audit.score+gain+16)
  const score=Math.min(100,audit.score+(applied?gain:0)+(confirmed?16:0))
  const tailored=(confirmed?req.resumeMarkdown.replace(audit.original,()=>audit.revised):req.resumeMarkdown)+(applied?`\n\n${t('待核实关键词','Keywords to verify')}: ${audit.missing.join(', ')}`:'')
  const result={t,audit,score,target,applied,confirmed,busy,apply:()=>apply(!applied),confirm:()=>confirm(!confirmed),edit,openRewrite:()=>go(1)}
  const close=()=>show(null)
  const views=[t('简历诊断','ATS diagnosis'),t('岗位精准改写','Tailor resume'),t('AI 模拟面试','Mock interview')]
  const summary=`# ${req.jobTitle} · ATS ${score}/100\n\n${tailored}\n\n## ${t('改写建议','Suggested rewrite')}\n${audit.revised}\n\n## ${t('待补充关键词','Missing keywords')}\n${applied?'—':audit.missing.join(' · ')}`
  function exportAs(format:'md'|'json'|'pdf'){
    close()
    if(format==='pdf'){window.setTimeout(()=>window.print(),0);return}
    saveFile(format==='md'?summary:JSON.stringify({request:req,score,applied,confirmed,tailored,audit},null,2),format)
  }
  return <>
    <header><div className="bar">
      <div className="brand"><Mark/><span><b>SuperAI</b> {t('职涯面试官','CareerCoach Studio')}</span></div>
      <nav aria-label={t('工作台视图','Workbench views')}>{views.map((label,i)=>{const Icon=[FileSearch,FilePenLine,AudioLines][i];return <button key={i} disabled={live} aria-pressed={view===i} onClick={()=>go(i)}><Icon/>{label}</button>})}</nav>
      <div className="tools"><div className="segments mode" role="group" aria-label={t('运行模式','Run mode')}>{['DEMO','LIVE'].map((label,i)=><button key={i} disabled={busy} aria-pressed={live===!!i} onClick={()=>setLive(!!i)}>{live===!!i&&<i/>}{label}</button>)}</div>
        <button className="language" aria-label="中文 / EN" aria-pressed={en} onClick={()=>english(!en)}><b className={!en?'active':''}>中文</b> / <b className={en?'active':''}>EN</b></button>
        <button className="icon gear" aria-label={t('设置','Settings')} title={t('设置','Settings')} onClick={()=>show('settings')}><Gear/></button>
      </div>
    </div></header>
    <main>
      <Workspace t={t} role={role} pick={pick} req={req} busy={busy} editor={show} updateJD={text=>{setJD({name:req.jobTitle,text});change()}} intensity={i=>{setIntensity(i);confirm(false);edit(undefined)}} run={run} live={live}/>
      {live?<section className="card live"><h2><Plug/>{t('本地桥接服务','Local bridge')}</h2><p className="muted">{t('当前版本仅检查连接，不会上传简历。实时分析将在桥接模块接入后开放。','Connection check only. Resume data stays local until the live adapter is enabled.')}</p><p role="status">{({idle:t('等待检查','Ready to check'),checking:t('正在检查…','Checking…'),online:t('桥接服务在线','Bridge reachable'),offline:t('无法连接本地桥接服务','Local bridge unavailable')})[bridge]}</p><button className="secondary" onClick={()=>setLive(false)}>{t('返回演示','Back to demo')}</button></section>:<>
        <article>
          {dirty && <div className="note"><CircleDot/>{t('输入已更改，运行分析以生成新报告。','Inputs changed. Run analysis to refresh the report.')}</div>}
          {!dirty && view===0 && <Report {...result}/>}
          {!dirty && view===1 && <><Diff {...result} full/><section className="card"><h2><FileSearch/>{t('简历草稿','Resume draft')}</h2><pre className="mt-4">{tailored}</pre></section></>}
          <div hidden={view!==2}><InterviewMount active={view===2} t={t} role={role} key={revision}/></div>
        </article>
        <Queue t={t} role={role} step={step} dirty={dirty} cancel={()=>{stage(-1);markDirty(true)}} exportReport={()=>show('export')}/>
      </>}
    </main>
    <footer><span><ShieldCheck/>{t('本地优先 · 数据仅保存在当前会话','Local first · Session-only data')}</span><a href="https://github.com/srbhr/Resume-Matcher" target="_blank" rel="noreferrer" title={t('由 Resume-Matcher 提供支持 (https://github.com/srbhr/Resume-Matcher)\n依照 Apache 许可证 2.0 版授权。\n桌面工作台界面及桥接层 © SuperAI Studio。','Powered by Resume-Matcher (https://github.com/srbhr/Resume-Matcher)\nLicensed under the Apache License, Version 2.0.\nDesktop Studio UI & Bridge Layer © SuperAI Studio.')}>{t('开源支持','Powered by')} srbhr/Resume-Matcher (Apache-2.0)</a><span>© SuperAI Studio</span></footer>
    {modal==='settings'&&<Settings config={config} save={saveConfig} t={t} close={close}/>}
    {(modal==='resume'||modal==='jd')&&<Editor t={t} close={close} resume={modal==='resume'} pick={pick} library={library} file={modal==='resume'?{name:req.resumeTitle,text:req.resumeMarkdown}:{name:jd?.name??req.jobTitle,text:req.jobDescription}} save={file=>{if(modal==='resume'){setResume(file);store([file,...library.filter(f=>f.name!==file.name)])}else setJD(file);change()}}/>}
    {modal==='export'&&<Dialog title={t('导出报告','Export report')} t={t} close={close}><pre className="preview">{summary}</pre><div className="actions">{(['md','json','pdf'] as const).map((format,i)=><button key={format} className="secondary" onClick={()=>exportAs(format)}><Download/>{['Markdown','JSON',t('打印 / PDF','Print / PDF')][i]}</button>)}</div></Dialog>}
    <pre className="printout">{summary}</pre>
  </>
}

function InterviewMount({active,t,role}:{active:boolean;t:Translate;role:Role}){
  const [started,setStarted]=useState(active)
  useEffect(()=>{if(active)setStarted(true)},[active])
  return started?<Interview t={t} role={role}/>:null
}
