import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertTriangle, ArrowRight, CalendarClock, ChevronRight, FileText, FolderOpen, LayoutDashboard, ListTree, Search, X } from 'lucide-react'
import { sair } from '../auth/auth'
import { factData, tlData, type Fact, type TlEvent } from '../data/memorialPadraoData'
import logoDraw from '../assets/logo-draw-brand.svg'
import styles from './MemorialPadraoRefined.module.css'

type Section = 'resumo' | 'fatos' | 'timeline' | 'provas'
type Filter = 'todos' | 'controvertido' | 'incontroverso' | 'pendente'
type Detail = { kind: 'fact'; item: Fact } | { kind: 'event'; item: TlEvent } | null

const nav = [
  { id: 'resumo' as Section, label: 'Resumo Executivo', icon: LayoutDashboard },
  { id: 'fatos' as Section, label: 'Fatos do Caso', icon: ListTree },
  { id: 'timeline' as Section, label: 'Linha do Tempo', icon: CalendarClock },
  { id: 'provas' as Section, label: 'Provas e Documentos', icon: FolderOpen },
]

const cx = (...classes: Array<string | false | undefined>) => classes.filter(Boolean).join(' ')
const factDate = (fact: Fact) => fact.desc.match(/\d{2}\/\d{2}\/\d{4}/)?.[0] ?? 'Data em análise'

export default function MemorialPadraoRefined() {
  const navigate = useNavigate()
  const [section, setSection] = useState<Section>('resumo')
  const [filter, setFilter] = useState<Filter>('todos')
  const [detail, setDetail] = useState<Detail>(null)
  const [query, setQuery] = useState('')
  const [source, setSource] = useState<'todos' | 'Fato' | 'Linha do tempo'>('todos')
  const [sort, setSort] = useState<'nome' | 'origem'>('nome')

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setDetail(null) }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [])

  const facts = factData.filter((fact) => filter === 'todos' || fact.statusKey === filter)
  const critical = factData.filter((fact) => fact.statusKey !== 'incontroverso')
  const docs = useMemo(() => [
    ...tlData.flatMap((event) => event.docs.map((doc) => ({ ...doc, source: event.title, area: 'Linha do tempo' as const }))),
    ...factData.flatMap((fact) => fact.docs.map((doc) => ({ ...doc, source: fact.title, area: 'Fato' as const }))),
  ], [])
  const visibleDocs = docs.filter((doc) => {
    const matchesSource = source === 'todos' || doc.area === source
    const matchesQuery = (doc.name + doc.source + doc.meta).toLowerCase().includes(query.toLowerCase())
    return matchesSource && matchesQuery
  }).sort((a, b) => (sort === 'nome' ? a.name : a.source).localeCompare(sort === 'nome' ? b.name : b.source, 'pt-BR'))

  const count = (key: Filter) => key === 'todos' ? factData.length : factData.filter((fact) => fact.statusKey === key).length
  const goTo = (next: Section) => { setSection(next); setDetail(null); window.scrollTo({ top: 0, behavior: 'auto' }) }

  return <div className={styles.layout}>
    <aside className={styles.sidebar} aria-label="Navegação do memorial">
      <div>
        <img src={logoDraw} alt="Draw the Law" className={styles.logo} />
        <div className={styles.case}><span>Caso em análise</span><strong>Grupo Meridian vs. Banco Atlântico S.A.</strong><small>Proc. nº 0082341-14.2022.8.26.0100</small></div>
        <nav>{nav.map(({ id, label, icon: Icon }) => <button key={id} onClick={() => goTo(id)} className={cx(section === id && styles.active)} aria-current={section === id ? 'page' : undefined}><Icon aria-hidden="true" /><span>{label}</span></button>)}</nav>
      </div>
      <div className={styles.sidebarBottom}><span>3ª Vara Cível · São Paulo</span><div><button onClick={() => navigate('/')}>Voltar ao hub</button><button onClick={() => { sair(); navigate('/login', { replace: true }) }}>Sair</button></div></div>
    </aside>

    <main className={styles.main}>
      <header className={styles.pageHeader}><div><p>Memorial digital</p><h1>Grupo Meridian <em>×</em> Banco Atlântico</h1><span>Ação de Responsabilidade Civil c/c Indenização · 3ª Vara Cível de São Paulo</span></div><div className={styles.phase}><span>Fase atual</span><strong>Instrução probatória</strong><small>Contencioso</small></div></header>
      {(section === 'resumo' || section === 'fatos') && <Metrics />}

      {section === 'resumo' && <section className={styles.page}>
        <Header title="Resumo Executivo" detail="Leitura rápida do caso" />
        <div className={styles.summary}>
          <article className={styles.thesis}><Label>Tese central</Label><p>O Banco Atlântico bloqueou a conta operacional da Meridian, antecipou vencimento e inscreveu a empresa no SERASA durante litígio ativo, causando danos materiais e reputacionais.</p></article>
          <article><Label>Partes</Label><div className={styles.parties}><div><span>Autora</span><strong>Grupo Meridian Participações S.A.</strong></div><div><span>Réu</span><strong>Banco Atlântico S.A.</strong></div></div></article>
          <article><Label>Fundamento legal</Label><p>Boa-fé contratual, nexo causal, exceptio non adimpleti contractus e responsabilidade por inscrição indevida.</p></article>
        </div>
        <section className={styles.critical}><AlertTriangle aria-hidden="true" /><div><Label>Pontos críticos</Label><p>{critical.length} fatos pedem atenção estratégica ou produção de prova.</p><div>{critical.slice(0, 3).map((fact) => <button key={fact.title} onClick={() => setDetail({ kind: 'fact', item: fact })}>{fact.title}</button>)}<button className={styles.link} onClick={() => goTo('fatos')}>Ver todos os fatos <ArrowRight aria-hidden="true" /></button></div></div></section>
        <button className={styles.next} onClick={() => goTo('fatos')}>Próxima leitura: Fatos do Caso <ArrowRight aria-hidden="true" /></button>
      </section>}

      {section === 'fatos' && <section className={styles.page}>
        <Header title="Fatos do Caso" detail={String(factData.length) + ' fatos mapeados'} />
        <div className={styles.factStats}><span><b>{count('controvertido')}</b> controvertidos</span><span><b>{count('incontroverso')}</b> incontroversos</span><span><b>{count('pendente')}</b> a provar</span></div>
        <div className={styles.filters}>{([{ key: 'todos', label: 'Todos' }, { key: 'controvertido', label: 'Controvertidos' }, { key: 'incontroverso', label: 'Incontroversos' }, { key: 'pendente', label: 'A provar' }] as Array<{key: Filter; label: string}>).map((item) => <button key={item.key} onClick={() => setFilter(item.key)} className={cx(filter === item.key && styles.selected)}>{item.label}<span>{count(item.key)}</span></button>)}</div>
        <div className={styles.factGrid}>{facts.map((fact) => <button key={fact.title} onClick={() => setDetail({ kind: 'fact', item: fact })} className={cx(styles.fact, fact.statusKey === 'controvertido' && styles.criticalFact)}><span className={styles.number}>{String(factData.indexOf(fact) + 1).padStart(2, '0')}</span><span className={styles.status}>{fact.status}</span><strong>{fact.title}</strong><small><FileText aria-hidden="true" /> {fact.docs.length} {fact.docs.length === 1 ? 'documento' : 'documentos'}</small><em>Ver detalhes <ArrowRight aria-hidden="true" /></em></button>)}</div>
      </section>}

      {section === 'timeline' && <section className={styles.page}>
        <Header title="Linha do Tempo" detail={String(tlData.length) + ' eventos'} /><p className={styles.intro}>Selecione um evento para ver o contexto e os documentos relacionados.</p>
        <ol className={styles.timeline}>{tlData.map((event) => <li key={event.date + event.title}><time>{event.date}</time><span className={cx(styles.marker, event.type === 'alert' && styles.alert, event.type === 'key' && styles.key)} aria-label={event.type === 'alert' ? 'Evento crítico' : event.type === 'key' ? 'Marco do caso' : 'Evento documentado'} /><button onClick={() => setDetail({ kind: 'event', item: event })}>{event.title}<ChevronRight aria-hidden="true" /></button></li>)}</ol>
      </section>}

      {section === 'provas' && <section className={styles.page}>
        <Header title="Provas e Documentos" detail={String(docs.length) + ' documentos'} />
        <div className={styles.tools}><label><span>Buscar documentos</span><div><Search aria-hidden="true" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nome, origem ou referência" /></div></label><label><span>Origem</span><select value={source} onChange={(event) => setSource(event.target.value as typeof source)}><option value="todos">Todas</option><option value="Fato">Fatos do caso</option><option value="Linha do tempo">Linha do tempo</option></select></label><label><span>Ordenar</span><select value={sort} onChange={(event) => setSort(event.target.value as typeof sort)}><option value="nome">Nome do documento</option><option value="origem">Origem</option></select></label></div>
        <div className={styles.docTable} role="table"><div className={styles.docHead} role="row"><span>Documento</span><span>Origem</span><span>Referência</span><span>Ação</span></div>{visibleDocs.map((doc) => <div className={styles.docRow} role="row" key={doc.source + doc.name}><span><b>{doc.l}</b><strong>{doc.name}</strong></span><span>{doc.source}</span><span>{doc.meta}</span>{doc.url && doc.url !== '#' ? <a href={doc.url} target="_blank" rel="noreferrer">Abrir</a> : <em>Pendente</em>}</div>)}</div>
        {!visibleDocs.length && <p className={styles.empty}>Nenhum documento corresponde aos filtros aplicados.</p>}
      </section>}
    </main>
    {detail && <Drawer detail={detail} onClose={() => setDetail(null)} />}
  </div>
}

function Metrics() { return <section className={styles.metrics} aria-label="Indicadores do processo"><Metric label="Processo" value="0082341-14.2022.8.26.0100" /><Metric label="Ajuizado em" value="08 set. 2022" /><Metric label="Valor da causa" value="R$ 12,4 milhões" tone="money" /><Metric label="Próxima audiência" value="18 jun. 2025" tone="hearing" /><Metric label="Fatos controvertidos" value="6 de 11" /></section> }
function Metric({ label, value, tone }: { label: string; value: string; tone?: 'money' | 'hearing' }) { return <div className={cx(styles.metric, tone === 'money' && styles.money, tone === 'hearing' && styles.hearing)}><span>{label}</span><strong>{value}</strong></div> }
function Header({ title, detail }: { title: string; detail: string }) { return <div className={styles.sectionHeader}><h2>{title}</h2><span>{detail}</span></div> }
function Label({ children }: { children: React.ReactNode }) { return <span className={styles.label}>{children}</span> }
function Drawer({ detail, onClose }: { detail: Exclude<Detail, null>; onClose: () => void }) {
  const item = detail.item
  const date = detail.kind === 'fact' ? factDate(detail.item) : detail.item.date
  const status = detail.kind === 'fact' ? detail.item.status : detail.item.type === 'alert' ? 'Evento crítico' : detail.item.type === 'key' ? 'Marco do caso' : 'Evento documentado'
  const tese = detail.kind === 'fact' ? detail.item.tese : null
  return <div className={styles.overlay} onMouseDown={onClose}><aside className={styles.drawer} role="dialog" aria-modal="true" aria-labelledby="detail-title" onMouseDown={(event) => event.stopPropagation()}><div className={styles.drawerHeader}><div><span>{status}</span><small>{date}</small></div><button onClick={onClose} aria-label="Fechar detalhes"><X aria-hidden="true" /></button></div><h2 id="detail-title">{item.title}</h2><p>{item.desc}</p>{tese && <><Label>Tese relacionada</Label><p className={styles.tese}>{tese}</p></>}<Label>Documentos vinculados</Label><div className={styles.drawerDocs}>{item.docs.map((doc) => <div key={doc.name}><b>{doc.l}</b><span><strong>{doc.name}</strong><small>{doc.meta}</small></span>{doc.url && doc.url !== '#' ? <a href={doc.url} target="_blank" rel="noreferrer">Abrir</a> : <em>Pendente</em>}</div>)}</div></aside></div>
}
