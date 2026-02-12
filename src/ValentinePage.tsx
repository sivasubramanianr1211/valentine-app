import React, { useState, useRef, useEffect, useCallback } from 'react'

// ================================================================
// HOW TO ADD YOUR CONTENT:
//
// PHOTOS: Drop your couple photos into  public/valentine/
//   Name them: photo1.jpg, photo2.jpg, photo3.jpg, photo4.jpg, photo5.jpg
//   (add more entries to PHOTOS array below if you have more)
//
// SONG:   Drop your favourite song into  public/valentine/
//   Name it: song.mp3
//
// NAMES:  Change HER_NAME / CAPTION below to personalise the text
// ================================================================

const HER_NAME = 'My Love'           // ← change to her name
const LOVE_CAPTION = 'You make every single day feel like Valentine\'s Day ✨'

const PHOTOS = [
  '/valentine/Photo1.jpg',
  '/valentine/Photo2.jpg',
  '/valentine/Photo3.jpg',
  '/valentine/Photo4.jpg',
  '/valentine/Photo5.jpg',
]

const SONG_PATH = '/valentine/song.mp3'

// ---------------------------------------------------------------

interface FloatingHeart {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  emoji: string
}

const HEART_EMOJIS = ['❤️', '💕', '💖', '💗', '💝', '💓', '🌹', '✨']

const makeHearts = (count: number): FloatingHeart[] =>
  Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: Math.random() * 22 + 14,
    duration: Math.random() * 10 + 8,
    delay: Math.random() * 10,
    emoji: HEART_EMOJIS[Math.floor(Math.random() * HEART_EMOJIS.length)],
  }))

const NO_LABELS = [
  'No 🙈',
  'Still No 😅',
  'Nope! 🏃',
  'Never! 😜',
  "Can't catch me! 💨",
  'Try again! 😂',
  'Haha no! 🤣',
  'Keep trying 😏',
]

// ---------------------------------------------------------------

const ValentinePage: React.FC = () => {
  const [scene, setScene] = useState<'question' | 'yes'>('question')
  const [photoIdx, setPhotoIdx] = useState(0)
  const [_fading, setFading] = useState(false)
  const [noClicks, setNoClicks] = useState(0)
  const [noStyle, setNoStyle] = useState<React.CSSProperties>({})
  const [noVisible, setNoVisible] = useState(true)
  const [noFading, setNoFading] = useState(false)
  const [hearts] = useState(() => makeHearts(22))
  const [audioPlaying, setAudioPlaying] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)

  const audioRef = useRef<HTMLAudioElement>(null)
  const noCountRef = useRef(0)
  const isFleeingRef = useRef(false)

  // Auto-advance photos
  useEffect(() => {
    if (scene !== 'yes') return
    const id = setInterval(() => {
      setPhotoIdx(p => (p + 1) % PHOTOS.length)
    }, 800)
    return () => clearInterval(id)
  }, [scene])

  const handleYes = () => {
    setScene('yes')
    setShowConfetti(true)
    setTimeout(() => setShowConfetti(false), 3500)
    if (audioRef.current) {
      const audio = audioRef.current
      audio.volume = 0.6
      const seek = () => {
        audio.currentTime = 8
        audio.play().then(() => setAudioPlaying(true)).catch(() => setAudioPlaying(false))
      }
      if (audio.readyState >= 1) {
        seek()
      } else {
        audio.addEventListener('loadedmetadata', seek, { once: true })
        audio.load()
      }
    }
  }

  const moveNo = useCallback(() => {
    if (isFleeingRef.current) return
    noCountRef.current += 1
    setNoClicks(noCountRef.current)
    const vw = window.innerWidth
    const vh = window.innerHeight
    const btnW = 140
    const btnH = 52
    const randPos = () => ({
      top: Math.random() * (vh - btnH - 40) + 20,
      left: Math.random() * (vw - btnW - 40) + 20,
    })
    setNoStyle({ position: 'fixed', ...randPos(), zIndex: 200 })
    if (noCountRef.current >= NO_LABELS.length) {
      isFleeingRef.current = true
      let moves = 0
      const flee = setInterval(() => {
        setNoStyle({ position: 'fixed', ...randPos(), zIndex: 200 })
        moves++
        if (moves >= 5) {
          clearInterval(flee)
          setNoFading(true)
          setTimeout(() => setNoVisible(false), 600)
        }
      }, 150)
    }
  }, [])

  const goTo = (idx: number) => {
    setFading(true)
    setTimeout(() => {
      setPhotoIdx(idx)
      setFading(false)
    }, 300)
  }

  const toggleAudio = () => {
    if (!audioRef.current) return
    if (audioPlaying) {
      audioRef.current.pause()
      setAudioPlaying(false)
    } else {
      audioRef.current.play().then(() => setAudioPlaying(true)).catch(() => {})
    }
  }

  return (
    <>
      {/* ── Global styles ── */}
      <style>{`
        @keyframes floatUp {
          0%   { transform: translateY(110vh) scale(0.8) rotate(-10deg); opacity: 0; }
          8%   { opacity: 1; }
          92%  { opacity: 0.9; }
          100% { transform: translateY(-120px) scale(1.1) rotate(15deg); opacity: 0; }
        }
        @keyframes heartBeat {
          0%, 100% { transform: scale(1); }
          14%       { transform: scale(1.2); }
          28%       { transform: scale(1); }
          42%       { transform: scale(1.15); }
          70%       { transform: scale(1); }
        }
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(28px); }
          to   { opacity: 1; transform: translateY(0);    }
        }
        @keyframes bounceIn {
          0%   { transform: scale(0.2); opacity: 0; }
          55%  { transform: scale(1.06); opacity: 1; }
          75%  { transform: scale(0.94); }
          100% { transform: scale(1); }
        }
        @keyframes confettiFall {
          0%   { transform: translateY(-30px) rotate(0deg);   opacity: 1; }
          100% { transform: translateY(100vh) rotate(720deg); opacity: 0; }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1;   transform: scale(1);    }
          50%       { opacity: 0.7; transform: scale(0.96); }
        }
        @keyframes glow {
          0%, 100% { text-shadow: 0 0 10px #ff6b6b88, 0 2px 20px #ff475780; }
          50%       { text-shadow: 0 0 25px #ff6b6bcc, 0 2px 35px #ff4757bb; }
        }

        .heart-float   { position: fixed; bottom: -60px; pointer-events: none;
                          animation: floatUp linear infinite; z-index: 1;
                          user-select: none; }
        .main-heart    { display: inline-block; animation: heartBeat 1.6s ease-in-out infinite; }
        .card-in       { animation: bounceIn 0.75s cubic-bezier(.36,.07,.19,.97) forwards; }
        .response-in   { animation: fadeUp 0.7s ease forwards; }
        .title-glow    { animation: glow 2.5s ease-in-out infinite; }
        .yes-btn {
          background: linear-gradient(135deg, #ff6b6b, #ff1744);
          border: none; border-radius: 50px; color: #fff;
          font-size: clamp(16px, 4.5vw, 22px); font-weight: 700;
          padding: 15px 42px; cursor: pointer; letter-spacing: 0.5px;
          box-shadow: 0 5px 20px #ff475780;
          transition: transform .2s, box-shadow .2s;
          font-family: inherit;
        }
        .yes-btn:hover  { transform: scale(1.08); box-shadow: 0 8px 28px #ff4757aa; }
        .yes-btn:active { transform: scale(0.95); }
        .no-btn {
          background: linear-gradient(135deg, #636e72, #b2bec3);
          border: none; border-radius: 50px; color: #fff;
          font-size: clamp(14px, 3.5vw, 18px); font-weight: 600;
          padding: 15px 32px; cursor: pointer;
          box-shadow: 0 3px 10px #0003;
          transition: transform .15s;
          font-family: inherit;
          min-width: 130px;
        }
        .photo-nav-btn {
          position: absolute; top: 50%; transform: translateY(-50%);
          background: rgba(0,0,0,.35); backdrop-filter: blur(4px);
          border: none; border-radius: 50%; width: 44px; height: 44px;
          color: #fff; font-size: 22px; cursor: pointer; display: flex;
          align-items: center; justify-content: center; z-index: 3;
          transition: background .2s, transform .15s;
        }
        .photo-nav-btn:hover  { background: rgba(0,0,0,.55); transform: translateY(-50%) scale(1.1); }
        .photo-nav-btn:active { transform: translateY(-50%) scale(0.92); }
        .dot-btn {
          height: 8px; border: none; border-radius: 4px;
          cursor: pointer; transition: width .3s, background .3s; padding: 0;
        }
        .music-btn {
          background: rgba(255,255,255,.15); border: 1.5px solid rgba(255,255,255,.3);
          border-radius: 50%; width: 44px; height: 44px; color: #fff;
          font-size: 18px; cursor: pointer; display: flex; align-items: center;
          justify-content: center; transition: background .2s, transform .15s;
        }
        .music-btn:hover  { background: rgba(255,255,255,.25); transform: scale(1.1); }
        .music-btn:active { transform: scale(0.92); }

        /* pulse animation on music note */
        .note-pulse { display: inline-block; animation: pulse 1.4s ease-in-out infinite; }
      `}</style>

      {/* ── Floating hearts ── */}
      {hearts.map(h => (
        <span
          key={h.id}
          className="heart-float"
          style={{
            left: `${h.left}%`,
            fontSize: `${h.size}px`,
            animationDuration: `${h.duration}s`,
            animationDelay: `${h.delay}s`,
          }}
        >
          {h.emoji}
        </span>
      ))}

      {/* ── Confetti burst on Yes ── */}
      {showConfetti && <ConfettiBurst />}

      {/* ── Audio element ── */}
      <audio ref={audioRef} loop preload="auto" src={SONG_PATH} />

      {/* ── Page background ── */}
      <div
        style={{
          minHeight: '100vh',
          background: 'linear-gradient(160deg, #12000f 0%, #3d0026 35%, #6b0038 65%, #3d0026 100%)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflowX: 'hidden',
          fontFamily: '"Georgia", "Times New Roman", serif',
          padding: '20px',
        }}
      >
        {scene === 'question' ? (
          /* ════════════════════════════════════
             SCENE 1 — Question
          ════════════════════════════════════ */
          <div
            className="card-in"
            style={{
              position: 'relative',
              zIndex: 10,
              textAlign: 'center',
              width: '100%',
              maxWidth: '480px',
              padding: '40px 28px 48px',
            }}
          >
            {/* Pulsing heart icon */}
            <div style={{ fontSize: 88, marginBottom: 16, lineHeight: 1 }}>
              <span className="main-heart">❤️</span>
            </div>

            {/* Heading */}
            <h1
              className="title-glow"
              style={{
                color: '#fff',
                fontSize: 'clamp(28px, 7.5vw, 50px)',
                fontWeight: 700,
                lineHeight: 1.2,
                marginBottom: 8,
              }}
            >
              Will You Be My
            </h1>
            <h1
              style={{
                color: '#ff6b6b',
                fontSize: 'clamp(38px, 11vw, 68px)',
                fontWeight: 700,
                lineHeight: 1.1,
                marginBottom: 20,
                textShadow: '0 2px 30px #ff475799',
              }}
            >
              Valentine, Pritha? 💝
            </h1>

            {/* Caption */}
            <p
              style={{
                color: 'rgba(255,200,200,.88)',
                fontSize: 'clamp(14px, 3.8vw, 18px)',
                fontStyle: 'italic',
                marginBottom: 44,
                lineHeight: 1.6,
              }}
            >
              {LOVE_CAPTION}
            </p>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 20, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button className="yes-btn" onClick={handleYes}>
                Yes! 💕
              </button>
              {noVisible && (
                <button
                  className="no-btn"
                  style={{ ...noStyle, opacity: noFading ? 0 : 1, transition: 'opacity 0.6s ease' }}
                  onMouseEnter={moveNo}
                  onTouchStart={moveNo}
                >
                  {NO_LABELS[Math.min(noClicks, NO_LABELS.length - 1)]}
                </button>
              )}
            </div>

            {/* Decorative dots */}
            <div style={{ marginTop: 48, fontSize: 22, letterSpacing: 10, color: 'rgba(255,107,107,.5)' }}>
              ♥ ♥ ♥
            </div>
          </div>
        ) : (
          /* ════════════════════════════════════
             SCENE 2 — After Yes
          ════════════════════════════════════ */
          <div
            className="response-in"
            style={{
              position: 'relative',
              zIndex: 10,
              width: '100%',
              maxWidth: 420,
              textAlign: 'center',
            }}
          >
            {/* Header */}
            <div style={{ marginBottom: 22 }}>
              <div style={{ fontSize: 64, marginBottom: 10 }}>💖</div>
              <h1
                style={{
                  color: '#fff',
                  fontSize: 'clamp(22px, 6vw, 40px)',
                  fontWeight: 700,
                  textShadow: '0 2px 20px #ff6b6b99',
                  marginBottom: 8,
                }}
              >
                I Love You, {HER_NAME}!
              </h1>
              <p style={{ color: 'rgba(255,200,200,.88)', fontStyle: 'italic', fontSize: 'clamp(14px, 3.5vw, 17px)' }}>
                Thank you for being the most amazing person in my life 💕
              </p>
            </div>

            {/* ── Photo slideshow ── */}
            <div
              style={{
                borderRadius: 22,
                overflow: 'hidden',
                boxShadow: '0 8px 48px #ff47578a',
                marginBottom: 18,
                background: 'rgba(255,255,255,.07)',
                position: 'relative',
              }}
            >
              {/* 3:4 portrait aspect ratio wrapper */}
              <div style={{ position: 'relative', paddingTop: '133.33%' }}>
                {/* Placeholder (shown when image missing) */}
                <div
                  style={{
                    position: 'absolute', inset: 0,
                    display: 'flex', flexDirection: 'column',
                    alignItems: 'center', justifyContent: 'center',
                    background: 'linear-gradient(135deg,rgba(255,107,107,.18),rgba(255,71,87,.18))',
                    color: 'rgba(255,255,255,.45)', fontSize: 14,
                    gap: 8,
                  }}
                >
                  <span style={{ fontSize: 52 }}>📸</span>
                  <span>Add photos to  <code style={{ background: 'rgba(255,255,255,.1)', padding: '2px 6px', borderRadius: 4 }}>public/valentine/</code></span>
                  <span style={{ fontSize: 12 }}>photo1.jpg … photo5.jpg</span>
                </div>

                {/* Actual image */}
                <img
                  key={photoIdx}
                  src={PHOTOS[photoIdx]}
                  alt={`Memory ${photoIdx + 1}`}
                  style={{
                    position: 'absolute', inset: 0,
                    width: '100%', height: '100%',
                    objectFit: 'cover',
                    opacity: 1,
                    transition: 'opacity .15s ease',
                    zIndex: 2,
                  }}
                  onError={e => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                />

                {/* Prev / Next */}
                <button
                  className="photo-nav-btn"
                  style={{ left: 12, zIndex: 4 }}
                  onClick={() => goTo((photoIdx - 1 + PHOTOS.length) % PHOTOS.length)}
                >
                  ‹
                </button>
                <button
                  className="photo-nav-btn"
                  style={{ right: 12, zIndex: 4 }}
                  onClick={() => goTo((photoIdx + 1) % PHOTOS.length)}
                >
                  ›
                </button>

                {/* Counter badge */}
                <div
                  style={{
                    position: 'absolute', top: 12, right: 12, zIndex: 4,
                    background: 'rgba(0,0,0,.45)', backdropFilter: 'blur(4px)',
                    color: '#fff', borderRadius: 20,
                    padding: '4px 12px', fontSize: 13,
                  }}
                >
                  {photoIdx + 1} / {PHOTOS.length}
                </div>
              </div>

              {/* Dot indicators */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 7, padding: '12px', background: 'rgba(0,0,0,.2)' }}>
                {PHOTOS.map((_, i) => (
                  <button
                    key={i}
                    className="dot-btn"
                    onClick={() => goTo(i)}
                    style={{
                      width: i === photoIdx ? 24 : 8,
                      background: i === photoIdx ? '#ff6b6b' : 'rgba(255,255,255,.35)',
                    }}
                  />
                ))}
              </div>
            </div>

            {/* ── Music bar ── */}
            <div
              style={{
                background: 'rgba(255,255,255,.09)',
                backdropFilter: 'blur(12px)',
                borderRadius: 16,
                padding: '14px 22px',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                marginBottom: 18,
                border: '1px solid rgba(255,255,255,.18)',
              }}
            >
              <button className="music-btn" onClick={toggleAudio} title={audioPlaying ? 'Pause' : 'Play'}>
                {audioPlaying ? '⏸' : '▶️'}
              </button>
              <div style={{ flex: 1, textAlign: 'left' }}>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 14, marginBottom: 2 }}>
                  <span className="note-pulse">🎵</span>&nbsp; Our Song
                </div>
                <div style={{ color: 'rgba(255,200,200,.75)', fontSize: 12 }}>
                  {audioPlaying ? 'Playing… ♥' : 'Tap ▶ to play'}
                </div>
              </div>
              <span style={{ fontSize: 22 }}>🎶</span>
            </div>

            {/* ── Love note ── */}
            <div
              style={{
                background: 'rgba(255,255,255,.06)',
                borderRadius: 16,
                padding: '20px 24px',
                border: '1px solid rgba(255,107,107,.28)',
                marginBottom: 24,
              }}
            >
              <p
                style={{
                  color: 'rgba(255,220,220,.95)',
                  fontSize: 'clamp(14px, 3.8vw, 16px)',
                  lineHeight: 1.75,
                  fontStyle: 'italic',
                  margin: 0,
                }}
              >
                "Every love story is beautiful — but ours is my favourite.
                Thank you for filling my days with laughter, my heart with love,
                and my life with joy. Happy Valentine's Day! 💝"
              </p>
            </div>

            <div style={{ fontSize: 28, letterSpacing: 10, color: 'rgba(255,107,107,.6)' }}>
              ♥ ♥ ♥ ♥ ♥
            </div>
          </div>
        )}
      </div>
    </>
  )
}

// ── Confetti burst component ──────────────────────────────────────
interface Piece { id: number; left: number; color: string; size: number; delay: number; duration: number }
const CONFETTI_COLORS = ['#ff6b6b','#ff4757','#ffd700','#ff69b4','#ff1493','#ff85a1','#ffe4e1','#fff']

const ConfettiBurst: React.FC = () => {
  const pieces: Piece[] = Array.from({ length: 55 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
    size: Math.random() * 10 + 6,
    delay: Math.random() * 1.2,
    duration: Math.random() * 1.8 + 1.8,
  }))

  return (
    <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 999, overflow: 'hidden' }}>
      {pieces.map(p => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            top: -20,
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            borderRadius: Math.random() > 0.5 ? '50%' : '2px',
            background: p.color,
            animation: `confettiFall ${p.duration}s ease-in ${p.delay}s forwards`,
          }}
        />
      ))}
    </div>
  )
}

export default ValentinePage
