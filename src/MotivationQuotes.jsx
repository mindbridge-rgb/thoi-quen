import { useEffect, useState } from 'react'
import { createClient } from '@supabase/supabase-js'
import { Plus, Trash2, ChevronDown, Copy } from 'lucide-react'

const URL_ = import.meta.env.VITE_SUPABASE_URL
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY
const db = createClient(URL_, KEY)
const CACHE = 'motivation-cache'

const readCache = () => {
  try { return JSON.parse(localStorage.getItem(CACHE)) || [] } catch { return [] }
}

export default function MotivationQuotes() {
  const [groups, setGroups] = useState(readCache)
  const [open, setOpen] = useState(null)
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')

  async function load() {
    const { data, error } = await db
      .from('quote_groups')
      .select('id, name, quotes(id, content)')
      .order('created_at')
    if (error) return setMsg('Chưa tải được: ' + error.message)
    setGroups(data)
    try { localStorage.setItem(CACHE, JSON.stringify(data)) } catch {}
  }
  useEffect(() => { load() }, [])

  async function run(query) {
    const { error } = await query
    if (error) { setMsg('Chưa lưu được: ' + error.message); return false }
    setMsg('')
    await load()
    return true
  }

  async function addGroup() {
    if (!name.trim()) return
    if (await run(db.from('quote_groups').insert({ name: name.trim() }))) setName('')
  }

  async function addQuotes(group_id) {
    const rows = text.split('\n').map(s => s.trim()).filter(Boolean)
      .map(content => ({ group_id, content }))
    if (rows.length && await run(db.from('quotes').insert(rows))) setText('')
  }

  async function copyLink(group) {
    const q = group ? `?p_group=${encodeURIComponent(group)}` : ''
    try {
      await navigator.clipboard.writeText(`${URL_}/rest/v1/rpc/random_quote${q}`)
      setMsg('Đã chép link. Dán vào Phím tắt.')
    } catch { setMsg('Không chép được link.') }
  }

  const remove = (table, id, label) => {
    if (window.confirm(`Xoá ${label}?`)) run(db.from(table).delete().eq('id', id))
  }

  const input = 'card w-full text-base outline-none'

  return (
    <section className="h-full overflow-y-auto p-3 pb-6 space-y-3">
      <h2 className="text-3xl font-bold px-1">Câu nói động lực đèo mẹ?</h2>

      <div className="flex gap-2">
        <input className={input} value={name} onChange={e => setName(e.target.value)}
          placeholder="Tên nhóm, ví dụ: Tiền bạc" />
        <button onClick={addGroup} aria-label="Thêm nhóm"
          className="btn shrink-0"><Plus /></button>
      </div>

      <button onClick={() => copyLink()} className="px-1 text-sm text-blue">
        Chép link nhắc câu từ tất cả nhóm
      </button>
      {msg && <p role="status" className="px-1 text-sm opacity-60">{msg}</p>}
      {!groups.length && <p className="card opacity-60">Tạo nhóm đầu tiên để bắt đầu viết câu.</p>}

      {groups.map(g => (
        <div key={g.id} className="card !p-0">
          <button className="flex w-full items-center justify-between p-4"
            onClick={() => { setOpen(open === g.id ? null : g.id); setText('') }}>
            <span className="font-semibold">{g.name} ({g.quotes.length})</span>
            <ChevronDown className={open === g.id ? 'rotate-180' : ''} />
          </button>

          {open === g.id && (
            <div className="space-y-3 px-4 pb-4">
              {g.quotes.map(q => (
                <div key={q.id} className="flex items-start justify-between gap-3">
                  <p>{q.content}</p>
                  <button aria-label="Xoá câu" onClick={() => remove('quotes', q.id, 'câu này')}>
                    <Trash2 size={18} className="text-orange" />
                  </button>
                </div>
              ))}
              <textarea className={input + ' border border-current/10'} rows={3} value={text} onChange={e => setText(e.target.value)}
                placeholder="Viết câu bạn muốn nghe, mỗi dòng một câu" />
              <button onClick={() => addQuotes(g.id)}
                className="btn w-full">Lưu câu</button>
              <div className="flex justify-between text-sm">
                <button onClick={() => copyLink(g.name)} className="flex items-center gap-1 text-blue">
                  <Copy size={16} /> Chép link nhắc nhóm này
                </button>
                <button onClick={() => remove('quote_groups', g.id, `nhóm "${g.name}"`)}
                  className="text-orange">Xoá nhóm</button>
              </div>
            </div>
          )}
        </div>
      ))}
    </section>
  )
}
