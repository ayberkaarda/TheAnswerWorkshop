import { lazy, Suspense, useEffect, useMemo, useRef, useState, createContext, useContext } from 'react'
import { Sun, Moon, Sparkles } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, BookOpen, Bot, Boxes, Braces, Cable, Check, ChevronDown, ChevronRight, CircuitBoard, Cpu, Database, FileInput, FileOutput, Fingerprint, FlaskConical, FolderSearch, GitBranch, Layers3, LibraryBig, ListTree, Network, Pause, Play, RotateCcw, Search, SlidersHorizontal, SquareTerminal, StepForward, X } from 'lucide-react'
import { categories, terms, type Lang, type Term } from './content'
import { initialInputs, simulate, type Inputs, type Mode } from './simulation'
import { deepDives } from './deepDives'
const WorkshopScene = lazy(()=>import('./WorkshopScene'))
const AnimationContext = createContext(true)

const experiments = [
  {id:'model',icon:Cpu,tr:'Model',en:'Model',titleTr:'Modele bağlam ver',titleEn:'Give the model context',descTr:'Bir kapanış saatini sor. Modelin elindeki bilgi yanıtını nasıl değiştiriyor?',descEn:'Ask about closing time. How does the information supplied to the model change its answer?',term:'model'},
  {id:'rag',icon:FolderSearch,tr:'RAG',en:'RAG',titleTr:'Yanıta bir kaynak ekle',titleEn:'Retrieve a source for the answer',descTr:'Ziyaretçi rehberinden ilgili parçanın bulunup soruya nasıl eklendiğini izle.',descEn:'Watch a relevant passage from the visitor guide get retrieved and added to the question.',term:'rag'},
  {id:'agent',icon:Bot,tr:'Ajan',en:'Agent',titleTr:'Ajana bir araç ver',titleEn:'Give the agent a tool',descTr:'Ajanın güncel bilgi için bir araç seçmesini ve sonucu kullanmasını izle.',descEn:'Watch an agent choose a tool for current information and use its result.',term:'agent'},
  {id:'mcp',icon:Cable,tr:'MCP',en:'MCP',titleTr:'Bir MCP sunucusuna bağlan',titleEn:'Connect to an MCP server',descTr:'Bir araç çağrısının uygulamadan müze sunucusuna gidişini incele.',descEn:'Follow a tool call from the application to the museum server.',term:'mcp'},
  {id:'workflow',icon:GitBranch,tr:'İş akışı',en:'Workflow',titleTr:'Bir iş akışı kur',titleEn:'Build a workflow',descTr:'Talimatları, olayları ve görev sırasını değiştirerek iş akışını karşılaştır.',descEn:'Compare workflows by changing instructions, events and task order.',term:'workflow'}
] as const
const nodeIcons={input:FileInput,source:Database,model:Cpu,tool:SquareTerminal,output:FileOutput}
const getText=(lang:Lang)=>(tr:string,en:string)=>lang==='tr'?tr:en
function BrandMark({small=false}:{small?:boolean}){
  return <span aria-hidden="true" className={'brand-mark'+(small?' small':'')}><i/><i/><i/><b/></span>
}
function readLang():Lang{try{return localStorage.getItem('answer-workshop-language')==='en'?'en':'tr'}catch{return 'tr'}}
function readRoute(){return window.location.hash.replace(/^#\/?/,'').replace(/\/$/,'')}
function goHome(){if(window.location.hash&&window.location.hash!=='#workshop')window.location.hash='workshop';else window.scrollTo({top:0})}
function Header({lang,setLang,library,animations,setAnimations,dark,setDark}:{lang:Lang;setLang:(l:Lang)=>void;library:boolean;animations:boolean;setAnimations:(v:boolean)=>void;dark:boolean;setDark:(v:boolean)=>void}){
  const t=getText(lang)
  return <header className="masthead"><div className="wrap masthead-inner">
    <a className="brand" href="#workshop" onClick={()=>{if(!library)window.scrollTo({top:0})}}><BrandMark/><span>{t('Yanıt Atölyesi','The Answer Workshop')}</span></a>
    <div className="masthead-tools"><nav className="top-nav" aria-label={t('Ana gezinme','Main navigation')}>
      <a className={!library?'selected':''} href="#workshop" aria-current={!library?'page':undefined}>{t('Atölye','Workshop')}</a>
      <a className={library?'selected':''} href="#glossary" aria-current={library?'page':undefined}><BookOpen className="nav-book" size={18} aria-hidden="true"/><span>{t('Kavram dizini','Concept index')}</span></a>
    </nav><div className="display-preferences"><button className="animation-switch" type="button" role="switch" aria-checked={animations} aria-label={t('Animasyonlar','Animations')} title={t('Animasyonları aç / kapat','Toggle animations')} onClick={()=>setAnimations(!animations)}><Sparkles size={17} aria-hidden="true"/><span className="motion-label">{t('Animasyon','Motion')}</span><span className="preference-track" aria-hidden="true"><i/></span></button><button className="theme-button" type="button" aria-label={dark?t('Açık temaya geç','Switch to light theme'):t('Koyu temaya geç','Switch to dark theme')} title={dark?t('Açık tema','Light theme'):t('Koyu tema','Dark theme')} onClick={()=>setDark(!dark)}>{dark?<Sun size={19}/>:<Moon size={19}/>}</button></div><div className="lang-switch" role="group" aria-label={t('Dil seçimi','Select language')}>{(['tr','en'] as const).map(l=><button type="button" lang={l} aria-label={l==='tr'?'Türkçe':'English'} aria-pressed={l===lang} className={l===lang?'active':''} key={l} onClick={()=>setLang(l)}>{l.toUpperCase()}</button>)}</div></div>
  </div></header>
}
function Hero({lang,node,running}:{lang:Lang;node:string;running:boolean}){
  const animations=useContext(AnimationContext)
  const t=getText(lang),[inspection,setInspection]=useState('')
  const notes:Record<string,string>={input:t('Girdi, soruyu makineye taşır.','The input carries the question into the machine.'),source:t('Kaynak, soruyla ilgili bilgiyi sağlar.','The source supplies information relevant to the question.'),model:t('Model, verilen bağlamla yanıtı üretir.','The model generates an answer using the supplied context.'),tool:t('Araç bağlantısı dışarıdan sonuç getirir.','The tool connection brings in an external result.'),output:t('Çıktı, üretilen yanıtı gösterir.','The output presents the generated answer.')}
  return <section className="hero wrap" aria-labelledby="hero-title">
    <div className="hero-copy"><div className="hero-kicker"><span className="kicker-line"/>{t('Etkileşimli yapay zekâ rehberi','An interactive guide to AI')}</div>
      <h1 id="hero-title">{t('Bir yanıt','How is an')}<br/>{t('nasıl oluşur?','answer made?')}</h1>
      <p>{t('Bir sorunun yapay zekâ yanıtına dönüşmesini adım adım izle. Modeli, araçları ve bilgi kaynaklarını kendi tezgâhında dene.','Follow a question as it becomes an AI answer. Experiment with models, tools and information sources at your own workbench.')}</p>
      <div className="hero-actions"><a className="btn btn-blue" href="#lab"><FlaskConical size={17}/>{t('Deneye başla','Start experimenting')}<ArrowDown size={16}/></a><a className="text-link" href="#glossary"><BookOpen size={17}/>{t('Kavram dizini','Concept index')}<ArrowUpRight size={15}/></a></div>
    </div>
    <figure className="figure-machine"><div className="figure-grid"/><div className="crop crop-tl"/><div className="crop crop-tr"/><div className="crop crop-bl"/><div className="crop crop-br"/>
      <div className="figure-meta"><span className="status-led"/>{t('Sistem kesiti','System cutaway')}</div>
      <Suspense fallback={<div className="scene-stage loading-stage" aria-hidden="true"><CircuitBoard size={44}/></div>}><WorkshopScene animations={animations} lang={lang} activeNode={running?node:(inspection||node)} running={running} onInspect={id=>setInspection(v=>v===id?'':id)}/></Suspense>
      <figcaption><span className="figure-no">{t('Şek. 01','Fig. 01')}</span><span aria-live="polite">{running?notes[node]:inspection?notes[inspection]:t('Yanıt makinesi','The answer machine')}</span></figcaption>
    </figure>
  </section>
}
function Toggle({label,checked,onChange}:{label:string;checked:boolean;onChange:()=>void}){
  return <label className="switch-line"><span>{label}</span><input type="checkbox" checked={checked} onChange={onChange}/><span className="toggle-track" aria-hidden="true"><i/></span></label>
}
function Experiment({lang,mode,setMode,inputs,setInputs,step,setStep,running,setRunning}:{lang:Lang;mode:Mode;setMode:(m:Mode)=>void;inputs:Inputs;setInputs:(p:Inputs)=>void;step:number;setStep:(n:number)=>void;running:boolean;setRunning:(b:boolean)=>void}){
  const t=getText(lang),selected=experiments.find(e=>e.id===mode)!,idx=experiments.indexOf(selected)
  const steps=useMemo(()=>simulate(mode,inputs,lang),[mode,inputs,lang])
  const complete=step===steps.length-1, idle=step<0, systemReduced=useReducedMotion(), animations=useContext(AnimationContext), reduced=systemReduced||!animations
  const pointers=useRef<Array<HTMLButtonElement|null>>([])
  function reset(){setRunning(false);setStep(-1)}
  function select(m:Mode){if(mode!==m){reset();setMode(m)}}
  function change(key:keyof Inputs,value:string|boolean){reset();setInputs({...inputs,[key]:value})}
  function play(){if(running){setRunning(false);return}if(idle||complete)setStep(0);setRunning(true)}
  function advance(){setRunning(false);setStep(Math.min(step+1,steps.length-1))}
  useEffect(()=>{if(!running)return;if(step>=steps.length-1){setRunning(false);return}const timer=window.setTimeout(()=>setStep(step+1),1900);return()=>window.clearTimeout(timer)},[running,step,steps.length,setRunning,setStep])
  return <section className="lab-section" id="lab" aria-labelledby="lab-title"><div className="wrap">
    <div className="section-heading"><div><div className="heading-row"><span className="section-icon"><SlidersHorizontal size={23}/></span><h2 id="lab-title">{t('Deney tezgâhı','Experiment workbench')}</h2></div><p>{t('Bir düzenek seç, ayarları değiştir ve yanıtın izini sür.','Choose a setup, change its settings and trace the answer.')}</p></div>
      <div className="experiment-index" aria-label={t('Seçili deney','Selected experiment')}><span>{t('Düzenek','Setup')}</span><strong>{String(idx+1).padStart(2,'0')}</strong><i>/</i>05</div>
    </div>
    <div className="mode-tabs" role="tablist" aria-label={t('Deney düzenekleri','Experiment setups')}>{experiments.map((e,i)=>{
      const Icon=e.icon
      return <button key={e.id} id={'tab-'+e.id} role="tab" aria-controls="experiment-panel" aria-selected={mode===e.id} tabIndex={mode===e.id?0:-1} ref={el=>{pointers.current[i]=el}} className={mode===e.id?'active':''} onClick={()=>select(e.id)} onKeyDown={ev=>{const j=ev.key==='ArrowRight'?(i+1)%5:ev.key==='ArrowLeft'?(i+4)%5:ev.key==='Home'?0:ev.key==='End'?4:-1;if(j>=0){ev.preventDefault();select(experiments[j].id);pointers.current[j]?.focus()}}}><Icon size={19}/><span>{e[lang]}</span><small>{String(i+1).padStart(2,'0')}</small></button>
    })}</div>
    <div className="console" id="experiment-panel" role="tabpanel" aria-labelledby={'tab-'+mode}>
      <div className="controls-panel">
        <div className="panel-tag"><span className="panel-tag-line"/>{t('Deney ayarları','Experiment settings')}</div>
        <h3>{lang==='tr'?selected.titleTr:selected.titleEn}</h3><p className="control-description">{lang==='tr'?selected.descTr:selected.descEn}</p>
        <div className="input-settings"><label className="time-line"><span>{t('Kaynakta kapanış saati','Closing time in source')}</span><input aria-label={t('Kaynakta kapanış saati','Closing time in source')} type="time" value={inputs.hour} onChange={e=>change('hour',e.target.value)} onBlur={()=>{if(!inputs.hour)change('hour',initialInputs.hour)}}/></label>
          {mode==='model'&&<Toggle label={t('Bağlamı ekle','Include context')} checked={inputs.context} onChange={()=>change('context',!inputs.context)}/>}
          {mode==='agent'&&<Toggle label={t('Araç hatası oluştur','Simulate tool failure')} checked={inputs.toolError} onChange={()=>change('toolError',!inputs.toolError)}/>}
          {mode==='workflow'&&<><Toggle label={t('Skill talimatını yükle','Load skill instructions')} checked={inputs.skill} onChange={()=>change('skill',!inputs.skill)}/><Toggle label={t('Hook tetiklensin','Trigger the hook')} checked={inputs.hook} onChange={()=>change('hook',!inputs.hook)}/><Toggle label={t('Paralel çalıştır','Run in parallel')} checked={inputs.parallel} onChange={()=>change('parallel',!inputs.parallel)}/></>}
        </div>
        <a className="term-jump" href={'#term/'+selected.term}><BookOpen size={14}/>{t('Kavramı incele','Explore the concept')}<ArrowUpRight size={13}/></a>
      </div>
      <div className={'trace-panel'+(running?' playing':'')}><div className="trace-top"><span className="trace-label"><ListTree size={17}/>{t('İşlem izi','Execution trace')}</span><span className={'trace-status'+(running?' running':'')}><i/>{running?t('Çalışıyor','Running'):complete?t('Tamamlandı','Complete'):idle?t('Hazır','Ready'):t('Duraklatıldı','Paused')}</span></div>
        <div className="question-strip"><span className="question-glyph">?</span><div><small>{t('Örnek soru','Sample question')}</small><p>{t('Pazar günü müze kaça kadar açık?','What time does the museum close on Sunday?')}</p></div></div>
        <ol className="step-list">{steps.map((s,i)=>{const Icon=nodeIcons[s.node as keyof typeof nodeIcons]||CircuitBoard;return <li className={(i===step?'current ':'')+(i<step?'done':'')} key={mode+'-'+i}><button onClick={()=>{setRunning(false);setStep(i)}} aria-current={i===step?'step':undefined}><span className="node-icon">{i<step?<Check size={15}/>:<Icon size={15}/>}</span><span>{s.title}</span></button></li>})}</ol>
        <div className="trace-detail" aria-live="polite"><AnimatePresence mode="wait" initial={false}><motion.p key={mode+'-'+step} initial={reduced?false:{opacity:0,y:3}} animate={{opacity:1,y:0}} exit={reduced?{}:{opacity:0}} transition={{duration:reduced?0:.13}}>{idle?t('Akışı çalıştır veya incelemek istediğin adımı seç.','Run the flow or select a step to inspect it.'):steps[step]?.detail}</motion.p></AnimatePresence></div>
        <div className="playback"><button className="btn btn-blue run-btn" onClick={play}>{running?<Pause size={15} fill="currentColor"/>:<Play size={15} fill="currentColor"/>}{running?t('Duraklat','Pause'):complete?t('Yeniden çalıştır','Run again'):idle?t('Çalıştır','Run'):t('Devam et','Resume')}</button>
          <button className="btn btn-quiet" onClick={advance} disabled={complete}><StepForward size={16}/>{t('Adımla','Step')}</button><button className="icon-btn" title={t('Sıfırla','Reset')} aria-label={t('Sıfırla','Reset')} onClick={reset}><RotateCcw size={15}/></button>
          <span className="step-count">{t('Adım','Step')} {Math.max(0,step+1)} / {steps.length}</span></div>
      </div>
    </div>
    <div className="lab-note"><Braces size={15}/>{t('Bu düzenekler tarayıcında çalışan kurallı simülasyonlardır.','These setups are rule-based simulations that run in your browser.')}</div>
  </div></section>
}
const categoryIcons:Record<string,typeof Cpu>={foundations:Cpu,retrieval:Layers3,agents:Network,quality:Fingerprint}
function GlossaryPromo({lang}:{lang:Lang}){
  const t=getText(lang)
  return <section className="glossary-promo wrap"><span className="promo-icon"><LibraryBig size={39} strokeWidth={1.4}/></span><div><h2>{t('Kavram dizini','Concept index')}</h2><p>{t('Modelden iş akışına, atölyedeki kavramları örnekleriyle keşfet.','Explore the concepts behind the workshop with definitions and examples.')}</p></div><a className="btn outline-btn" href="#glossary">{t('Dizini aç','Open index')}<ArrowRight size={16}/></a></section>
}
function normalized(value:string){return value.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ı/g,'i')}
function Glossary({lang,query,setQuery,category,setCategory}:{lang:Lang;query:string;setQuery:(s:string)=>void;category:string;setCategory:(s:string)=>void}){
  const t=getText(lang)
  const shown=useMemo(()=>{const q=normalized(query.trim());return terms.filter(term=>(category==='all'||term.category===category)&&(!q||normalized([term.id,term.name.en,term.name.tr,term.definition[lang]].join(' ')).includes(q))).sort((a,b)=>a.name[lang].localeCompare(b.name[lang],lang))},[category,query,lang])
  return <div className="library-page wrap"><a className="back-link" href="#workshop"><ArrowLeft size={15}/>{t('Atölyeye dön','Back to workshop')}</a>
    <div className="library-intro"><div><div className="hero-kicker"><span className="kicker-line"/>{t('Atölyenin başvuru kaynağı','The workshop reference')}</div><h1>{t('Kavram dizini','Concept index')}</h1><p>{t('Yapay zekâ kavramlarını tanımları, örnekleri ve teknik ayrıntılarıyla incele.','Explore AI concepts through definitions, examples and technical details.')}</p></div><div className="index-symbol" aria-hidden="true"><LibraryBig size={80} strokeWidth={1.2}/></div></div>
    <div className="library-tools"><label className="search-box"><Search size={20}/><input type="search" value={query} onChange={ev=>setQuery(ev.target.value)} placeholder={t('Kavram ara…','Search concepts…')} aria-label={t('Kavram ara','Search concepts')}/>{query&&<button aria-label={t('Aramayı temizle','Clear search')} onClick={()=>setQuery('')}><X size={16}/></button>}</label>
      <label className="category-select"><SlidersHorizontal size={16}/><select value={category} onChange={e=>setCategory(e.target.value)} aria-label={t('Kategori','Category')}><option value="all">{t('Tüm kategoriler','All categories')}</option>{Object.entries(categories).map(([key,val])=><option value={key} key={key}>{val[lang]}</option>)}</select><ChevronDown size={16}/></label></div>
    <div className="results-count" aria-live="polite">{t(shown.length+' kavram',shown.length+(shown.length===1?' concept':' concepts'))}</div>
    <div className="term-grid">{shown.map(term=>{const Icon=categoryIcons[term.category]||Boxes;return <a className="term-card" key={term.id} href={'#term/'+term.id}><div className="term-card-meta"><Icon size={16}/>{categories[term.category]?.[lang]}</div><h2>{term.name[lang]}</h2><p>{term.definition[lang]}</p><ArrowUpRight className="card-corner" size={18}/></a>})}</div>
    {!shown.length&&<div className="empty-result"><Search size={26}/><h2>{t('Eşleşen kavram bulunamadı','No matching concepts')}</h2><button className="btn outline-btn" onClick={()=>{setQuery('');setCategory('all')}}>{t('Filtreleri temizle','Clear filters')}</button></div>}
  </div>
}
function TermPage({lang,term}:{lang:Lang;term:Term}){
  const t=getText(lang),Icon=categoryIcons[term.category]||CircuitBoard
  const deep=deepDives[term.id]
  const related=term.related.map(id=>terms.find(a=>a.id===id)).filter((a):a is Term=>!!a)
  return <article className="detail-page wrap"><a className="back-link" href="#glossary"><ArrowLeft size={15}/>{t('Kavram dizinine dön','Back to concept index')}</a>
    <div className="detail-columns"><div className="detail-main"><div className="hero-kicker"><Icon size={17}/>{categories[term.category]?.[lang]}</div><h1>{term.name[lang]}</h1><p className="term-definition">{term.definition[lang]}</p>
      <div className="analogy"><span><Layers3 size={19}/>{t('Bir benzetme','An analogy')}</span><p>{term.analogy[lang]}</p></div>
      {deep&&<><section className="detail-block"><h2>{t('Nasıl çalışır?','How does it work?')}</h2><p>{deep.how[lang]}</p></section><section className="detail-block"><h2>{t('Pratikte nasıl kullanılır?','How is it used in practice?')}</h2><p>{deep.practice[lang]}</p></section></>}
      {[[t('Uygulama örneği','Practical example'),term.example[lang]],[t('Teknik ayrıntı','Technical detail'),term.technical[lang]],[t('Sık karıştırılan nokta','Common misconception'),term.misconception[lang]]].map(([title,body])=><section className="detail-block" key={title}><h2>{title}</h2><p>{body}</p></section>)}
    </div><aside className="term-sidebar"><div><h2>{t('İlgili kavramlar','Related concepts')}</h2>{related.map(r=><a href={'#term/'+r.id} key={r.id}>{r.name[lang]}<ChevronRight size={15}/></a>)}</div><div><h2>{t('Kaynaklar','Sources')}</h2>{term.sources.map(source=><a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.label}<ArrowUpRight size={15}/></a>)}</div></aside></div>
  </article>
}
function readPreference(key:string,fallback:boolean){try{const value=localStorage.getItem(key);return value===null?fallback:value==='true'}catch{return fallback}}
export default function App(){
  const [animations,setAnimations]=useState(()=>readPreference('answer-workshop-animations',!window.matchMedia('(prefers-reduced-motion: reduce)').matches))
  const [dark,setDark]=useState(()=>readPreference('answer-workshop-dark',false))
  useEffect(()=>{document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.dataset.motion=animations?'on':'off';document.querySelector('meta[name="theme-color"]')?.setAttribute('content',dark?'#101f2c':'#dce9f0');try{localStorage.setItem('answer-workshop-animations',String(animations));localStorage.setItem('answer-workshop-dark',String(dark))}catch{/* Storage is optional. */}},[dark,animations])
  const [lang,setLang]=useState<Lang>(readLang),[route,setRoute]=useState(readRoute),[mode,setMode]=useState<Mode>('model'),[inputs,setInputs]=useState<Inputs>(initialInputs),[step,setStep]=useState(-1),[running,setRunning]=useState(false),[query,setQuery]=useState(''),[category,setCategory]=useState('all')
  const t=getText(lang),library=route==='glossary'||route.startsWith('term/'),term=terms.find(item=>'term/'+item.id===route)
  const current=simulate(mode,inputs,lang)[step], main=useRef<HTMLElement>(null)
  useEffect(()=>{function routeChanged(){setRoute(readRoute())}window.addEventListener('hashchange',routeChanged);return()=>window.removeEventListener('hashchange',routeChanged)},[])
  useEffect(()=>{document.documentElement.lang=lang;try{localStorage.setItem('answer-workshop-language',lang)}catch{/* Storage is optional. */}const name=lang==='tr'?'Yanıt Atölyesi':'The Answer Workshop';document.title=term?term.name[lang]+' · '+name:library?(lang==='tr'?'Kavram dizini':'Concept index')+' · '+name:name},[lang,term,library])
  useEffect(()=>{const id=requestAnimationFrame(()=>{if(route==='lab'){document.getElementById('lab')?.scrollIntoView({block:'start'})}else{window.scrollTo({top:0,behavior:'instant'});if(route)main.current?.focus({preventScroll:true})}});return()=>cancelAnimationFrame(id)},[route])
  useEffect(()=>{if(library)setRunning(false)},[library])
  return <AnimationContext.Provider value={animations}><MotionConfig reducedMotion={animations?'user':'always'}><a className="skip-link" href="#main-content" onClick={ev=>{ev.preventDefault();main.current?.focus()}}>{t('İçeriğe geç','Skip to content')}</a><Header lang={lang} setLang={setLang} library={library} {...{animations,setAnimations,dark,setDark}}/>
    <main id="main-content" ref={main} tabIndex={-1}>{library?(term?<TermPage lang={lang} term={term}/>:<Glossary lang={lang} query={query} setQuery={setQuery} category={category} setCategory={setCategory}/>):<><Hero lang={lang} node={current?.node||''} running={running}/><Experiment {...{lang,mode,setMode,inputs,setInputs,step,setStep,running,setRunning}}/><GlossaryPromo lang={lang}/></>}</main>
    <footer><div className="wrap footer-inner"><button className="brand footer-brand" onClick={goHome}><BrandMark small/>{t('Yanıt Atölyesi','The Answer Workshop')}</button><nav aria-label={t('Alt gezinme','Footer navigation')}><a href="#lab">{t('Deney tezgâhı','Experiment workbench')}</a><a href="#glossary">{t('Kavram dizini','Concept index')}</a></nav></div></footer>
  </MotionConfig></AnimationContext.Provider>
}
