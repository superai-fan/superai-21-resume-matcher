import { useEffect, useState } from 'react'
import { ArrowRight, AudioLines, Clock3, CornerDownRight, RotateCcw, Send } from 'lucide-react'
import type {Role,Translate} from './domain'

export function Interview({t,role}:{t:Translate;role:Role}) {
  const tech = role==='engineer'
  const questions = tech ? [
    t('讲一次你解决服务性能瓶颈的经历。如何定位问题并验证优化效果？','How did you identify a service bottleneck and verify the improvement?'),
    t('你如何为订单系统设计可靠的重试机制？','How would you design reliable retries for an order system?'),
    t('分享一次复杂的线上故障。你在团队中承担了什么职责？','Tell me about a production incident. What did you own?'),
    t('面对交付压力，你如何处理技术债务？','How did you manage technical debt under delivery pressure?'),
    t('举例说明你如何推动跨团队接口改造。','Describe an API migration you led across teams.')
  ] : [
    t('讲一次你改善新用户留存的经历。你如何衡量成效？','How did you improve retention for new users and measure the impact?'),
    t('如何验证一个新产品假设？','How would you validate a product hypothesis?'),
    t('分享一次你通过研究改变产品方向的经历。','When did research change your product direction?'),
    t('如何协调利益相关方的优先级冲突？','How did you resolve competing stakeholder priorities?'),
    t('如果增长实验失败，你会怎么处理？','How would you handle a failed growth experiment?')]
  const [index,setIndex] = useState(0)
  const [answer,write] = useState('')
  const [submitted,submit] = useState(false)
  const [seconds,tick] = useState(0)
  const [follow,probe] = useState(false)
  const [scores,setScores] = useState<number[]>([])
  useEffect(()=>{
    if(submitted||index===5)return
    const timer = setInterval(()=>tick(s=>s+1),1000)
    return ()=>clearInterval(timer)
  },[submitted,index])
  const labels = [t('情境','Situation'),t('任务','Task'),t('行动','Action'),t('结果','Result')]
  const checks = [/当|背景|项目|之前|在|when|project|during|context/i,/目标|负责|任务|需要|goal|task|responsible|needed/i,/我|通过|实施|设计|分析|\bi\b|built|led|tested/i,/\d|结果|提升|降低|result|increased|reduced/i]
  const values = checks.map(re=>re.test(answer)?25:0)
  const score = values.reduce<number>((a,b)=>a+b,0)
  function next(n:number){setIndex(n);submit(false);write('');probe(false);tick(0)}
  if(index===5) return <section className="card space-y-6"><h2><AudioLines/>{t('练习完成','Practice complete')}</h2><h1>STAR · {scores.reduce((a,b)=>a+b,0)/5} / 100</h1><p>{scores.map((s,i)=>`Q${i+1}: ${s}`).join('  ·  ')}</p><button className="primary" onClick={()=>{next(0);setScores([])}}><RotateCcw/>{t('再次练习','Practice again')}</button></section>
  return <section className="card interview space-y-5">
    <div className="line"><h2><AudioLines/>{t('AI 模拟面试','Mock interview')}</h2><span className="text-telemetry font-mono">0{index+1} / 05</span></div>
    <div className="question"><h3><AudioLines/>{t('面试官','Interviewer')}</h3>{questions[index]}</div>
    {follow&&<p className="note"><CornerDownRight/>{tech?t('追问：你权衡过哪些替代方案？如果流量翻倍呢？','Follow-up: What alternatives did you consider? What if traffic doubled?'):t('追问：你如何排除外部因素的影响？','Follow-up: How would you rule out external factors?')}</p>}
    <div className="line"><h3>{t('你的回答','Your answer')}</h3><span className="flex gap-2 items-center font-mono"><Clock3/>{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</span></div>
    <textarea className="field" aria-label={t('你的回答','Your answer')} rows={6} placeholder={t('使用 STAR 结构回答…','Use the STAR structure…')} value={answer} disabled={submitted} onChange={e=>write(e.target.value)}/>
    {submitted?<><h2>STAR · {score} / 100</h2><div className="grid grid-cols-2 gap-3">{labels.map((label,i)=><p className="line" key={i}>{label}<span className={values[i]?'text-limebrand':'text-amber-400'}>{values[i]?t('已覆盖','Covered'):t('需补充','Add detail')} · {values[i]}</span></p>)}</div>
      <div className="line"><button className="secondary" onClick={()=>{probe(true);submit(false)}}><CornerDownRight/>{t('模拟追问','Follow-up')}</button><button className="primary" onClick={()=>{setScores([...scores,score]);next(index+1)}}>{index===4?t('查看总结','Summary'):t('下一题','Next question')}<ArrowRight/></button></div></>:<button className="primary" disabled={!answer.trim()} onClick={()=>submit(true)}><Send/>{t('提交回答','Submit answer')}</button>}
  </section>
}
