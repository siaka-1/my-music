import { useEffect, useRef, useState } from 'react'
import { generateMusic } from './musicApi'
import './App.css'

const genres = ['Afrobeat', 'Amapiano', 'Afropop', 'Highlife', 'R&B', 'Dancehall']
const moods = ['Joyeux', 'Émouvant', 'Romantique', 'Énergique', 'Mélancolique']

const demoLyrics = (prompt, genre) => [
  ['Couplet', `Sous les étoiles, on danse pour demain,\n${prompt || 'Chaque rêve devient une mélodie.'}\nLes tambours parlent, nos cœurs se répondent,\nLe soleil africain éclaire les profondeurs.`],
  ['Pré-refrain', `La route est longue, mais ensemble on avance,\nOn porte nos histoires, on transforme les silences.`],
  ['Refrain', `Danse avec moi, jusqu’à l’aube,\nFais vibrer la ville, fais tourner le globe,\nAfrope, rythme, âme et lumière,\n${genre} pour écrire notre histoire.`],
]

function Icon({ name, size = 20 }) {
  const paths = {
    spark: <><path d="M12 2l1.6 5.4L19 9l-5.4 1.6L12 16l-1.6-5.4L5 9l5.4-1.6L12 2z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8L19 15z" /></>,
    play: <path d="M8 5v14l11-7z" />,
    pause: <><path d="M7 5h4v14H7z" /><path d="M13 5h4v14h-4z" /></>,
    download: <><path d="M12 3v12" /><path d="M7 10l5 5 5-5" /><path d="M5 21h14" /></>,
    music: <><path d="M9 18V5l10-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="16" cy="16" r="3" /></>,
    arrow: <><path d="M5 12h14" /><path d="M13 6l6 6-6 6" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function App() {
  const [prompt, setPrompt] = useState('')
  const [genre, setGenre] = useState('Afrobeat')
  const [mood, setMood] = useState('Joyeux')
  const [language, setLanguage] = useState('Français')
  const [duration, setDuration] = useState('3 min')
  const [generating, setGenerating] = useState(false)
  const [progress, setProgress] = useState(0)
  const [track, setTrack] = useState(null)
  const [playing, setPlaying] = useState(false)
  const timerRef = useRef(null)

  useEffect(() => () => clearInterval(timerRef.current), [])

  async function generateTrack(event) {
    event.preventDefault()
    setGenerating(true)
    setTrack(null)
    setProgress(8)

    let value = 8
    timerRef.current = setInterval(() => {
      value = Math.min(value + Math.ceil(Math.random() * 9), 96)
      setProgress(value)
    }, 280)

    let generatedTrack = null
    try {
      generatedTrack = await generateMusic({ prompt, genre, mood, language, duration })
    } catch (error) {
      console.error(error)
    }
    await new Promise((resolve) => setTimeout(resolve, 2600))
    clearInterval(timerRef.current)
    setProgress(100)
    setTrack(generatedTrack || {
      title: prompt.trim() ? prompt.trim().slice(0, 42) : 'Rayons de demain',
      genre,
      mood,
      language,
      duration,
      lyrics: demoLyrics(prompt, genre),
    })
    setGenerating(false)
  }

  return (
    <main>
      <nav className="nav">
        <a className="brand" href="#" aria-label="My-Music accueil">
          <span className="brand-mark"><span /></span>
          <span>my-music</span>
        </a>
        <div className="nav-actions">
          <a href="#studio">Studio</a>
          <button className="avatar" type="button" aria-label="Profil">S</button>
        </div>
      </nav>

      <section className="hero-section">
        <div className="hero-copy">
          <div className="eyebrow"><Icon name="spark" size={16} /> Musique créée avec IA</div>
          <h1>Transformez vos idées<br />en <em>mélodies uniques.</em></h1>
          <p>Composez une chanson qui vous ressemble, portée par les sons vibrants de l’Afrique.</p>
        </div>

        <form className="generator" id="studio" onSubmit={generateTrack}>
          <div className="prompt-heading">
            <div>
              <span className="step">01</span>
              <h2>Votre histoire</h2>
            </div>
            <span className="language-badge">{language}</span>
          </div>

          <label className="prompt-box">
            <textarea
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              placeholder="Décrivez votre chanson : thème, histoire, énergie..."
              maxLength={280}
            />
            <span>{prompt.length}/280</span>
          </label>

          <div className="options">
            <label>
              <span>Style musical</span>
              <select value={genre} onChange={(event) => setGenre(event.target.value)}>
                {genres.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>
              <span>Ambiance</span>
              <select value={mood} onChange={(event) => setMood(event.target.value)}>
                {moods.map((item) => <option key={item}>{item}</option>)}
              </select>
            </label>
            <label>
              <span>Langue</span>
              <select value={language} onChange={(event) => setLanguage(event.target.value)}>
                <option>Français</option>
                <option>Anglais</option>
                <option>Wolof</option>
                <option>Bambara</option>
                <option>Swaheli</option>
              </select>
            </label>
            <label>
              <span>Durée</span>
              <select value={duration} onChange={(event) => setDuration(event.target.value)}>
                <option>2 min</option>
                <option>3 min</option>
                <option>4 min</option>
              </select>
            </label>
          </div>

          <button className="generate-button" type="submit" disabled={generating}>
            {generating ? (
              <><span className="spinner" /> Création en cours… {progress}%</>
            ) : (
              <>Créer ma chanson <Icon name="arrow" /></>
            )}
          </button>
        </form>
      </section>

      {track && (
        <section className="track-section" aria-live="polite">
          <div className="track-art">
            <span className="art-ring ring-one" />
            <span className="art-ring ring-two" />
            <Icon name="music" size={44} />
          </div>
          <div className="track-content">
            <div className="track-meta">
              <span>Votre création</span>
              <button type="button" aria-label={playing ? 'Mettre en pause' : 'Lire'} onClick={() => setPlaying(!playing)}>
                <Icon name={playing ? 'pause' : 'play'} size={18} />
              </button>
            </div>
            <h2>{track.title}</h2>
            <div className="track-tags">
              <span>{track.genre}</span><span>{track.mood}</span><span>{track.language}</span>
            </div>
            <div className="waveform" aria-label="Visualisation audio">
              {[28, 44, 21, 58, 36, 72, 48, 84, 62, 38, 68, 88, 54, 76, 42, 64, 34, 58, 24, 48, 30, 40, 18, 32].map((height, index) => (
                <i key={index} style={{ height: `${height}%`, animationDelay: `${index * 35}ms` }} className={playing ? 'active' : ''} />
              ))}
            </div>
          </div>
          <div className="lyrics">
            {track.lyrics.map(([label, text]) => (
              <div key={label}><strong>{label}</strong><p>{text}</p></div>
            ))}
            <button type="button" className="download-button"><Icon name="download" size={17} /> Télécharger</button>
          </div>
        </section>
      )}
    </main>
  )
}

export default App
