import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Link, NavLink, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import {
  Activity, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown,
  CircleHelp, ClipboardList, HeartPulse, Menu, ShieldCheck, Stethoscope,
  X,
} from 'lucide-react'
import { AuthProvider } from './context/AuthContext.jsx'
import { useAuth } from './context/useAuth'
import { ProtectedRoute } from './components/ProtectedRoute'
import { api } from './services/api'
import './App.css'

const Dashboard = lazy(() => import('./pages/Dashboard.jsx'))
const DISCLAIMER = 'This platform is designed for educational and research purposes. Predictions are based on machine learning classification and are not a medical diagnosis. Always consult a qualified healthcare professional.'
const COPYRIGHT_YEAR = new Date().getFullYear()

const navItems = [
  ['About', '/about'],
  ['CVD Diseases', '/diseases'],
  ['Symptoms', '/symptoms'],
  ['Lifestyle', '/lifestyle'],
]

function Header() {
  const { user, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  return (
    <>
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" to="/" aria-label="CardioCare home">
          <span className="brand-mark"><HeartPulse size={22} strokeWidth={2.2} /></span>
          <span>Cardio<span>Care</span></span>
        </Link>
        <button className="mobile-menu-button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
        <nav className={menuOpen ? 'main-nav is-open' : 'main-nav'} aria-label="Main navigation">
          {navItems.map(([label, path]) => <NavLink key={path} to={path} onClick={() => setMenuOpen(false)}>{label}</NavLink>)}
          {user && <NavLink to="/dashboard" onClick={() => setMenuOpen(false)}>Dashboard</NavLink>}
          {user?.role === 'ADMIN' && <NavLink to="/admin" onClick={() => setMenuOpen(false)}>Admin</NavLink>}
        </nav>
        <div className="header-actions">
          {user ? (
            <>
              <Link className="profile-link" to="/profile">{user.name || 'My account'}</Link>
              <button className="button button-small button-outline" onClick={() => logout().catch((error) => window.alert(`Signed out locally, but the server did not confirm logout: ${error.message}`))}>Sign out</button>
            </>
          ) : (
            <>
              <Link className="login-link" to="/login">Log in</Link>
              <Link className="button button-small" to="/signup">Create account <ArrowRight size={15} /></Link>
            </>
          )}
        </div>
      </div>
    </header>
    </>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand">
          <Link className="brand brand-light" to="/"><span className="brand-mark"><HeartPulse size={22} /></span><span>Cardio<span>Care</span></span></Link>
          <p>Understand your heart health with clear, research-focused information.</p>
        </div>
        <div><h3>Explore</h3><Link to="/diseases">CVD diseases</Link><Link to="/symptoms">Warning signs</Link><Link to="/lifestyle">Healthy living</Link><Link to="/contact">Contact</Link></div>
        <div><h3>Account</h3><Link to="/predict">CVD prediction</Link><Link to="/dashboard">Dashboard</Link><Link to="/profile">Profile</Link></div>
        <div className="footer-emergency"><span className="emergency-icon"><CircleHelp size={18} /></span><h3>Need urgent help?</h3><p>If you think you may be having a medical emergency, contact your local emergency services now.</p></div>
      </div>
      <div className="footer-bottom"><span>© {COPYRIGHT_YEAR} CardioCare</span><span>For educational and research purposes only.</span></div>
    </footer>
  )
}

function Layout({ children }) {
  return <><Header /><main>{children}</main><Footer /></>
}

function HeartArtwork() {
  return (
    <div className="heart-art" aria-hidden="true">
      <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
      <div className="art-heart"><HeartPulse size={112} strokeWidth={1.15} /></div>
      <div className="art-chip chip-top"><span className="pulse-dot" /> Heart health<br /><b>starts with you</b></div>
      <div className="art-chip chip-bottom"><Activity size={19} /><span>Care with<br /><b>confidence</b></span></div>
      <svg className="ecg-line" viewBox="0 0 520 120" preserveAspectRatio="none"><path d="M0 60h110l22-1 14-1 11 3 13-1 10-3 10 1 14-2 13 3 13-4 10 1 12 4 12-3 12-4 9 2 14 2 11-2 10 1 12 2 10-3 11-1 9 2 13-2 15 1 13 3 11-2 11 1 12-1 15 1h72" /></svg>
    </div>
  )
}

function Home() {
  return (
    <Layout>
      <section className="hero">
        <div className="hero-inner">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-rule" /> HEART HEALTH, MADE CLEAR</div>
            <h1>Make heart health<br />part of <span>your story.</span></h1>
            <p className="hero-description">Learn about cardiovascular health and explore a research-based classification tool designed to support informed conversations with your care team.</p>
            <div className="hero-actions"><Link className="button" to="/predict">Check heart health <ArrowRight size={17} /></Link><Link className="button button-quiet" to="/diseases">Explore diseases <ArrowUpRight size={16} /></Link></div>
            <div className="hero-note"><ShieldCheck size={16} /> Private account · Educational use · Not a diagnosis</div>
          </div>
          <HeartArtwork />
        </div>
        <div className="hero-stats">
          <div><span className="stat-icon"><HeartPulse size={19} /></span><p><b>Heart-first education</b><span>Know what to look out for</span></p></div>
          <div><span className="stat-icon"><Stethoscope size={19} /></span><p><b>Research-based tools</b><span>Understand the model's limits</span></p></div>
          <div><span className="stat-icon"><ShieldCheck size={19} /></span><p><b>Your health, respected</b><span>Secure, personal access</span></p></div>
        </div>
      </section>

      <section className="section section-services">
        <SectionHeading eyebrow="HOW WE CAN HELP" title={<>A clearer path to <span>heart health.</span></>} text="Explore useful resources and tools to help you take the next step in understanding cardiovascular disease." />
        <div className="service-grid">
          {[
            [HeartPulse, 'CVD prediction', 'Explore a research model’s classification using your health measurements.', '/predict', '01'],
            [Stethoscope, 'Understand CVD', 'Learn about common cardiovascular conditions and their risk factors.', '/diseases', '02'],
            [Activity, 'Notice symptoms', 'Know common warning signs and when to seek urgent medical care.', '/symptoms', '03'],
            [ShieldCheck, 'Healthy habits', 'Find practical, evidence-informed ways to support your heart.', '/lifestyle', '04'],
            [ClipboardList, 'Track your history', 'Review your past assessments and personal health information.', '/dashboard', '05'],
          ].map(([Icon, title, text, href, number]) => <Link className="service-card" to={href} key={title}><span className="service-number">{number}</span><span className="service-icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p><span className="card-link">Explore <ArrowRight size={15} /></span></Link>)}
        </div>
      </section>

      <section className="section about-band">
        <div className="about-visual"><div className="about-circle"><HeartPulse size={82} strokeWidth={1.1} /></div><span className="about-caption"><span className="pulse-dot" /> YOUR HEART, YOUR HEALTH</span></div>
        <div className="about-copy"><div className="eyebrow">ABOUT CARDIOVASCULAR HEALTH</div><h2>Small steps can make<br />a <span>meaningful difference.</span></h2><p>Cardiovascular diseases affect the heart and blood vessels. Understanding risk factors, recognizing warning signs, and talking with a healthcare professional can help you make informed choices about your wellbeing.</p><Link className="text-link" to="/about">Learn about heart health <ArrowRight size={16} /></Link></div>
      </section>

      <section className="section warning-section">
        <div className="warning-heading"><div><div className="eyebrow">KNOW THE WARNING SIGNS</div><h2>When every minute <span>matters.</span></h2></div><Link className="text-link" to="/symptoms">See common symptoms <ArrowRight size={16} /></Link></div>
        <div className="warning-grid">{[['Chest discomfort', 'Pressure, squeezing, fullness, or pain in the chest.'], ['Shortness of breath', 'Breathing difficulty, with or without chest discomfort.'], ['Sudden weakness', 'Weakness or numbness, especially on one side of the body.']].map(([title, copy]) => <div className="warning-card" key={title}><span className="warning-mark"><Activity size={18} /></span><div><b>{title}</b><p>{copy}</p></div></div>)}</div>
        <div className="emergency-banner"><span><CircleHelp size={19} /></span><p><b>These can be signs of an emergency.</b> Contact your local emergency number immediately if you or someone nearby may be experiencing one.</p><ArrowRight size={18} /></div>
      </section>

      <section className="section lifestyle-cta"><div><div className="eyebrow eyebrow-light">A HEALTHIER TOMORROW</div><h2>Care for your heart,<br />one day at a time.</h2><p>Small, sustainable choices can support cardiovascular health. Get to know the habits that can help.</p><Link className="button button-white" to="/lifestyle">Explore healthy habits <ArrowRight size={16} /></Link></div><div className="lifestyle-art"><div className="lifestyle-ring"><HeartPulse size={87} /></div><span className="floating-dot dot-one" /><span className="floating-dot dot-two" /><span className="floating-dot dot-three" /></div></section>
    </Layout>
  )
}

function SectionHeading({ eyebrow, title, text }) {
  return <div className="section-heading"><div className="eyebrow">{eyebrow}</div><h2>{title}</h2>{text && <p>{text}</p>}</div>
}

const contentPages = {
  '/about': { eyebrow: 'ABOUT CARDIOCARE', title: 'Clear information for more confident conversations.', intro: 'CardioCare brings together educational resources and an experimental machine-learning classification tool to help people explore cardiovascular health.', blocks: [['Our purpose', 'Make cardiovascular health information easier to explore while being transparent about the limitations of machine-learning tools.'], ['A research tool, not a diagnosis', 'The classifier reports a class based on patterns in its training data. It does not diagnose disease, estimate your future risk, or replace professional evaluation.'], ['Talk with a professional', 'Only a qualified healthcare professional can interpret symptoms and measurements in the context of your health history.']] },
  '/diseases': { eyebrow: 'LEARN THE BASICS', title: 'Cardiovascular diseases', intro: 'Cardiovascular disease (CVD) refers to conditions affecting the heart and blood vessels. A clinician can help assess symptoms, risk factors, and treatment options.', blocks: [['Coronary artery disease', 'Narrowing of the heart’s arteries can reduce blood flow to the heart muscle. Chest discomfort can be a warning sign and needs medical attention.'], ['Stroke', 'A stroke occurs when blood flow to part of the brain is interrupted or a blood vessel bleeds. Sudden face drooping, arm weakness, or speech difficulty requires emergency care.'], ['Heart failure and rhythm disorders', 'These conditions can affect how the heart pumps or beats. Symptoms and care vary; seek an individual assessment from a healthcare professional.']] },
  '/symptoms': { eyebrow: 'RECOGNIZE WARNING SIGNS', title: 'Know when to seek help.', intro: 'Symptoms can vary between people and may not always be obvious. If you are concerned about a symptom, contact a healthcare professional.', blocks: [['Possible heart attack symptoms', 'Chest pressure or discomfort, shortness of breath, nausea, cold sweat, or discomfort in the arm, back, neck, jaw, or stomach.'], ['Possible stroke symptoms', 'Sudden face drooping, weakness in an arm, or difficulty speaking. Other sudden vision, balance, or severe headache symptoms may also be urgent.'], ['Call emergency services', 'If you think you or someone nearby may be having a heart attack or stroke, contact your local emergency number immediately. Do not wait for an online assessment.']] },
  '/lifestyle': { eyebrow: 'HEART-HEALTHY LIVING', title: 'Everyday habits that support your heart.', intro: 'Healthy habits can contribute to cardiovascular wellbeing. The right approach depends on your individual health and should be discussed with a professional.', blocks: [['Move in ways that work for you', 'Regular physical activity can support heart health. Ask a clinician what level and type of activity is appropriate for you.'], ['Choose nourishing foods', 'A balanced eating pattern with a variety of fruits, vegetables, whole grains, and other nutritious foods can support overall health.'], ['Avoid tobacco and seek support', 'Avoiding tobacco is beneficial to health. If you smoke, a healthcare professional can help you find evidence-based resources to quit.']] },
}

function InformationPage({ page }) {
  const content = contentPages[page]
  return <Layout><PageHero eyebrow={content.eyebrow} title={content.title} intro={content.intro} /><section className="section information-grid">{content.blocks.map(([title, text], i) => <article className="information-card" key={title}><span className="info-index">0{i + 1}</span><h2>{title}</h2><p>{text}</p></article>)}</section><section className="disclaimer-wrap"><Disclaimer /></section></Layout>
}

function PageHero({ eyebrow, title, intro }) {
  return <section className="page-hero"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{intro}</p></section>
}

function Disclaimer() {
  return <div className="disclaimer"><ShieldCheck size={19} /><p><b>Important information</b><br />{DISCLAIMER}</p></div>
}

const initialForm = { age: '', gender: '', height: '', weight: '', ap_hi: '', ap_lo: '', cholesterol: '', gluc: '', smoke: '', alco: '', active: '' }

function Prediction() {
  const { token } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value })
  async function submit(event) {
    event.preventDefault()
    setError('')
    setResult(null)
    setLoading(true)
    const numericFields = ['age', 'height', 'weight', 'ap_hi', 'ap_lo']
    const payload = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, numericFields.includes(key) ? Number(value) : value]))
    if (payload.ap_hi <= payload.ap_lo) {
      setError('Systolic blood pressure should be higher than diastolic blood pressure.')
      setLoading(false)
      return
    }
    try {
      const response = await api.post('/api/predictions', payload, { headers: { Authorization: `Bearer ${token}` } })
      setResult(response.data)
    } catch (requestError) {
      setError(requestError.message || 'The prediction service is unavailable. No prediction was created.')
    } finally {
      setLoading(false)
    }
  }
  const field = (name, label, type = 'number', extra = {}) => <label className="form-field" key={name}><span>{label} <b>*</b></span><input name={name} type={type} value={form[name]} onChange={change} required {...extra} /></label>
  const select = (name, label, options) => <label className="form-field" key={name}><span>{label} <b>*</b></span><span className="select-wrap"><select name={name} value={form[name]} onChange={change} required><option value="" disabled>Select {label.toLowerCase()}</option>{options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}</select><ChevronDown size={16} /></span></label>
  return <Layout>
    <PageHero eyebrow="RESEARCH CLASSIFICATION TOOL" title="Explore a CVD classification." intro="Enter the measurements requested by the research dataset. This tool classifies a record; it is not a diagnosis or a validated estimate of future disease risk." />
    <section className="prediction-content">
      <form className="prediction-form" onSubmit={submit}>
        <div className="form-heading"><span className="form-heading-icon"><ClipboardList size={20} /></span><div><h2>Health information</h2><p>All fields are required. Use current measurements where possible.</p></div></div>
        <fieldset><legend><span>01</span> Basic details</legend><div className="form-grid">
          {field('age', 'Age (years)', 'number', { min: 1, max: 120, step: 1, placeholder: 'e.g. 45' })}
          {select('gender', 'Gender', [['female', 'Female'], ['male', 'Male']])}
          {field('height', 'Height (cm)', 'number', { min: 50, max: 250, step: 0.1, placeholder: 'e.g. 168' })}
          {field('weight', 'Weight (kg)', 'number', { min: 10, max: 350, step: 0.1, placeholder: 'e.g. 68' })}
        </div></fieldset>
        <fieldset><legend><span>02</span> Medical measurements</legend><div className="form-grid">
          {field('ap_hi', 'Systolic blood pressure', 'number', { min: 50, max: 300, step: 1, placeholder: 'e.g. 120' })}
          {field('ap_lo', 'Diastolic blood pressure', 'number', { min: 30, max: 200, step: 1, placeholder: 'e.g. 80' })}
          {select('cholesterol', 'Cholesterol', [['normal', 'Normal'], ['above_normal', 'Above normal'], ['well_above_normal', 'Well above normal']])}
          {select('gluc', 'Glucose', [['normal', 'Normal'], ['above_normal', 'Above normal'], ['well_above_normal', 'Well above normal']])}
        </div></fieldset>
        <fieldset><legend><span>03</span> Lifestyle</legend><div className="form-grid">
          {select('smoke', 'Do you smoke?', [['no', 'No'], ['yes', 'Yes']])}
          {select('alco', 'Alcohol use', [['no', 'No'], ['yes', 'Yes']])}
          {select('active', 'Physical activity', [['no', 'No'], ['yes', 'Yes']])}
        </div></fieldset>
        <div className="form-actions"><button className="button button-outline" type="button" onClick={() => { setForm(initialForm); setResult(null); setError('') }}>Clear form</button><button className="button" disabled={loading}>{loading ? 'Checking…' : 'Submit prediction'} {loading ? <span className="button-spinner" /> : <ArrowRight size={16} />}</button></div>
      </form>
      <aside className="prediction-side"><div className="side-note"><div className="side-note-icon"><ShieldCheck size={22} /></div><h3>Your information matters</h3><p>Only submit health information when signed in. Do not use this tool for urgent symptoms or treatment decisions.</p><Link to="/privacy" className="text-link">About privacy <ArrowRight size={14} /></Link></div><div className="side-note side-emergency"><div className="side-note-icon"><CircleHelp size={22} /></div><h3>Emergency?</h3><p>Do not wait for a result here. Call your local emergency services if you think you may be experiencing an emergency.</p></div><Disclaimer /></aside>
    </section>
    {(error || result) && <section className="result-section" aria-live="polite">{error && <div className="alert alert-error"><CircleHelp size={19} /><div><b>Prediction could not be completed</b><p>{error}</p></div></div>}{result && <article className="result-card"><div className="result-header"><span className="result-icon"><HeartPulse size={24} /></span><div><div className="eyebrow">MODEL CLASSIFICATION</div><h2>Class {result.predictedClass}</h2></div></div><p>This is the class produced by the research model for the measurements entered. It is not a confirmed diagnosis or validated future-risk estimate.</p><div className="result-meta"><span><CalendarDays size={16} /> {result.createdAt ? new Date(result.createdAt).toLocaleString() : 'Submission date unavailable'}</span><span>Model version: {result.modelVersion || 'Not provided'}</span></div><Disclaimer /></article>}</section>}
  </Layout>
}

function Login({ signup = false }) {
  const navigate = useNavigate()
  const { login, register } = useAuth()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    setBusy(true); setError('')
    const data = Object.fromEntries(new FormData(event.currentTarget))
    try {
      if (signup) await register(data)
      else await login(data)
      navigate('/dashboard')
    } catch (requestError) { setError(requestError.message) } finally { setBusy(false) }
  }
  return <Layout><section className="auth-page"><div className="auth-decoration"><HeartPulse size={78} /><div className="eyebrow eyebrow-light">CARE STARTS WITH KNOWLEDGE</div><h2>A little more understanding can go a long way.</h2></div><div className="auth-panel"><div className="eyebrow">{signup ? 'GET STARTED' : 'WELCOME BACK'}</div><h1>{signup ? 'Create your account' : 'Sign in to CardioCare'}</h1><p>{signup ? 'Your account keeps your personal assessments together.' : 'Sign in to access your private dashboard and history.'}</p><form onSubmit={submit}>{signup && <label className="form-field"><span>Full name <b>*</b></span><input name="name" autoComplete="name" required minLength="2" /></label>}<label className="form-field"><span>Email address <b>*</b></span><input type="email" name="email" autoComplete="email" required /></label><label className="form-field"><span>Password <b>*</b></span><input type="password" name="password" autoComplete={signup ? 'new-password' : 'current-password'} required minLength={signup ? 10 : undefined} /></label>{signup && <p className="field-hint">Use at least 10 characters.</p>}{error && <div className="alert alert-error"><CircleHelp size={18} />{error}</div>}<button className="button auth-submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'} <ArrowRight size={16} /></button></form><p className="auth-switch">{signup ? 'Already have an account?' : 'New to CardioCare?'} <Link to={signup ? '/login' : '/signup'}>{signup ? 'Sign in' : 'Create an account'}</Link></p><p className="auth-disclaimer">Your health information is private. Never share your password.</p></div></section></Layout>
}

function Metric({ icon, title, value }) {
  return <div className="metric-card"><span className="metric-icon">{icon}</span><div><span>{title}</span><b>{value}</b></div></div>
}

function EmptyState({ title, text }) {
  return <div className="empty-state"><span className="empty-icon"><ClipboardList size={23} /></span><b>{title}</b><p>{text}</p></div>
}

function History() {
  const { token } = useAuth()
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  useEffect(() => { api.get('/api/predictions/history', { headers: { Authorization: `Bearer ${token}` } }).then((response) => setItems(response.data.content || response.data)).catch((requestError) => setError(requestError.message)) }, [token])
  async function remove(id) {
    if (!window.confirm('Delete this assessment record? This cannot be undone.')) return
    try { await api.delete(`/api/predictions/${id}`, { headers: { Authorization: `Bearer ${token}` } }); setItems(items.filter((item) => item.id !== id)) } catch (requestError) { setError(requestError.message) }
  }
  return <Layout><PageHero eyebrow="YOUR ASSESSMENTS" title="Prediction history" intro="Review the classifications you have submitted. A result does not establish a diagnosis or indicate that you are free from cardiovascular disease." /><section className="section history-section">{error && <div className="alert alert-error">{error}</div>}{items.length ? <div className="history-list">{items.map((item) => <article key={item.id} className="history-row"><span className="history-icon"><HeartPulse size={20} /></span><div className="history-details"><b>Class {item.predictedClass}</b><span>{new Date(item.createdAt).toLocaleString()} · Model {item.modelVersion || 'unknown'}</span></div><Link className="button button-small button-outline" to={`/history/${item.id}`}>View details</Link><button className="icon-button" aria-label="Delete assessment" onClick={() => remove(item.id)}><X size={17} /></button></article>)}</div> : <EmptyState title="No assessments to show" text="Complete a research classification to see it listed here." />}<Disclaimer /></section></Layout>
}

function PredictionDetails() {
  const { token } = useAuth()
  const { id } = useParams()
  const [item, setItem] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api.get(`/api/predictions/${id}`, { headers: { Authorization: `Bearer ${token}` } }).then((response) => setItem(response.data)).catch((requestError) => setError(requestError.message)) }, [id, token])
  return <Layout><PageHero eyebrow="ASSESSMENT DETAILS" title="Classification record" intro="This record documents a model output and the measurements used for that submission." /><section className="section details-section">{error && <div className="alert alert-error">{error}</div>}{item ? <div className="result-card"><div className="result-header"><span className="result-icon"><HeartPulse size={24} /></span><div><span className="eyebrow">MODEL CLASSIFICATION</span><h2>Class {item.predictedClass}</h2></div></div><p>Classification only; not a medical diagnosis or validated future-risk estimate.</p><div className="result-meta"><span><CalendarDays size={16} /> {new Date(item.createdAt).toLocaleString()}</span><span>Model version: {item.modelVersion || 'Not provided'}</span></div><dl className="result-readings">{[['Age', `${item.age} years`], ['Gender', item.gender], ['Height', `${item.height} cm`], ['Weight', `${item.weight} kg`], ['Blood pressure', `${item.ap_hi}/${item.ap_lo} mmHg`], ['Cholesterol category', item.cholesterol], ['Glucose category', item.gluc], ['Smoking', item.smoke], ['Alcohol use', item.alco], ['Physical activity', item.active]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><p className="guidance-note"><b>Next step:</b> Discuss health concerns and measurements with a qualified healthcare professional. Do not use this classification to make treatment decisions.</p><Disclaimer /></div> : !error && <p>Loading record…</p>}</section></Layout>
}

function Profile() {
  const { token, user, setUser, logout } = useAuth()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { api.get('/api/users/profile', { headers: { Authorization: `Bearer ${token}` } }).then((response) => setProfile(response.data)).catch((requestError) => setError(requestError.message)) }, [token])
  async function save(event) {
    event.preventDefault(); setError(''); setMessage('')
    const values = Object.fromEntries(new FormData(event.currentTarget))
    try { const response = await api.put('/api/users/profile', values, { headers: { Authorization: `Bearer ${token}` } }); setProfile(response.data); setUser({ ...user, name: response.data.name, email: response.data.email }); setMessage('Profile updated.') } catch (requestError) { setError(requestError.message) }
  }
  async function deleteAccount() {
    if (!window.confirm('Permanently delete your CardioCare account and associated assessment records? This cannot be undone.')) return
    setError(''); setMessage('')
    try {
      await api.delete('/api/users/account', { headers: { Authorization: `Bearer ${token}` } })
      await logout({ notifyServer: false })
      navigate('/')
    } catch (requestError) { setError(requestError.message) }
  }
  return <Layout><PageHero eyebrow="ACCOUNT SETTINGS" title="Your profile" intro="Manage the personal information connected to your CardioCare account." /><section className="section profile-section"><form className="profile-card" onSubmit={save}><h2>Personal details</h2>{profile && <><label className="form-field"><span>Name</span><input name="name" defaultValue={profile.name} required /></label><label className="form-field"><span>Email address</span><input name="email" type="email" defaultValue={profile.email} required /></label><label className="form-field"><span>Age (years)</span><input name="age" type="number" min="1" max="120" defaultValue={profile.age || ''} /></label><label className="form-field"><span>Height (cm)</span><input name="height" type="number" min="50" max="250" step="0.1" defaultValue={profile.height || ''} /></label><label className="form-field"><span>Weight (kg)</span><input name="weight" type="number" min="10" max="350" step="0.1" defaultValue={profile.weight || ''} /></label><button className="button">Save changes <Check size={16} /></button><button className="button button-danger" type="button" onClick={deleteAccount}>Delete account</button></>}{message && <p className="success-message">{message}</p>}{error && <div className="alert alert-error">{error}</div>}</form><div className="profile-side"><h3>Account privacy</h3><p>Your health information is personal. Only provide information you are comfortable storing with your account.</p><Link className="text-link" to="/privacy">Learn about privacy <ArrowRight size={14} /></Link></div></section></Layout>
}

function Privacy() {
  return <Layout><PageHero eyebrow="YOUR INFORMATION" title="Privacy and data" intro="CardioCare stores account and assessment information to provide your account history. Avoid entering information you do not want associated with your account." /><section className="section information-grid">{[['Account access', 'Use a unique password and sign out on shared devices. Access to personal endpoints requires authentication.'], ['Assessment history', 'Prediction records are linked to the account that created them and can be deleted from the history page.'], ['Deployment status', 'This app is not yet deployed. Do not enter real health information until a secure production deployment and privacy review are complete.']].map(([title, text], i) => <article className="information-card" key={title}><span className="info-index">0{i + 1}</span><h2>{title}</h2><p>{text}</p></article>)}</section></Layout>
}

function Contact() {
  return <Layout><PageHero eyebrow="CONTACT" title="Questions or feedback?" intro="For medical concerns, speak with a qualified healthcare professional. For emergencies, contact your local emergency service." /><section className="section contact-card"><span className="contact-icon"><CircleHelp size={25} /></span><h2>We’re working on CardioCare.</h2><p>Contact functionality will be configured before public launch. This prototype does not send or store contact messages.</p><Link className="button" to="/">Return home <ArrowRight size={16} /></Link></section></Layout>
}

function Admin() {
  const { token } = useAuth()
  const [users, setUsers] = useState([])
  const [predictions, setPredictions] = useState([])
  const [error, setError] = useState('')
  useEffect(() => { Promise.all([api.get('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }), api.get('/api/admin/predictions', { headers: { Authorization: `Bearer ${token}` } })]).then(([u, p]) => { setUsers(u.data.content || u.data); setPredictions(p.data.content || p.data) }).catch((requestError) => setError(requestError.message)) }, [token])
  return <Layout><PageHero eyebrow="ADMINISTRATION" title="Admin dashboard" intro="Administrative access is restricted to users with the ADMIN role." /><section className="section dashboard-content">{error && <div className="alert alert-error">{error}</div>}<div className="dashboard-stats"><Metric icon={<ClipboardList size={20} />} title="Registered users" value={users.length || '—'} /><Metric icon={<HeartPulse size={20} />} title="Assessments" value={predictions.length || '—'} /></div><div className="chart-card"><h2>Recent predictions</h2>{predictions.length ? predictions.slice(0, 10).map((record) => <div className="history-row" key={record.id}><span>{record.userEmail}</span><span>Class {record.predictedClass}</span><span>{new Date(record.createdAt).toLocaleString()}</span></div>) : <EmptyState title="No records available" text="Records are shown only to authorized administrators." />}</div></section></Layout>
}

function ContactRoute() {
  return <Routes><Route path="/" element={<Home />} /><Route path="/about" element={<InformationPage page="/about" />} /><Route path="/diseases" element={<InformationPage page="/diseases" />} /><Route path="/symptoms" element={<InformationPage page="/symptoms" />} /><Route path="/lifestyle" element={<InformationPage page="/lifestyle" />} /><Route path="/contact" element={<Contact />} /><Route path="/privacy" element={<Privacy />} /><Route path="/login" element={<Login />} /><Route path="/signup" element={<Login signup />} /><Route path="/predict" element={<ProtectedRoute><Prediction /></ProtectedRoute>} /><Route path="/dashboard" element={<ProtectedRoute><Suspense fallback={<div className="route-loading">Loading dashboard…</div>}><Dashboard /></Suspense></ProtectedRoute>} /><Route path="/history" element={<ProtectedRoute><History /></ProtectedRoute>} /><Route path="/history/:id" element={<ProtectedRoute><PredictionDetails /></ProtectedRoute>} /><Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} /><Route path="/admin" element={<ProtectedRoute role="ADMIN"><Admin /></ProtectedRoute>} /><Route path="*" element={<Layout><PageHero eyebrow="PAGE NOT FOUND" title="We couldn’t find that page." intro="Try returning to the CardioCare home page." /><div className="section"><Link className="button" to="/">Go home <ArrowRight size={16} /></Link></div></Layout>} /></Routes>
}

export default function App() {
  return <BrowserRouter><AuthProvider><ContactRoute /></AuthProvider></BrowserRouter>
}
