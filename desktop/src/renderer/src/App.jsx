import { useState, useEffect, useRef, useCallback } from 'react'
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
)

const _d = new Date()
const TODAY = `${_d.getFullYear()}-${String(_d.getMonth() + 1).padStart(2, '0')}-${String(_d.getDate()).padStart(2, '0')}`
const STATUS_CYCLE = { todo: 'done', done: 'todo' }
const STATUS_ICON = { todo: '○', done: '✓' }
const STATUS_ORDER = { todo: 0, done: 1 }

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `${r}, ${g}, ${b}`
}

function loadSetting(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback } catch { return fallback }
}

function formatDateLabel(dateStr) {
  const d = new Date(dateStr + 'T00:00:00')
  const today = new Date(TODAY + 'T00:00:00')
  const diff = Math.round((today - d) / 86400000)
  if (diff === 0) return '오늘'
  if (diff === 1) return '어제'
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}

function formatHeaderDate() {
  const d = new Date()
  const days = ['일', '월', '화', '수', '목', '금', '토']
  return `${d.getMonth() + 1}/${d.getDate()} (${days[d.getDay()]})`
}

function groupByDate(todos) {
  const map = {}
  for (const todo of todos) {
    if (!map[todo.due_date]) map[todo.due_date] = []
    map[todo.due_date].push(todo)
  }
  return Object.entries(map)
    .sort(([a], [b]) => b.localeCompare(a))
    .map(([date, items]) => [
      date,
      [...items].sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status]),
    ])
}

// ── 로그인 화면 ──────────────────────────────
function LoginScreen({ bgColor, opacity, textColor }) {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const widgetStyle = {
    background: `rgba(${hexToRgb(bgColor)}, ${opacity})`,
    '--text-color': textColor,
  }

  async function sendCode() {
    if (!email.trim()) return
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithOtp({ email: email.trim() })
    setLoading(false)
    if (error) { setError(error.message); return }
    setSent(true)
  }

  async function verifyCode() {
    if (!code.trim()) return
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: code.trim(),
      type: 'email',
    })
    setLoading(false)
    if (error) setError('코드가 올바르지 않습니다')
  }

  return (
    <div className="widget" style={widgetStyle}>
      <div className="bar">
        <span className="bar-date">{formatHeaderDate()}</span>
        <div className="bar-right">
          <button className="bar-btn" onClick={() => window.electronAPI?.closeWindow()}>✕</button>
        </div>
      </div>

      <div className="login-panel">
        {!sent ? (
          <>
            <p className="login-title">TodoSync</p>
            <p className="login-desc">이메일로 인증 코드를 보내드립니다</p>
            <input
              className="login-input"
              type="email"
              placeholder="이메일 입력"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendCode()}
              autoFocus
            />
            {error && <p className="login-error">{error}</p>}
            <button
              className="login-btn"
              onClick={sendCode}
              disabled={loading || !email.trim()}
            >
              {loading ? '전송 중...' : '코드 보내기'}
            </button>
          </>
        ) : (
          <>
            <p className="login-title">코드를 입력하세요</p>
            <p className="login-desc">{email}으로 8자리 코드를 보냈습니다</p>
            <input
              className="login-input login-input-code"
              type="text"
              placeholder="12345678"
              maxLength={10}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
              onKeyDown={(e) => e.key === 'Enter' && verifyCode()}
              autoFocus
            />
            {error && <p className="login-error">{error}</p>}
            <button
              className="login-btn"
              onClick={verifyCode}
              disabled={loading || !code.trim()}
            >
              {loading ? '확인 중...' : '로그인'}
            </button>
            <div className="login-footer-btns">
              <button className="login-text-btn" onClick={async () => {
                await supabase.auth.signInWithOtp({ email: email.trim() })
                setCode(''); setError('')
              }}>다시 보내기</button>
              <span className="login-footer-sep">·</span>
              <button className="login-text-btn" onClick={() => { setSent(false); setCode(''); setError('') }}>취소</button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

// ── 메인 위젯 ────────────────────────────────
export default function App() {
  const [session, setSession] = useState(undefined) // undefined = 로딩 중
  const [tab, setTab] = useState('todo')
  const [todos, setTodos] = useState([])
  const [input, setInput] = useState('')
  const [adding, setAdding] = useState(false)
  const [loading, setLoading] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [bgColor, setBgColor] = useState(() => loadSetting('widget_color', '#0e0e12'))
  const [opacity, setOpacity] = useState(() => parseFloat(loadSetting('widget_opacity', '0.88')))
  const [textColor, setTextColor] = useState(() => loadSetting('widget_text_color', '#f0f0f0'))
  const [checkColor, setCheckColor] = useState(() => loadSetting('widget_check_color', '#6ee7b7'))
  const [memo, setMemo] = useState(() => loadSetting('widget_memo', ''))
  const inputRef = useRef(null)
  const memoRef = useRef(null)

  // 세션 초기화 + 딥링크 수신
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
    })

return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return
    fetchTodos()
    const channel = supabase
      .channel('todos-realtime')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'todos',
      }, () => fetchTodos())
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [session])

  useEffect(() => {
    if (adding && inputRef.current) inputRef.current.focus()
  }, [adding])

  useEffect(() => {
    if (tab === 'memo' && memoRef.current) memoRef.current.focus()
  }, [tab])

  async function fetchTodos() {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .order('due_date', { ascending: false })
      .order('created_at', { ascending: true })
    if (data) setTodos(data)
    setLoading(false)
  }

  async function addTodo() {
    const title = input.trim()
    if (!title) { setAdding(false); return }
    const optimistic = { id: `temp-${Date.now()}`, title, status: 'todo', due_date: TODAY }
    setTodos((prev) => [optimistic, ...prev])
    setInput('')
    setAdding(false)
    await supabase.from('todos').insert({ title, due_date: TODAY, user_id: session.user.id })
  }

  async function toggleStatus(todo) {
    const next = STATUS_CYCLE[todo.status]
    setTodos((prev) => prev.map((t) => (t.id === todo.id ? { ...t, status: next } : t)))
    const { error } = await supabase.from('todos').update({ status: next }).eq('id', todo.id)
    if (error) fetchTodos()
  }

  async function deleteTodo(id) {
    setTodos((prev) => prev.filter((t) => t.id !== id))
    await supabase.from('todos').delete().eq('id', id)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') addTodo()
    if (e.key === 'Escape') { setInput(''); setAdding(false) }
  }

  function handleMemoChange(val) {
    setMemo(val)
    localStorage.setItem('widget_memo', val)
  }

  const handleColorChange = useCallback((val) => {
    setBgColor(val); localStorage.setItem('widget_color', val)
  }, [])

  const handleOpacityChange = useCallback((val) => {
    const num = parseFloat(val)
    setOpacity(num); localStorage.setItem('widget_opacity', String(num))
  }, [])

  const handleTextColorChange = useCallback((val) => {
    setTextColor(val); localStorage.setItem('widget_text_color', val)
  }, [])

  const handleCheckColorChange = useCallback((val) => {
    setCheckColor(val); localStorage.setItem('widget_check_color', val)
  }, [])

  // 세션 로딩 중
  if (session === undefined) return null

  // 미로그인
  if (!session) {
    return <LoginScreen bgColor={bgColor} opacity={opacity} textColor={textColor} />
  }

  const doneCount = todos.filter((t) => t.status === 'done').length
  const grouped = groupByDate(todos)
  const widgetStyle = {
    background: `rgba(${hexToRgb(bgColor)}, ${opacity})`,
    '--text-color': textColor,
    '--check-color': checkColor,
  }

  return (
    <div className="widget" style={widgetStyle}>

      <div className="bar">
        <button
          className="bar-date-btn"
          onClick={() => { setTab((v) => v === 'todo' ? 'memo' : 'todo'); setShowSettings(false) }}
        >
          {formatHeaderDate()}
        </button>
        <div className="bar-right">
          {tab === 'todo' && <span className="bar-count">{doneCount}/{todos.length}</span>}
          <button
            className={`bar-btn${showSettings ? ' active' : ''}`}
            onClick={() => setShowSettings((v) => !v)}
            title="설정"
          >⚙</button>
          <button className="bar-btn" onClick={() => window.electronAPI?.closeWindow()}>✕</button>
        </div>
      </div>

      {showSettings && (
        <div className="settings-panel">
          <div className="settings-row">
            <span className="settings-label">색상</span>
            <input type="color" className="color-picker" value={bgColor} onChange={(e) => handleColorChange(e.target.value)} />
            <span className="settings-value">{bgColor}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">투명도</span>
            <input type="range" className="opacity-slider" min="0.05" max="1" step="0.01" value={opacity} onChange={(e) => handleOpacityChange(e.target.value)} />
            <span className="settings-value">{Math.round(opacity * 100)}%</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">글자색</span>
            <input type="color" className="color-picker" value={textColor} onChange={(e) => handleTextColorChange(e.target.value)} />
            <span className="settings-value">{textColor}</span>
          </div>
          <div className="settings-row">
            <span className="settings-label">체크색</span>
            <input type="color" className="color-picker" value={checkColor} onChange={(e) => handleCheckColorChange(e.target.value)} />
            <span className="settings-value">{checkColor}</span>
          </div>
          <div className="settings-row">
            <button className="logout-btn" onClick={() => supabase.auth.signOut()}>로그아웃</button>
          </div>
        </div>
      )}

      {tab === 'memo' && (
        <textarea
          ref={memoRef}
          className="memo-textarea"
          value={memo}
          onChange={(e) => handleMemoChange(e.target.value)}
          placeholder="메모를 입력하세요..."
        />
      )}

      {tab === 'todo' && (
        <div className="todo-list">
          {adding ? (
            <div className="input-row">
              <span className="status-icon">○</span>
              <input
                ref={inputRef}
                className="todo-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={addTodo}
                placeholder="할 일 입력 후 Enter"
                maxLength={50}
              />
            </div>
          ) : (
            <button className="btn-add-inline" onClick={() => setAdding(true)}>
              + 새 할 일
            </button>
          )}

          {loading && <div className="empty-msg">불러오는 중...</div>}

          {grouped.map(([date, items]) => (
            <div key={date}>
              <div className="date-sep">{formatDateLabel(date)}</div>
              {items.map((todo) => (
                <div key={todo.id} className={`todo-item status-${todo.status}`}>
                  <button className="status-btn" onClick={() => toggleStatus(todo)}>
                    {STATUS_ICON[todo.status]}
                  </button>
                  <span className="todo-title">{todo.title}</span>
                  <button className="btn-delete" onClick={() => deleteTodo(todo.id)}>×</button>
                </div>
              ))}
            </div>
          ))}
        </div>
      )}

    </div>
  )
}
