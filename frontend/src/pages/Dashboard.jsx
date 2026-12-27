import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ArrowRight, CalendarDays, ClipboardList, HeartPulse } from 'lucide-react'
import { useAuth } from '../context/useAuth'
import { api } from '../services/api'

const DISCLAIMER = 'This platform is designed for educational and research purposes. Predictions are based on machine learning classification and are not a medical diagnosis. Always consult a qualified healthcare professional.'

export default function Dashboard() {
  const { token, user } = useAuth()
  const [summary, setSummary] = useState(null)
  const [activity, setActivity] = useState([])
  const [error, setError] = useState('')
  useEffect(() => {
    Promise.all([
      api.get('/api/dashboard/summary', { headers: { Authorization: `Bearer ${token}` } }),
      api.get('/api/dashboard/activity', { headers: { Authorization: `Bearer ${token}` } }),
    ]).then(([summaryResponse, activityResponse]) => {
      setSummary(summaryResponse.data)
      setActivity(Array.isArray(activityResponse.data) ? activityResponse.data : [])
    }).catch((requestError) => setError(requestError.message))
  }, [token])

  return (
    <Layout>
      <PageHero
        eyebrow="YOUR PRIVATE SPACE"
        title={`Welcome${user?.name ? `, ${user.name.split(' ')[0]}` : ' back'}.`}
        intro="Review your previous research classifications and account information. These records are not medical advice."
      />
      <section className="section dashboard-content">
        {error && <div className="alert alert-error">{error}</div>}
        <div className="dashboard-stats">
          <Metric icon={<ClipboardList size={20} />} title="Assessments" value={summary?.totalAssessments ?? '—'} />
          <Metric icon={<HeartPulse size={20} />} title="Latest classification" value={summary?.latestPrediction == null ? '—' : `Class ${summary.latestPrediction.predictedClass}`} />
          <Metric icon={<CalendarDays size={20} />} title="Last submitted" value={summary?.latestPrediction?.createdAt ? new Date(summary.latestPrediction.createdAt).toLocaleDateString() : '—'} />
        </div>
        <div className="dashboard-grid">
          <div className="chart-card">
            <div className="card-heading">
              <div><span className="eyebrow">YOUR ACTIVITY</span><h2>Assessment history</h2></div>
              <Link to="/history" className="text-link">View all <ArrowRight size={14} /></Link>
            </div>
            {activity.length ? (
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height={260}>
                  <LineChart data={activity}>
                    <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#e8edf2" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} />
                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip />
                    <Line type="monotone" dataKey="count" stroke="#1e7391" strokeWidth={3} dot={{ fill: '#1e7391', r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : <EmptyState title="No activity yet" text="Your assessment activity will appear here after you complete a prediction." />}
          </div>
          <div className="dashboard-aside">
            <div className="chart-card latest-card">
              <span className="eyebrow">LATEST RESULT</span>
              <h2>{summary?.latestPrediction ? `Class ${summary.latestPrediction.predictedClass}` : 'No result yet'}</h2>
              <p>{summary?.latestPrediction ? new Date(summary.latestPrediction.createdAt).toLocaleString() : 'Your completed assessments will appear here.'}</p>
              {summary?.latestPrediction && <Link className="text-link" to={`/history/${summary.latestPrediction.id}`}>Review details <ArrowRight size={14} /></Link>}
            </div>
            <div className="chart-card">
              <span className="eyebrow">NEXT STEP</span>
              <h3>Keep the context in mind</h3>
              <p>Machine-learning results are not a diagnosis. Share your health concerns with a qualified professional.</p>
              <Link className="text-link" to="/predict">New assessment <ArrowRight size={14} /></Link>
            </div>
          </div>
        </div>
        {summary?.latestPrediction && (
          <div className="chart-card health-readings">
            <span className="eyebrow">LATEST SUBMITTED READINGS</span>
            <h2>Measurements on your latest assessment</h2>
            <div className="result-readings">
              <div><dt>Age</dt><dd>{summary.latestPrediction.age} years</dd></div>
              <div><dt>Height</dt><dd>{summary.latestPrediction.height} cm</dd></div>
              <div><dt>Weight</dt><dd>{summary.latestPrediction.weight} kg</dd></div>
              <div><dt>Blood pressure</dt><dd>{summary.latestPrediction.ap_hi}/{summary.latestPrediction.ap_lo} mmHg</dd></div>
            </div>
          </div>
        )}
        <Disclaimer />
      </section>
    </Layout>
  )
}

function Layout({ children }) {
  return <><Header /><main>{children}</main><Footer /></>
}

function Header() {
  const { user } = useAuth()
  return <header className="site-header"><div className="header-inner"><Link className="brand" to="/"><span className="brand-mark"><HeartPulse size={22} /></span><span>Cardio<span>Care</span></span></Link><nav className="main-nav"><Link to="/about">About</Link><Link to="/diseases">CVD Diseases</Link><Link to="/symptoms">Symptoms</Link><Link to="/lifestyle">Lifestyle</Link><Link className="active" to="/dashboard">Dashboard</Link>{user?.role === 'ADMIN' && <Link to="/admin">Admin</Link>}</nav><Link className="profile-link" to="/profile">{user?.name || 'My account'}</Link></div></header>
}

function Footer() {
  return <footer className="site-footer"><div className="footer-bottom"><span>CardioCare</span><span>For educational and research purposes only.</span></div></footer>
}

function PageHero({ eyebrow, title, intro }) {
  return <section className="page-hero"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{intro}</p></section>
}

function Metric({ icon, title, value }) {
  return <div className="metric-card"><span className="metric-icon">{icon}</span><div><span>{title}</span><b>{value}</b></div></div>
}

function EmptyState({ title, text }) {
  return <div className="empty-state"><span className="empty-icon"><ClipboardList size={23} /></span><b>{title}</b><p>{text}</p></div>
}

function Disclaimer() {
  return <div className="disclaimer"><HeartPulse size={19} /><p><b>Important information</b><br />{DISCLAIMER}</p></div>
}
