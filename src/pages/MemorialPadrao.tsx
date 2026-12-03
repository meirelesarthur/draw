import { useMemo, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  LayoutGrid, Scale, Clock3, FolderOpen, ArrowLeft, LogOut, X, ChevronRight,
  Paperclip, TriangleAlert, Info, UserRound, Search, Folder, FileText, Mail, Banknote, Stamp, Files,
  Hash, CalendarDays, Landmark, CircleDollarSign, CalendarClock, BookOpen,
  HardDrive,
} from 'lucide-react'
import { sair } from '../auth/auth'
import {
  caso, metaCards, partes, teseCentral, teseConsequencia, fundamentos, painel, tlData, factData,
} from '../data/memorialPadraoData'
import type { Fact, TlEvent } from '../data/memorialPadraoData'
import logoDraw from '../assets/logo-draw.svg'
import s from './MemorialPadrao.module.css'

type Section = 'resumo' | 'fatos' | 'timeline' | 'provas'
type StatusKey = Fact['statusKey']
type Filter = 'todos' | StatusKey
type DocCat = 'contratos' | 'financeiro' | 'judicial' | 'comunicacoes'

const NAV: { id: Section; label: string; icon: typeof LayoutGrid }[] = [
  { id: 'resumo',   label: 'Resumo executivo',    icon: LayoutGrid },
  { id: 'fatos',    label: 'Fatos do caso',       icon: Scale },
  { id: 'timeline', label: 'Linha do tempo',      icon: Clock3 },
  { id: 'provas',   label: 'Provas e documentos', icon: FolderOpen },
]

const STATUS_LABEL: Record<StatusKey, string> = {
  controvertido: 'Controvertido',
  incontroverso: 'Incontroverso',
  pendente: 'A provar',
}

const STATUS_PLURAL: Record<StatusKey, string> = {
  controvertido: 'Controvertidos',
  incontroverso: 'Incontroversos',
  pendente: 'A provar',
}

const CAT_BY_ICON: Record<string, DocCat> = {
  'ic-c': 'contratos', 'ic-f': 'financeiro', 'ic-j': 'judicial', 'ic-e': 'comunicacoes',
}

const CATS: { id: DocCat; label: string; icon: typeof Folder }[] = [
  { id: 'contratos',    label: 'Contratos',    icon: FileText },
  { id: 'financeiro',   label: 'Financeiro',   icon: Banknote },
  { id: 'judicial',     label: 'Judicial',     icon: Stamp },
  { id: 'comunicacoes', label: 'Comunicações', icon: Mail },
]

interface DocEntry {
  name: string
  meta: string
  url?: string
  cat: DocCat
  sources: string[]
}

type Panel =
  | { kind: 'fact'; index: number }
  | { kind: 'event'; index: number }
  | { kind: 'doc'; name: string }
  | { kind: 'fund'; index: number }
  | { kind: 'files' }
  | null

const META_ICON: Record<string, typeof Hash> = {
  'Processo': Hash,
  'Ajuizado em': CalendarDays,
  'Juízo': Landmark,
  'Valor da causa': CircleDollarSign,
  'Próxima audiência': CalendarClock,
}

const pad = (n: number) => String(n).padStart(2, '0')
const NB = '\u00a0'
const mi = (v: number) => v < 1
  ? `R$${NB}${Math.round(v * 1000)}${NB}mil`
  : `R$${NB}${v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}${NB}mi`
const isAvailable = (url?: string) => !!url && url !== '#'

export default function MemorialPadrao() {
  const navigate = useNavigate()
  const [section, setSection] = useState<Section>('resumo')
  const [filter, setFilter] = useState<Filter>('todos')
  const [panel, setPanel] = useState<Panel>(null)
  const [statusModal, setStatusModal] = useState<StatusKey | null>(null)
  const [docCat, setDocCat] = useState<DocCat | 'todas'>('todas')
  const [docQuery, setDocQuery] = useState('')

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { setPanel(null); setStatusModal(null) }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function goTo(id: Section, nextFilter?: Filter) {
    setSection(id)
    setPanel(null)
    setStatusModal(null)
    if (nextFilter) setFilter(nextFilter)
    window.scrollTo({ top: 0 })
  }

  function handleSair() { sair(); navigate('/login', { replace: true }) }

  const counts = useMemo(() => ({
    controvertido: factData.filter(f => f.statusKey === 'controvertido').length,
    incontroverso: factData.filter(f => f.statusKey === 'incontroverso').length,
    pendente:      factData.filter(f => f.statusKey === 'pendente').length,
  }), [])

  const criticos = factData
    .map((f, i) => ({ f, i }))
    .filter(({ f }) => f.statusKey !== 'incontroverso')

  const docs = useMemo<DocEntry[]>(() => {
    const map = new Map<string, DocEntry>()
    const add = (d: { name: string; meta: string; url?: string; icon: string }, source: string) => {
      const found = map.get(d.name)
      if (found) { if (!found.sources.includes(source)) found.sources.push(source); return }
      map.set(d.name, { name: d.name, meta: d.meta, url: d.url, cat: CAT_BY_ICON[d.icon] ?? 'judicial', sources: [source] })
    }
    tlData.forEach(e => e.docs.forEach(d => add(d, e.title)))
    factData.forEach(f => f.docs.forEach(d => add(d, f.title)))
    return [...map.values()]
  }, [])

  const recentes = useMemo(() => {
    const names: string[] = []
    for (const e of [...tlData].reverse()) {
      for (const d of e.docs) if (!names.includes(d.name)) names.push(d.name)
    }
    return names.slice(0, 4).map(n => docs.find(d => d.name === n)).filter((d): d is DocEntry => !!d)
  }, [docs])

  const filtrando = docCat !== 'todas' || docQuery.trim() !== ''

  const visibleDocs = docs.filter(d =>
    (docCat === 'todas' || d.cat === docCat) &&
    (!docQuery.trim() || d.name.toLowerCase().includes(docQuery.trim().toLowerCase())))

  const visibleFacts = factData
    .map((f, i) => ({ f, i }))
    .filter(({ f }) => filter === 'todos' || f.statusKey === filter)

  return (
    <div className={s.layout}>

      {/* ── SIDEBAR ── */}
      <aside className={s.sidebar}>
        <img src={logoDraw} alt="Draw the Law" className={s.logo} />

        <div className={s.caseBlock}>
          <span className={s.caseLabel}>Caso</span>
          <p className={s.caseName}>{caso.titulo}</p>
        </div>

        <nav className={s.nav} aria-label="Seções do memorial">
          {NAV.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              className={`${s.navItem} ${section === id ? s.navActive : ''}`}
              onClick={() => goTo(id)}
              aria-current={section === id ? 'page' : undefined}
            >
              <Icon size={20} strokeWidth={1.75} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className={s.sidebarFoot}>
          <button className={s.footBtn} onClick={() => navigate('/')}>
            <ArrowLeft size={18} strokeWidth={1.75} /> Voltar ao hub
          </button>
          <button className={s.footBtn} onClick={handleSair}>
            <LogOut size={18} strokeWidth={1.75} /> Sair
          </button>
        </div>
      </aside>

      {/* ── MAIN ── */}
      <main className={s.main}>
        <div key={section} className={s.page}>

          {(section === 'resumo' || section === 'fatos') && <CaseHeader />}

          {/* ─── RESUMO EXECUTIVO ─── */}
          {section === 'resumo' && (
            <>
              <Block title="Tese central" band="navy">
                <div className={s.tese}>
                  <div className={s.teseMain}>
                    <Info className={s.teseIcon} size={40} strokeWidth={1.75} aria-hidden="true" />
                    <p className={s.teseText}>{teseCentral}</p>
                  </div>
                  <div className={s.teseSide}>
                    <h3 className={s.teseLabel}>Consequência</h3>
                    <p className={s.teseText}>{teseConsequencia}</p>
                  </div>
                </div>
              </Block>

              <Block title="Partes">
                <div className={s.partes}>
                  {partes.map((p, i) => (
                    <div key={p.nome} className={s.parte}>
                      <span className={s.parteAvatar}><UserRound size={26} strokeWidth={1.6} /></span>
                      <div className={s.parteBody}>
                        <span className={`${s.chip} ${i === 0 ? s.chipViolet : s.chipNeutral}`}>{p.polo}</span>
                        <p className={s.parteNome}>{p.nome}</p>
                        <p className={s.parteInfo}>{p.qualificacao}</p>
                        <p className={s.parteInfo}>{p.representante}</p>
                      </div>
                    </div>
                  ))}
                  <span className={s.versus} aria-hidden="true">×</span>
                </div>
              </Block>

              <Block title="Fundamento legal" hint="Clique em um fundamento para ver o texto e os fatos que ele sustenta">
                <div className={s.fundamentos}>
                  {fundamentos.map((f, i) => (
                    <button key={f.ref} className={s.fundamento} onClick={() => setPanel({ kind: 'fund', index: i })}>
                      <span className={s.fundamentoIcon}><BookOpen size={20} strokeWidth={1.75} /></span>
                      <span className={s.fundamentoRef}>{f.ref}</span>
                      <span className={s.fundamentoTema}>{f.tema}</span>
                      <span className={s.fundamentoMore}>{f.fatos.length} {f.fatos.length === 1 ? 'fato' : 'fatos'} <ChevronRight size={16} /></span>
                    </button>
                  ))}
                </div>
              </Block>

              <Block title="O caso em números" band="navy">
                <MiniDash />
              </Block>

              <Block title="Fatos em números" hint="Clique em um indicador para ver os fatos">
                <div className={s.numbers}>
                  {(['controvertido', 'incontroverso', 'pendente'] as StatusKey[]).map(k => (
                    <button
                      key={k}
                      className={`${s.numberCard} ${s[`number_${k}`]}`}
                      onClick={() => setStatusModal(k)}
                    >
                      <span className={s.numberValue}>{counts[k]}</span>
                      <span className={s.numberLabel}>{STATUS_PLURAL[k]}</span>
                      <span className={s.numberAction}>Ver fatos <ChevronRight size={18} /></span>
                    </button>
                  ))}
                </div>
              </Block>

              <Block title="Linha do tempo" action={{ label: 'Ver linha do tempo completa', onClick: () => goTo('timeline') }}>
                <div className={s.miniTl}>
                  {tlData.map((ev, i) => (
                    <button
                      key={ev.title}
                      className={`${s.miniTlItem} ${s[`tone_${ev.type}`]}`}
                      onClick={() => { goTo('timeline'); setPanel({ kind: 'event', index: i }) }}
                    >
                      <span className={s.miniTlDot} />
                      <span className={s.miniTlDate}>{ev.date}</span>
                      <span className={s.miniTlTitle}>{ev.title}</span>
                    </button>
                  ))}
                </div>
              </Block>

              <Block title="Pontos críticos" hint={`${criticos.length} pontos exigem atenção`}>
                <div className={s.criticos}>
                  {criticos.map(({ f, i }) => (
                    <button key={f.title} className={s.critico} onClick={() => setPanel({ kind: 'fact', index: i })}>
                      <span className={s.criticoIcon}><TriangleAlert size={20} strokeWidth={1.75} /></span>
                      <span className={s.criticoNum}>{pad(i + 1)}</span>
                      <span className={s.criticoTitle}>{f.title}</span>
                      <ChevronRight size={20} className={s.rowArrow} />
                    </button>
                  ))}
                </div>
              </Block>
            </>
          )}

          {/* ─── FATOS DO CASO ─── */}
          {section === 'fatos' && (
            <Block title="Fatos do caso" hint={`${factData.length} fatos mapeados. Clique em um fato para ver descrição, tese e provas`}>
              <div className={s.filters} role="tablist">
                {(['todos', 'controvertido', 'incontroverso', 'pendente'] as Filter[]).map(k => (
                  <button
                    key={k}
                    role="tab"
                    aria-selected={filter === k}
                    className={`${s.filter} ${filter === k ? s.filterActive : ''}`}
                    onClick={() => setFilter(k)}
                  >
                    {k === 'todos' ? 'Todos' : STATUS_PLURAL[k]}
                    <span className={s.filterCount}>{k === 'todos' ? factData.length : counts[k]}</span>
                  </button>
                ))}
              </div>

              <div className={s.facts}>
                {visibleFacts.map(({ f, i }) => (
                  <button
                    key={f.title}
                    className={`${s.fact} ${f.statusKey === 'controvertido' && filter !== 'todos' ? s.factContro : ''}`}
                    onClick={() => setPanel({ kind: 'fact', index: i })}
                  >
                    <span className={s.factNum}>{pad(i + 1)}</span>
                    <span className={s.factBody}>
                      <span className={s.factTitle}>{f.title}</span>
                      <span className={s.factFoot}>
                        {filter !== 'todos' && <StatusChip k={f.statusKey} />}
                        <span className={s.factDocs}><Paperclip size={16} /> {f.docs.length} {f.docs.length === 1 ? 'documento' : 'documentos'}</span>
                        <span className={s.factMore}>Ver detalhes <ChevronRight size={18} /></span>
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </Block>
          )}

          {/* ─── LINHA DO TEMPO ─── */}
          {section === 'timeline' && (
            <>
              <PageTitle title="Linha do tempo" sub={`${tlData.length} eventos. Clique em um evento para ver o detalhamento`} />
              <ol className={s.tl}>
                {tlData.map((ev, i) => {
                  const active = panel?.kind === 'event' && panel.index === i
                  return (
                    <li key={ev.title} className={`${s.tlItem} ${s[`tone_${ev.type}`]}`}>
                      <time className={s.tlDate}>{ev.date}</time>
                      <span className={s.tlDot} />
                      <button
                        className={`${s.tlCard} ${active ? s.tlCardActive : ''}`}
                        onClick={() => setPanel({ kind: 'event', index: i })}
                        aria-expanded={active}
                      >
                        <span className={s.tlTitle}>{ev.title}</span>
                        <span className={s.tlFoot}>
                          {ev.type === 'key' && <span className={`${s.chip} ${s.chipViolet}`}>Marco</span>}
                          {ev.type === 'alert' && <span className={`${s.chip} ${s.chipLilac}`}>Crítico</span>}
                          <span className={s.factDocs}><Paperclip size={16} /> {ev.docs.length} documentos</span>
                          <span className={s.factMore}>Ver detalhes <ChevronRight size={18} /></span>
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </>
          )}

          {/* ─── PROVAS E DOCUMENTOS (DATA ROOM) ─── */}
          {section === 'provas' && (
            <>
              <PageTitle title="Provas e documentos" sub={`${docs.length} documentos organizados por pasta`} />

              <div className={s.drToolbar}>
                <p className={s.drPath}>
                  <HardDrive size={20} strokeWidth={1.75} />
                  <button className={s.crumb} onClick={() => { setDocCat('todas'); setDocQuery('') }}>Acervo do caso</button>
                  {docCat !== 'todas' && <><ChevronRight size={18} /> <span>{CATS.find(c => c.id === docCat)?.label}</span></>}
                </p>
                <div className={s.drTools}>
                  <label className={s.search}>
                    <Search size={20} />
                    <input
                      value={docQuery}
                      onChange={e => setDocQuery(e.target.value)}
                      placeholder="Pesquisar no acervo do caso"
                      aria-label="Pesquisar documento"
                    />
                  </label>
                  <button className={s.allFilesBtn} onClick={() => setPanel({ kind: 'files' })} aria-label="Ver todos os arquivos" title="Ver todos os arquivos">
                  <Files size={22} strokeWidth={1.75} />
                  </button>
                </div>
              </div>

              <h3 className={s.driveLabel}>Pastas</h3>
              <div className={s.folders}>
                {CATS.map(c => {
                  const n = docs.filter(d => d.cat === c.id).length
                  const Icon = c.icon
                  return (
                    <button
                      key={c.id}
                      className={`${s.folder} ${docCat === c.id ? s.folderActive : ''}`}
                      onClick={() => setDocCat(p => p === c.id ? 'todas' : c.id)}
                      aria-pressed={docCat === c.id}
                    >
                      <span className={s.folderIcon}><Icon size={26} strokeWidth={1.6} /></span>
                      <span className={s.folderText}>
                        <span className={s.folderName}>{c.label}</span>
                        <span className={s.folderCount}>{n} arquivos</span>
                      </span>
                    </button>
                  )
                })}
              </div>

              <h3 className={s.driveLabel}>
                {docCat !== 'todas'
                  ? `Arquivos em ${CATS.find(c => c.id === docCat)?.label}`
                  : docQuery.trim() ? 'Resultados da pesquisa' : 'Recentes'}
              </h3>

              <FileTable
                docs={filtrando ? visibleDocs : recentes}
                onDoc={name => setPanel({ kind: 'doc', name })}
              />
            </>
          )}
        </div>
      </main>

      {/* ── STATUS MODAL (resumo) ── */}
      {statusModal && (
        <div className={s.overlay} onClick={e => e.target === e.currentTarget && setStatusModal(null)}>
          <div className={s.modal} role="dialog" aria-modal="true" aria-labelledby="status-title">
            <div className={s.modalHead}>
              <div>
                <h3 id="status-title" className={s.modalTitle}>
                  {counts[statusModal]} fatos {STATUS_PLURAL[statusModal].toLowerCase()}
                </h3>
              </div>
              <button className={s.close} onClick={() => setStatusModal(null)} aria-label="Fechar"><X size={22} /></button>
            </div>
            <div className={s.modalList}>
              {factData.map((f, i) => ({ f, i })).filter(({ f }) => f.statusKey === statusModal).map(({ f, i }) => (
                <button key={f.title} className={s.modalRow} onClick={() => { setStatusModal(null); setPanel({ kind: 'fact', index: i }) }}>
                  <span className={s.criticoNum}>{pad(i + 1)}</span>
                  <span className={s.modalRowTitle}>{f.title}</span>
                  <ChevronRight size={20} className={s.rowArrow} />
                </button>
              ))}
            </div>
            <button className={s.primaryBtn} onClick={() => goTo('fatos', statusModal)}>
              Abrir em Fatos do caso <ChevronRight size={18} />
            </button>
          </div>
        </div>
      )}

      {/* ── SIDE PANEL ── */}
      {panel && (
        <div className={s.overlay} onClick={e => e.target === e.currentTarget && setPanel(null)}>
          <aside className={s.drawer} role="dialog" aria-modal="true">
            <button className={`${s.close} ${s.drawerClose}`} onClick={() => setPanel(null)} aria-label="Fechar"><X size={22} /></button>
            {panel.kind === 'fact' && <FactDetail index={panel.index} onDoc={name => setPanel({ kind: 'doc', name })} />}
            {panel.kind === 'event' && <EventDetail ev={tlData[panel.index]} onDoc={name => setPanel({ kind: 'doc', name })} />}
            {panel.kind === 'doc' && <DocDetail doc={docs.find(d => d.name === panel.name)} />}
            {panel.kind === 'files' && <FilesDetail docs={docs} onDoc={name => setPanel({ kind: 'doc', name })} />}
            {panel.kind === 'fund' && <FundDetail index={panel.index} onFact={i => setPanel({ kind: 'fact', index: i })} />}
          </aside>
        </div>
      )}
    </div>
  )
}

/* ── BLOCOS COMPARTILHADOS ── */

function CaseHeader() {
  return (
    <header className={s.caseHeader}>
      <div className={s.caseHeaderTop}>
        <div>
          <h1 className={s.pageTitle}>{caso.titulo}</h1>
          <p className={s.pageSub}>{caso.acao}</p>
        </div>
        <div className={s.phase}>
          <span className={s.phaseDot} />
          <span className={s.phaseText}>
            <span className={s.phaseLabel}>Fase atual</span>
            <strong>{caso.fase}</strong>
          </span>
        </div>
      </div>
      <div className={s.meta}>
        {metaCards.map(m => {
          const Icon = META_ICON[m.label] ?? Hash
          return (
            <div key={m.label} className={`${s.metaCard} ${m.tone ? s[`meta_${m.tone}`] : ''}`}>
              <Icon className={s.metaIcon} size={84} strokeWidth={1.4} aria-hidden="true" />
              <span className={s.metaLabel}>{m.label}</span>
              <span className={s.metaValue}>{m.value}</span>
            </div>
          )
        })}
      </div>
    </header>
  )
}

function PageTitle({ title, sub, aside }: { title: string; sub: string; aside?: ReactNode }) {
  return (
    <header className={s.pageHead}>
      <div>
        <h1 className={s.pageTitle}>{title}</h1>
        <p className={s.pageSub}>{sub}</p>
      </div>
      {aside}
    </header>
  )
}

function Block({ title, hint, action, band, children }: {
  title: string
  band?: 'navy' | 'soft'
  hint?: string
  action?: { label: string; onClick: () => void }
  children: ReactNode
}) {
  return (
    <section className={`${s.block} ${band === 'navy' ? s.blockBand : band === 'soft' ? s.blockBandSoft : ''}`}>
      <div className={s.blockHead}>
        <h2 className={s.blockTitle}>{title}</h2>
        {hint && <p className={s.blockHint}>{hint}</p>}
        {action && <button className={s.linkBtn} onClick={action.onClick}>{action.label} <ChevronRight size={18} /></button>}
      </div>
      {children}
    </section>
  )
}

function StatusChip({ k }: { k: StatusKey }) {
  const tone = k === 'controvertido' ? s.chipLilacSolid : k === 'pendente' ? s.chipViolet : s.chipGreen
  return <span className={`${s.chip} ${tone}`}>{STATUS_LABEL[k]}</span>
}

function MiniDash() {
  const { credito, bloqueio, dano } = painel
  return (
    <div className={s.dash}>
      <article className={s.dashCard}>
        <h4 className={s.dashLabel}>Relação contratual</h4>
        <p className={s.dashValue}>{mi(credito.valor)}</p>
        <p className={s.dashSub}>Crédito rotativo, {credito.taxa}</p>
        <p className={s.dashSub}>Desde {credito.inicio}</p>
        <div className={s.dashViz}>
          <div className={s.months} aria-hidden="true">
            {Array.from({ length: credito.mesesEmDia }, (_, i) => <span key={i} />)}
            <span className={s.monthStop} />
          </div>
          <p className={s.dashNote}><strong>{credito.mesesEmDia} meses</strong> de pagamentos em dia, até o bloqueio</p>
        </div>
      </article>

      <article className={`${s.dashCard} ${s.dashAlert}`}>
        <h4 className={s.dashLabel}>Evento desencadeador</h4>
        <p className={s.dashValue}>{bloqueio.avisoDado} de {bloqueio.avisoExigido} dias</p>
        <p className={s.dashSub}>de aviso prévio exigidos pela cláusula 6.1</p>
        <p className={s.dashSub}>Bloqueio em {bloqueio.data}</p>
        <div className={s.dashViz}>
          <div className={s.notice} aria-hidden="true">
            {Array.from({ length: bloqueio.avisoExigido }, (_, i) => <span key={i} className={i < bloqueio.avisoDado ? s.noticeOn : ''} />)}
          </div>
          <div className={s.dashPair}>
            <span><strong>{mi(bloqueio.tedTravada)}</strong> em TED travada</span>
            <span><strong>{bloqueio.diasAteVencimento} dias</strong> até o vencimento antecipado</span>
          </div>
        </div>
      </article>

      <article className={s.dashCard}>
        <h4 className={s.dashLabel}>Dano central</h4>
        <p className={s.dashValue}>{mi(dano.total)}</p>
        <p className={s.dashSub}>Valor da causa</p>
        <p className={s.dashSub}>{dano.mesesNegativada} meses com o nome negativado</p>
        <div className={s.dashViz}>
          <div className={s.stack} aria-hidden="true">
            {dano.partes.map((p, i) => <span key={p.label} className={s[`stack_${i}`]} style={{ flexGrow: p.valor }} />)}
          </div>
          <ul className={s.legend}>
            {dano.partes.map((p, i) => (
              <li key={p.label}>
                <span className={`${s.legendDot} ${s[`stack_${i}`]}`} />
                <span className={s.legendLabel}>{p.label}</span>
                <strong>{mi(p.valor)}</strong>
              </li>
            ))}
          </ul>
        </div>
      </article>
    </div>
  )
}

function FundDetail({ index, onFact }: { index: number; onFact: (i: number) => void }) {
  const f = fundamentos[index]
  return (
    <>
      <div className={s.drawerHead}>
        <span className={s.drawerKicker}>Fundamento legal</span>
        <h3 className={s.drawerTitle}>{f.ref}</h3>
        <span className={`${s.chip} ${s.chipViolet}`}>{f.tema}</span>
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Texto</h4>
        <blockquote className={s.lawText}>{f.texto}</blockquote>
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Aplicação ao caso</h4>
        <p className={`${s.drawerText} ${s.drawerTese}`}>{f.aplicacao}</p>
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Fatos que sustenta ({f.fatos.length})</h4>
        <div className={s.docList}>
          {f.fatos.map(i => (
            <button key={i} className={s.docRow} onClick={() => onFact(i)}>
              <span className={s.factNum}>{pad(i + 1)}</span>
              <span className={s.docRowBody}>
                <span className={s.docRowName}>{factData[i].title}</span>
                <StatusChip k={factData[i].statusKey} />
              </span>
              <ChevronRight size={20} className={s.rowArrow} />
            </button>
          ))}
        </div>
      </div>
    </>
  )
}

function FileTable({ docs, onDoc }: { docs: DocEntry[]; onDoc: (name: string) => void }) {
  return (
    <div className={s.table} role="table">
      <div className={`${s.tr} ${s.th}`} role="row">
        <span role="columnheader">Nome</span>
        <span role="columnheader">Vinculado a</span>
        <span role="columnheader">Detalhes</span>
        <span role="columnheader">Status</span>
      </div>
      {docs.map(d => {
        const Icon = CATS.find(c => c.id === d.cat)?.icon ?? FileText
        return (
          <button key={d.name} className={s.tr} role="row" onClick={() => onDoc(d.name)}>
            <span className={s.tdName} role="cell">
              <span className={s.fileIcon}><Icon size={18} strokeWidth={1.75} /></span>
              {d.name}
            </span>
            <span role="cell">{d.sources[0]}{d.sources.length > 1 ? ` +${d.sources.length - 1}` : ''}</span>
            <span role="cell">{d.meta}</span>
            <span role="cell">
              <span className={`${s.chip} ${isAvailable(d.url) ? s.chipGreen : s.chipNeutral}`}>
                {isAvailable(d.url) ? 'Disponível' : 'Pendente'}
              </span>
            </span>
          </button>
        )
      })}
      {docs.length === 0 && <p className={s.empty}>Nenhum documento encontrado.</p>}
    </div>
  )
}

function FilesDetail({ docs, onDoc }: { docs: DocEntry[]; onDoc: (name: string) => void }) {
  return (
    <>
      <div className={s.drawerHead}>
        <span className={s.drawerKicker}>Acervo do caso</span>
        <h3 className={s.drawerTitle}>Todos os arquivos</h3>
        <span className={`${s.chip} ${s.chipViolet}`}>{docs.length} documentos</span>
      </div>
      {CATS.map(c => {
        const list = docs.filter(d => d.cat === c.id)
        const Icon = c.icon
        return (
          <div key={c.id} className={s.drawerSection}>
            <h4 className={s.drawerLabel}>{c.label} ({list.length})</h4>
            <div className={s.docList}>
              {list.map(d => (
                <button key={d.name} className={s.docRow} onClick={() => onDoc(d.name)}>
                  <span className={s.fileIcon}><Icon size={18} strokeWidth={1.75} /></span>
                  <span className={s.docRowBody}>
                    <span className={s.docRowName}>{d.name}</span>
                    <span className={s.docRowMeta}>{d.meta}</span>
                  </span>
                  <ChevronRight size={20} className={s.rowArrow} />
                </button>
              ))}
            </div>
          </div>
        )
      })}
    </>
  )
}

function DocList({ docs, onDoc }: { docs: { name: string; meta: string; icon: string }[]; onDoc: (name: string) => void }) {
  return (
    <div className={s.docList}>
      {docs.map(d => {
        const cat = CAT_BY_ICON[d.icon] ?? 'judicial'
        const Icon = CATS.find(c => c.id === cat)?.icon ?? FileText
        return (
          <button key={d.name} className={s.docRow} onClick={() => onDoc(d.name)}>
            <span className={`${s.fileIcon}`}><Icon size={18} strokeWidth={1.75} /></span>
            <span className={s.docRowBody}>
              <span className={s.docRowName}>{d.name}</span>
              <span className={s.docRowMeta}>{d.meta}</span>
            </span>
            <ChevronRight size={20} className={s.rowArrow} />
          </button>
        )
      })}
    </div>
  )
}

function FactDetail({ index, onDoc }: { index: number; onDoc: (name: string) => void }) {
  const f = factData[index]
  return (
    <>
      <div className={s.drawerHead}>
        <span className={s.drawerKicker}>Fato {pad(index + 1)}</span>
        <h3 className={s.drawerTitle}>{f.title}</h3>
        <StatusChip k={f.statusKey} />
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Descrição</h4>
        <p className={s.drawerText}>{f.desc}</p>
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Tese jurídica</h4>
        <p className={`${s.drawerText} ${s.drawerTese}`}>{f.tese}</p>
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Provas vinculadas ({f.docs.length})</h4>
        <DocList docs={f.docs} onDoc={onDoc} />
      </div>
    </>
  )
}

function EventDetail({ ev, onDoc }: { ev: TlEvent; onDoc: (name: string) => void }) {
  return (
    <>
      <div className={s.drawerHead}>
        <span className={s.drawerKicker}>{ev.date}</span>
        <h3 className={s.drawerTitle}>{ev.title}</h3>
        {ev.type === 'key' && <span className={`${s.chip} ${s.chipViolet}`}>Marco</span>}
        {ev.type === 'alert' && <span className={`${s.chip} ${s.chipLilac}`}>Crítico</span>}
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Detalhamento</h4>
        <p className={s.drawerText}>{ev.desc}</p>
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Documentos ({ev.docs.length})</h4>
        <DocList docs={ev.docs} onDoc={onDoc} />
      </div>
    </>
  )
}

function DocDetail({ doc }: { doc?: DocEntry }) {
  if (!doc) return null
  const cat = CATS.find(c => c.id === doc.cat)
  const Icon = cat?.icon ?? FileText
  return (
    <>
      <div className={s.drawerHead}>
        <span className={`${s.fileIcon} ${s.fileIconLg}`}><Icon size={26} strokeWidth={1.6} /></span>
        <h3 className={s.drawerTitle}>{doc.name}</h3>
        <span className={`${s.chip} ${isAvailable(doc.url) ? s.chipGreen : s.chipNeutral}`}>
          {isAvailable(doc.url) ? 'Disponível' : 'Pendente de upload'}
        </span>
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Detalhes</h4>
        <p className={s.drawerText}>{doc.meta}</p>
        <p className={s.drawerText}>Pasta: {cat?.label}</p>
      </div>
      <div className={s.drawerSection}>
        <h4 className={s.drawerLabel}>Vinculado a</h4>
        <ul className={s.sourceList}>
          {doc.sources.map(src => <li key={src}>{src}</li>)}
        </ul>
      </div>
      {isAvailable(doc.url)
        ? <a className={s.primaryBtn} href={doc.url} target="_blank" rel="noopener noreferrer">Abrir documento <ChevronRight size={18} /></a>
        : <button className={s.primaryBtn} disabled>Documento ainda não anexado</button>}
    </>
  )
}
