import { useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  Calendar,
  CheckSquare,
  Clock3,
  Plus,
  Trash2,
  Home,
  Settings,
  User,
} from 'lucide-react'
import {
  Bar,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  BarChart,
} from 'recharts'
import heroImage from './assets/study-hero.svg'

type Session = { day: string; hours: number }
type Task = { id: number; text: string; done: boolean }
type StoredSession = { id: number; durationMin: number; createdAt: string }

const weekData: Session[] = [
  { day: 'Mon', hours: 2.5 },
  { day: 'Tue', hours: 1.8 },
  { day: 'Wed', hours: 3.2 },
  { day: 'Thu', hours: 2.1 },
  { day: 'Fri', hours: 2.9 },
  { day: 'Sat', hours: 1.5 },
  { day: 'Sun', hours: 2.2 },
]

const initialTasks: Task[] = [
  { id: 1, text: 'React revision - hooks', done: false },
  { id: 2, text: 'Math practice set 3', done: true },
  { id: 3, text: 'Python DSA exercises', done: false },
]

const subjects = ['Python', 'React', 'Mathematics', 'ML', 'Cyber Security']
const TIMER_DEFAULT_SECONDS = 25 * 60
const TASKS_KEY = 'studyflow_tasks'
const THEME_KEY = 'studyflow_dark_mode'
const SESSIONS_KEY = 'studyflow_sessions'

const tabs = [
  { key: 'dashboard', label: 'Dashboard', icon: Home },
  { key: 'analytics', label: 'Analytics', icon: BarChart3 },
  { key: 'calendar', label: 'Calendar', icon: Calendar },
  { key: 'tasks', label: 'Tasks', icon: CheckSquare },
  { key: 'settings', label: 'Settings', icon: Settings },
  { key: 'profile', label: 'Profile', icon: User },
] as const

type Tab = (typeof tabs)[number]['key']

function App() {
  const [tab, setTab] = useState<Tab>('dashboard')
  const [darkMode, setDarkMode] = useState(() => {
    const raw = localStorage.getItem(THEME_KEY)
    return raw === 'true'
  })
  const [tasks, setTasks] = useState<Task[]>(() => {
    const raw = localStorage.getItem(TASKS_KEY)
    if (!raw) return initialTasks
    try {
      return JSON.parse(raw) as Task[]
    } catch {
      return initialTasks
    }
  })
  const [sessions, setSessions] = useState<StoredSession[]>(() => {
    const raw = localStorage.getItem(SESSIONS_KEY)
    if (!raw) return []
    try {
      return JSON.parse(raw) as StoredSession[]
    } catch {
      return []
    }
  })
  const [newTask, setNewTask] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(TIMER_DEFAULT_SECONDS)
  const [running, setRunning] = useState(false)

  const totalHours = useMemo(() => {
    const weekly = weekData.reduce((sum, item) => sum + item.hours, 0)
    const tracked = sessions.reduce((sum, item) => sum + item.durationMin / 60, 0)
    return weekly + tracked
  }, [sessions])
  const completedTasks = tasks.filter((item) => item.done).length
  const minutes = Math.floor(secondsLeft / 60)
  const seconds = secondsLeft % 60

  useEffect(() => {
    localStorage.setItem(THEME_KEY, String(darkMode))
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions))
  }, [sessions])

  useEffect(() => {
    if (!running) return
    const interval = window.setInterval(() => {
      setSecondsLeft((previous) => {
        if (previous <= 1) {
          window.clearInterval(interval)
          setRunning(false)
          setSessions((old) => [
            {
              id: Date.now(),
              durationMin: 25,
              createdAt: new Date().toISOString(),
            },
            ...old,
          ])
          return TIMER_DEFAULT_SECONDS
        }
        return previous - 1
      })
    }, 1000)

    return () => window.clearInterval(interval)
  }, [running])

  const toggleTask = (id: number) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    )
  }

  const addTask = () => {
    const value = newTask.trim()
    if (!value) return
    setTasks((old) => [{ id: Date.now(), text: value, done: false }, ...old])
    setNewTask('')
  }

  const deleteTask = (id: number) => {
    setTasks((old) => old.filter((item) => item.id !== id))
  }

  return (
    <div className={darkMode ? 'app dark' : 'app'}>
      <aside className="sidebar">
        <h1>StudyFlow</h1>
        {tabs.map((item) => (
          <button
            key={item.key}
            className={tab === item.key ? 'nav active' : 'nav'}
            onClick={() => setTab(item.key)}
          >
            <item.icon size={16} />
            {item.label}
          </button>
        ))}
      </aside>

      <main className="content">
        <header className="topbar">
          <p>Simple local study tracker</p>
          <button onClick={() => setDarkMode((v) => !v)}>
            {darkMode ? 'Light' : 'Dark'} Mode
          </button>
        </header>

        {tab === 'dashboard' && (
          <section className="grid">
            <div className="panel hero wide">
              <div>
                <p className="badge">Focus Smart</p>
                <h2>Build your best study routine with StudyFlow</h2>
                <p className="subText">
                  Track sessions, monitor progress, and stay consistent every day.
                </p>
                <div className="chips">
                  {subjects.map((subject) => (
                    <span key={subject}>{subject}</span>
                  ))}
                </div>
              </div>
              <img src={heroImage} alt="Study dashboard illustration" />
            </div>
            <Card title="Total Study Hours" value={`${totalHours.toFixed(1)}h`} />
            <Card title="Daily Goal Progress" value="78%" />
            <Card title="Current Streak" value="6 days" />
            <Card title="Productivity Score" value="8.2 / 10" />
            <div className="panel wide">
              <h3>Weekly Hours</h3>
              <div className="chartWrap">
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={weekData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="hours" fill="#4f46e5" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="panel">
              <h3>Quick Study Timer</h3>
              <p className="timer">
                <Clock3 size={18} />
                {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
              </p>
              <p className="subText">{running ? 'Session running now' : 'Ready to start a focus block'}</p>
              <div className="actions">
                <button onClick={() => setRunning((v) => !v)}>
                  {running ? 'Pause' : 'Start'}
                </button>
                <button
                  onClick={() => {
                    setRunning(false)
                    setSecondsLeft(TIMER_DEFAULT_SECONDS)
                  }}
                >
                  Reset
                </button>
              </div>
            </div>
            <div className="panel">
              <h3>Motivation</h3>
              <p className="quote">
                "Small daily improvements are the key to long-term success."
              </p>
            </div>
          </section>
        )}

        {tab === 'analytics' && (
          <section className="panel">
            <h2>Analytics</h2>
            <p>Total completed local sessions: {sessions.length}</p>
            <p className="subText">All data is saved only in your browser localStorage.</p>
          </section>
        )}

        {tab === 'calendar' && (
          <section className="panel">
            <h2>Calendar</h2>
            <p>Heatmap placeholder: M T W T F S S - study days tracked locally.</p>
          </section>
        )}

        {tab === 'tasks' && (
          <section className="panel">
            <h2>Tasks</h2>
            <p>
              Completed: {completedTasks}/{tasks.length}
            </p>
            <div className="taskComposer">
              <input
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                placeholder="Add a new study task..."
              />
              <button onClick={addTask} aria-label="add task">
                <Plus size={16} />
              </button>
            </div>
            <div className="taskList">
              {tasks.map((item) => (
                <div key={item.id} className="taskRow">
                  <label>
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleTask(item.id)}
                    />
                    <span>{item.text}</span>
                  </label>
                  <button onClick={() => deleteTask(item.id)} className="iconBtn">
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {tab === 'settings' && (
          <section className="panel">
            <h2>Settings</h2>
            <p>Firebase config placeholder (add your keys in `.env` when needed).</p>
          </section>
        )}

        {tab === 'profile' && (
          <section className="panel">
            <h2>Profile</h2>
            <p>Student profile, goals and streak badges can be managed here.</p>
          </section>
        )}
      </main>
    </div>
  )
}

function Card({ title, value }: { title: string; value: string }) {
  return (
    <div className="panel">
      <p>{title}</p>
      <h2>{value}</h2>
    </div>
  )
}

export default App
