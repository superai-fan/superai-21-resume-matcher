export type TailorIntensity = 'conservative' | 'balanced' | 'aggressive'
export interface ResumeAuditJobRequest {
  resumeTitle: string
  resumeMarkdown: string
  jobTitle: string
  jobDescription: string
  intensity: TailorIntensity
  generateMockQuestions: boolean
  language: 'zh-CN' | 'en-US'
}
export type Translate = (zh: string, en: string) => string
export type Role = 'engineer' | 'product'
export const intensities = ['conservative', 'balanced', 'aggressive'] as const
export const roleNames = (t: Translate) => ({engineer: t('软件工程师', 'Software Engineer'), product: t('产品经理', 'Product Manager')})
export const stages = (t: Translate) => [t('解析简历结构','Parse resume'),t('提取岗位关键词','Extract JD keywords'),t('计算 ATS 匹配度','Score ATS match'),t('优化经历描述','Rewrite experience'),t('生成面试题库','Prepare interview')]

export function sample(role: Role, t: Translate) {
  const tech = role === 'engineer'
  const terms = tech ? ['Python','SQL','React','TypeScript','REST API','Git',t('微服务','Microservices'),t('敏捷开发','Agile'),'CI/CD',t('分布式系统','Distributed systems'),t('性能优化','Performance tuning'),t('容器化','Containers')]
    : ['SQL',t('产品规划','Planning'),t('用户研究','User research'),'A/B',t('数据分析','Analytics'),'PRD',t('敏捷开发','Agile'),t('原型设计','Prototyping'),t('增长策略','Growth strategy'),t('用户留存','Retention'),t('商业化','Monetization'),t('渠道运营','Acquisition')]
  const title = roleNames(t)[role]
  const bullet = tech ? t('负责后端接口开发与维护，优化数据库查询，提升系统响应速度。','Built and maintained backend APIs and optimized database queries to improve response times.') : t('负责新用户引导流程，分析用户反馈，提升注册转化率。','Managed onboarding and analyzed user feedback to improve signup conversion.')
  const skills = terms.slice(0,8).join(' · ')
  const resume = `${t('林晨','Chen Lin')} | ${title}\n\n${t('工作经历','Experience')} · ${t('星云科技','Nebula Labs')}  2022 – 2025\n${bullet}\n${tech ? t('项目记录：订单服务高峰期延迟，重构索引并引入缓存，响应时间降低 40%。','Project: Reduced peak order service latency by 40% with caching and new indexes.') : t('项目记录：注册流失，简化表单并测试引导页，转化率提升 26%。','Project: Reduced signup friction with shorter forms and tested onboarding, lifting conversion by 26%.')}\n\n${t('技能','Skills')}\n${skills}\n\n${t('教育背景','Education')} · ${t('计算机科学 学士','BSc Computer Science')}`
  const jd = tech ? t('我们正在寻找一名软件工程师，负责高并发分布式系统的设计与开发。要求熟悉 Python、SQL、React、TypeScript、REST API 和 Git，具备微服务、敏捷开发、CI/CD、容器化及性能优化经验。','Seeking a Software Engineer to design and build distributed systems. Experience in Python, SQL, React, TypeScript, REST API, Git, microservices, Agile, CI/CD, containers and performance tuning required.') : t('招聘产品经理，负责增长策略、用户留存、商业化和渠道运营。熟悉 SQL、产品规划、用户研究、A/B 测试、数据分析、PRD、敏捷开发及原型设计。','Seeking a Product Manager for growth strategy, retention, monetization and acquisition. Requires SQL, planning, user research, A/B testing, analytics, PRD, Agile and prototyping.')
  const rewrites = tech ? [t('优化订单服务的数据库索引和缓存，将高峰期响应时间缩短 40%。','Optimized indexes and caching to cut peak order latency by 40%.'),t('针对订单服务高峰期延迟，重构 SQL 索引并引入缓存策略，将接口响应时间缩短 40%。','To resolve peak order delays, redesigned SQL indexes and introduced caching, cutting API response time by 40%.'),t('将订单接口响应时间缩短 40%：定位高峰期查询瓶颈，重构 SQL 索引并引入缓存。','Cut order API latency by 40% by isolating peak query bottlenecks, rebuilding SQL indexes and adding caching.')]
    : [t('精简注册表单，转化率提升 26%。','Simplified signup forms to increase conversion by 26%.'),t('针对注册环节流失，分析反馈并开展引导页 A/B 测试，精简表单后转化率提升 26%。','To reduce signup drop-off, analyzed feedback, ran onboarding A/B tests and simplified forms, lifting conversion by 26%.'),t('注册转化率提升 26%：定位表单流失节点，通过 A/B 测试验证更短的注册流程。','Lifted conversion by 26% by locating signup friction and validating a shorter form in an A/B test.')]
  return {title, terms, bullet, resume, jd, rewrites, name: t(`林晨_${title}.md`,`Chen_${tech?'Engineer':'Product'}.md`)}
}

const has = (text: string, term: string) => text.toLowerCase().includes(term.toLowerCase())
export function diagnose(req: ResumeAuditJobRequest, role: Role, t: Translate) {
  const data = sample(role, t)
  const {resumeMarkdown: resume, jobDescription: jd} = req
  const builtIn = resume === data.resume && jd === data.jd
  const known = [...new Set([...data.terms,...sample(role === 'product'?'engineer':'product',t).terms])].filter(term => has(jd,term))
  const words = jd.match(/[a-z][a-z0-9+#./-]+|[\u4e00-\u9fff]{2,8}/gi) ?? []
  const terms = builtIn ? data.terms : known.length >= 4 ? known : [...new Set([...known, ...words.filter(s => !/^(and|for|the|to|in|of|with|or|an|as)$/i.test(s))])].slice(0,12)
  const matched = terms.filter(term => has(resume,term))
  const missing = terms.filter(term => !has(resume,term))
  const coverage = Math.round(100 * matched.length / Math.max(terms.length,1))
  const format = 30 + (/\n/.test(resume)?20:0) + (/教育|education/i.test(resume)?20:0) + (/技能|skills/i.test(resume)?20:0)
  const experience = (/工作|项目|experience|project/i.test(resume)?52:20) + (/\d+%/.test(resume)?20:0)
  const impact = /\d+%/.test(resume)? 44 : 20
  const metrics = [coverage,experience,format,impact]
  const score = Math.round(metrics.reduce((sum,n)=>sum+n,0)/4)
  const original = resume === data.resume ? data.bullet : resume.split('\n').map(x=>x.trim()).sort((a,b)=>b.length-a.length)[0]
  const level = intensities.indexOf(req.intensity)
  const suggestions = [t('补充可验证的结果','Add a verifiable outcome'),t('说明项目背景、个人行动与可量化结果','Describe the context, your actions and a measurable result'),t('先写量化成果，再说明目标、挑战与关键行动','Lead with impact, then specify the goal, challenge and key actions')]
  const revised = resume === data.resume ? data.rewrites[level] : `${original} [${suggestions[level]}]`
  return {score, metrics, matched, missing, original, revised}
}
export type Audit = ReturnType<typeof diagnose>
export function saveFile(text: string, format: 'md'|'json') {
  const url = URL.createObjectURL(new Blob([text],{type: format === 'json' ? 'application/json' : 'text/markdown;charset=utf-8'}))
  const link = document.createElement('a')
  link.href = url
  link.download = `careercoach.${format}`
  link.click()
  setTimeout(()=>URL.revokeObjectURL(url),1000)
}
