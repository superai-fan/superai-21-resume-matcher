import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Check, FileText, ShieldCheck, Upload, X } from 'lucide-react'
import { roleNames, type Role, type Translate } from './domain'

export function Dialog({title,close,children,t}:{title:string;close:()=>void;children:ReactNode;t:Translate}) {
  const ref = useRef<HTMLDialogElement>(null)
  useLayoutEffect(()=>{
    const el = ref.current!
    if (el.showModal) el.showModal(); else el.setAttribute('open','')
    return ()=>el.close?.()
  },[])
  return <dialog ref={ref} aria-modal="true" aria-label={title} onKeyDown={e=>{if(e.key==='Escape'){e.preventDefault();close()}}} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
    <section><div className="line mb-5"><h2>{title}</h2><button className="icon" aria-label={t('关闭','Close')} onClick={close}><X/></button></div>{children}</section>
  </dialog>
}

export const defaults = {upstreamBaseUrl:'',llmBaseUrl:'',llmApiKey:'',llmModel:'',baiduTtsApiKey:'',baiduTtsSecretKey:'',bytedanceVideoApiKey:'',ocrApiKey:''}
type Config = typeof defaults
export function Settings({config,save,close,t}:{config:Config;save:(c:Config)=>void;close:()=>void;t:Translate}) {
  const [draft,setDraft] = useState(config)
  const labels: Record<keyof Config,string> = {
    upstreamBaseUrl:t('本地上游 URL','Local upstream URL'), llmBaseUrl:t('兼容接口基础 URL','Compatible API base URL'),
    llmApiKey:t('接口密钥','API key'),llmModel:t('模型名称','Model name'),baiduTtsApiKey:t('语音接口密钥','Speech API key'),
    baiduTtsSecretKey:t('语音安全密钥','Speech secret key'),bytedanceVideoApiKey:t('视频接口密钥','Video API key'),ocrApiKey:t('文字识别密钥','OCR API key')
  }
  return <Dialog title={t('设置','Settings')} close={close} t={t}>
    <form autoComplete="off" onSubmit={e=>{e.preventDefault();save(draft);close()}}>
      <p className="note mb-5"><ShieldCheck/>{t('配置仅保存在当前会话，演示模式不发送数据。','Session only. Demo mode never sends data.')}</p>
      <div className="grid grid-cols-2 gap-4">{(Object.keys(draft) as (keyof Config)[]).map(key=><label key={key} className={key.endsWith('Url')?'col-span-2':''}>{labels[key]}
        <input className="field mt-2" name={key} type={key.endsWith('Key')?'password':key.endsWith('Url')?'url':'text'} value={draft[key]} autoComplete="off" placeholder={key==='upstreamBaseUrl'?'http://127.0.0.1:8000':key==='llmBaseUrl'?'https://…/v1':t('选填','Optional')} onChange={e=>setDraft({...draft,[key]:e.target.value})}/>
      </label>)}</div>
      <div className="actions"><button type="button" className="secondary" onClick={close}>{t('取消','Cancel')}</button><button className="primary"><Check/>{t('保存设置','Save settings')}</button></div>
    </form>
  </Dialog>
}
export type DocumentFile = {name:string; text:string}
export function Editor({resume,file,save,close,t,library,pick}:{resume:boolean;file:DocumentFile;save:(f:DocumentFile)=>void;close:()=>void;t:Translate;library:DocumentFile[];pick:(r:Role)=>void}) {
  const [draft,setDraft] = useState(file)
  const [error,setError] = useState(false)
  async function load(f?:File) {
    if (!f) return
    try {
      if (!/\.(txt|md|markdown)$/i.test(f.name) || f.size>2_000_000) throw Error()
      setDraft({name:f.name,text:await f.text()});setError(false)
    } catch {setError(true)}
  }
  return <Dialog title={resume?t('编辑简历','Edit resume'):t('编辑岗位描述','Edit job description')} close={close} t={t}>
    {resume && <div className="mb-4"><p className="muted mb-2">{t('简历库','Resume library')}</p><div className="flex flex-wrap gap-2">
      {(['engineer','product'] as const).map(r=><button className="secondary" key={r} onClick={()=>pick(r)}><FileText/>{roleNames(t)[r]}</button>)}
      {library.map((f,i)=><button key={i} className="secondary truncate max-w-full" onClick={()=>setDraft(f)}>{f.name}</button>)}
    </div></div>}
    <input className="field" aria-label={t('文件名','File name')} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/>
    <textarea className="field mt-3" rows={10} aria-label={t('文档内容','Document text')} value={draft.text} placeholder={t('在此粘贴文本…','Paste text here…')} onChange={e=>setDraft({...draft,text:e.target.value})}/>
    {error && <p role="alert">{t('请选择小于 2 MB 的 TXT 或 MD 文件。','Select a TXT or MD file under 2 MB.')}</p>}
    <div className="actions"><label className="secondary mr-auto cursor-pointer focus-within:ring-1"><Upload/>{t('上传','Upload')} TXT / MD<input type="file" className="sr-only" accept=".txt,.md,.markdown" onChange={e=>void load(e.target.files?.[0])}/></label>
      <button className="primary" disabled={!draft.text.trim()||!draft.name.trim()} onClick={()=>{save(draft);close()}}>{t('保存','Save')}</button></div>
  </Dialog>
}
