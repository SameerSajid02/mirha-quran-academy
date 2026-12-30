import { useEffect, useRef, useState } from 'react'
import logo from './assets/logo.jpg'
import learningAsset from './assets/learning.webp'
import quranAsset from './assets/quran.webp'
import qaidaAsset from './assets/noorani-qaida-card.webp'
import heroAsset from './assets/promotion.webp'
import tajweedAsset from './assets/tajweed-card.webp'
import understandingAsset from './assets/islamic-room.webp'
import { useSupabaseMedia } from './hooks/useSupabaseMedia'
import './App.css'

function StorageImage({ media, alt, hideParent, fit = 'cover', loading = 'lazy' }) {
  if (!media) return null

  return (
    <img
      src={media.url}
      alt={alt}
      loading={loading}
      style={{ objectFit: fit }}
      onError={(event) => {
        console.error('Failed to load image:', media.url)
        event.currentTarget.closest(hideParent)?.classList.add('media-unavailable')
      }}
    />
  )
}

function StorageVideo({ media, controls = true, preload = 'none', muted = false }) {
  if (!media) return null

  return (
    <video
      src={media.url}
      controls={controls}
      preload={preload}
      playsInline
      muted={muted}
      onError={(event) => {
        console.error('Failed to load Supabase video:', media.url)
        event.currentTarget.closest('.media-card')?.classList.add('media-unavailable')
      }}
    >
      Your browser does not support video playback.
    </video>
  )
}

const Icon = ({ name, size = 20 }) => {
  const icons = {
    phone: <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.79 19.79 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.9.33 1.78.62 2.63a2 2 0 0 1-.45 2.11L8 9.73a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0 1 22 16.92z"/>,
    whatsapp: <><path d="M21 11.5a8.5 8.5 0 0 1-12.7 7.4L3 21l2.1-5.3A8.5 8.5 0 1 1 21 11.5z"/><path d="M8.5 8.5c1.5 3.5 3.5 5.5 7 7l1.5-1.5c.2-.2.5-.3.8-.1l1.7.8c.3.2.5.5.4.9-.2 1.2-1.2 2-2.4 2-4.8-.2-9-4.4-9.2-9.2 0-1.2.8-2.2 2-2.4.4-.1.7.1.9.4l.8 1.7c.2.3.1.6-.1.8z"/></>,
    email: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    facebook: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>,
    instagram: <><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".5"/></>,
    menu: <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    play: <path d="M8 5v14l11-7z"/>,
    close: <><path d="m18 6-12 12"/><path d="m6 6 12 12"/></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{icons[name]}</svg>
}

const navItems = [
  ['Home', 'home'], ['About Us', 'about'], ['Courses', 'courses'],
  ['Why Choose Us', 'why-us'], ['Learning Approach', 'teacher'], ['Gallery', 'gallery'],
  ['Contact', 'contact'],
]

function App() {
  const { images, videos, loading: mediaLoading, errors: mediaErrors } = useSupabaseMedia()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('home')
  const [formStatus, setFormStatus] = useState('')
  const [galleryType, setGalleryType] = useState('images')
  const [activeMedia, setActiveMedia] = useState(null)
  const revealObserver = useRef(null)
  const lightboxRef = useRef(null)
  const lightboxCloseRef = useRef(null)
  const mediaTriggerRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && entry.target.classList.add('revealed'))
    }, { threshold: 0.12 })
    revealObserver.current = observer
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el))
    const sectionObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.isIntersecting && setActive(entry.target.id))
    }, { rootMargin: '-35% 0px -55%' })
    navItems.forEach(([, id]) => {
      const section = document.getElementById(id)
      if (section) sectionObserver.observe(section)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      observer.disconnect()
      revealObserver.current = null
      sectionObserver.disconnect()
    }
  }, [])

  useEffect(() => {
    if (!images.length && !videos.length) return
    document.querySelectorAll('.reveal:not(.revealed)').forEach((element) => {
      revealObserver.current?.observe(element)
    })
  }, [images, videos])

  useEffect(() => {
    if (!activeMedia) return
    const trigger = mediaTriggerRef.current
    const previousOverflow = document.body.style.overflow
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setActiveMedia(null)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    lightboxCloseRef.current?.focus()

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
      if (trigger?.isConnected) trigger.focus()
    }
  }, [activeMedia])

  const goTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' })
    setMenuOpen(false)
  }

  const prepareEmail = (event) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const subject = encodeURIComponent(`Enrollment enquiry from ${data.get('name')}`)
    const body = encodeURIComponent(`Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\nMessage:\n${data.get('message')}`)
    setFormStatus('Your email application is ready. Please send it in your email app.')
    window.location.href = `mailto:mirhaquranonline@gmail.com?subject=${subject}&body=${body}`
  }

  const courses = [
    ['01', 'Noorani Qaida', 'Build a strong foundation with correct letter recognition and basic reading skills.', qaidaAsset],
    ['02', 'Quran Reading', 'Learn to read the Holy Quran with confidence, care and regular guided practice.', quranAsset],
    ['03', 'Quran with Tajweed', 'Study the rules of Tajweed and recite beautifully with proper pronunciation.', tajweedAsset],
  ]
  const selectedGalleryMedia = galleryType === 'images' ? images : videos

  return (
    <main>
      <header className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <button className="brand" onClick={() => goTo('home')} aria-label="Go to home"><img src={logo} alt="Mirha Quran International Academy" /></button>
        <nav className={menuOpen ? 'open' : ''} aria-label="Main navigation">
          {navItems.map(([label, id]) => <button key={id} className={active === id ? 'active' : ''} onClick={() => goTo(id)}>{label}</button>)}
        </nav>
        <div className="nav-actions">
          <button className="enroll-btn" onClick={() => goTo('contact')}>Enroll Now</button>
          <button className="menu-btn" onClick={() => setMenuOpen((value) => !value)} aria-label="Toggle navigation" aria-expanded={menuOpen}><Icon name="menu" /></button>
        </div>
      </header>

      <section id="home" className="hero-section">
        <div className="hero-pattern" /><div className="hero-glow" />
        <div className="hero-orb orb-one" /><div className="hero-orb orb-two" />
        <div className="hero-content reveal">
          <div className="eyebrow"><span />Online Quran &amp; Tajweed Academy<span /></div>
          <h1 className="academy-name"><span>Mirha Quran</span><span>International</span><em>Academy</em></h1>
          <p className="hero-motto">Illuminate Your Heart Through the <em>Words of Allah</em></p>
          <p>Learn the Quran with clarity, confidence and heartfelt guidance through personal online lessons for students of every age.</p>
          <div className="hero-buttons">
            <button className="primary-btn" onClick={() => goTo('contact')}>Start Your Quran Journey <Icon name="arrow" /></button>
            <button className="secondary-btn" onClick={() => goTo('courses')}>Explore Our Courses</button>
          </div>
        </div>
        <div className="hero-art reveal"><div className="arch-frame"><StorageImage media={{ url: learningAsset }} alt="Children learning Quran online" hideParent=".hero-art" loading="eager" /></div><div className="hero-seal"><img src={logo} alt="" /></div></div>
      </section>

      <section id="about" className="about-section">
        <div className="section-grid">
          <div className="about-image reveal"><StorageImage media={{ url: understandingAsset }} alt="An ornate Quran study space" hideParent=".about-image" /><div className="image-caption">A peaceful space for <strong>learning</strong></div></div>
          <div className="about-copy reveal">
            <div className="section-label">About the Academy</div><h2>A Beautiful Journey of Faith &amp; Knowledge</h2>
            <p className="lead">Mirha Quran International Academy welcomes students and families seeking meaningful, accessible and carefully guided Quran education.</p>
            <div className="mission-grid">
              <div><span>01</span><h3>Our Mission</h3><p>To make quality Quran learning approachable, engaging and consistent for every student.</p></div>
              <div><span>02</span><h3>Our Vision</h3><p>To nurture lifelong love for the Quran through understanding, reflection and correct recitation.</p></div>
            </div>
          </div>
        </div>
      </section>

      <section id="courses" className="courses-section">
        <div className="section-heading reveal"><div className="section-label">Quran Courses</div><h2>Programs for Every Stage</h2><p>Thoughtfully designed learning paths for children and adults.</p></div>
        <div className="course-grid">
          {courses.map(([number, title, description, image]) => (
            <article className="course-card reveal" key={title}>
              <div className="course-image"><StorageImage media={{ url: image }} alt="" hideParent=".course-image" /><span>{number}</span></div>
              <div className="course-body"><h3>{title}</h3><p>{description}</p><button onClick={() => goTo('contact')}>Learn More <Icon name="arrow" size={18} /></button></div>
            </article>
          ))}
        </div>
      </section>

      <section className="campaign-section">
        <figure className="campaign-image">
          <StorageImage media={{ url: heroAsset }} alt="Mirha Quran Academy campaign encouraging children not to miss Quran classes" hideParent=".campaign-image" />
        </figure>
      </section>

      <section id="why-us" className="why-section">
        <div className="why-heading reveal"><div className="section-label">Why Choose Us</div><h2>Learning that feels personal</h2></div>
        <div className="feature-grid">
          {[['Personalized Learning','Lessons adapted to each student’s pace and learning goals.'],['Direct Teacher Guidance','Patient guidance focused on understanding and correct recitation.'],['One-to-One Classes','Individual attention that helps every learner grow with confidence.'],['Flexible Schedules','Learning options designed around your family and daily routine.'],['Nurturing Environment','A respectful, encouraging space where questions are always welcome.'],['Learn from Anywhere','Online convenience for students across the world.']].map(([title, text], index) => (
            <article className="feature-card reveal" key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{text}</p></article>
          ))}
        </div>
      </section>

      <section className="journey-section">
        <div className="journey-content">
          <div className="journey-heading reveal"><div className="section-label">Your Learning Journey</div><h2>One step closer to the Quran</h2><p>A clear, supportive path from choosing a course to building confidence in your learning.</p></div>
          <ol className="journey-steps" aria-label="Steps in your Quran learning journey">
            {['Choose Your Course','Connect With Your Teacher','Begin Your Quran Journey','Grow Your Knowledge'].map((step, index) => <li className="journey-step reveal" key={step}><span className="journey-step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span><div><small>Step 0{index + 1}</small><h3>{step}</h3></div></li>)}
          </ol>
        </div>
      </section>

      <section id="teacher" className="teacher-section">
        <div className="teacher-profile">
          <div className="teacher-copy reveal"><div className="section-label">Our Approach</div><h2>A Personal Path to Quran Learning</h2><p>Mirha Quran International Academy offers personal online Quran lessons with direct guidance from one teacher. Students can learn at a comfortable pace in a calm, supportive setting.</p><button className="primary-btn" onClick={() => goTo('contact')}>Ask About Lessons <Icon name="arrow" /></button></div>
          <div className="approach-card reveal">
            <div className="approach-orbit" aria-hidden="true"><div className="approach-core"><span>1:1</span><small>PERSONAL GUIDANCE</small></div></div>
            <ul className="approach-points">
              {['Direct guidance','Learn at your pace','Online from home'].map((point, index) => <li className="approach-point" key={point}><span>0{index + 1}</span><strong>{point}</strong></li>)}
            </ul>
          </div>
        </div>
      </section>

      <section id="gallery" className="media-section">
        <div className="section-heading reveal"><div className="section-label">Academy Gallery</div><h2>Explore Our Media</h2><p>Choose images or videos to browse academy uploads.</p></div>
        <div className="gallery-toggle" role="group" aria-label="Choose gallery media type">
          <button type="button" className={galleryType === 'images' ? 'selected' : ''} aria-pressed={galleryType === 'images'} onClick={() => setGalleryType('images')}>Images <span>{images.length}</span></button>
          <button type="button" className={galleryType === 'videos' ? 'selected' : ''} aria-pressed={galleryType === 'videos'} onClick={() => setGalleryType('videos')}>Videos <span>{videos.length}</span></button>
        </div>
        {mediaLoading && <p className="media-status" role="status">Loading academy media…</p>}
        {mediaErrors.map((error) => <p className="media-status media-error" role="alert" key={error}>{error}</p>)}
        {!mediaLoading && !mediaErrors.length && !selectedGalleryMedia.length && <p className="media-status">No {galleryType} have been uploaded yet.</p>}
        {galleryType === 'images' && images.length > 0 && <div className="gallery-grid">{images.map((image, index) => <figure className="media-card media-card-image" key={image.path}><button type="button" className="media-image-button" aria-label={`Open gallery image ${index + 1}`} onClick={(event) => { mediaTriggerRef.current = event.currentTarget; setActiveMedia({ type: 'image', media: image }) }}><StorageImage media={image} alt="" hideParent=".media-card" /><span aria-hidden="true">View image</span></button></figure>)}</div>}
        {galleryType === 'videos' && videos.length > 0 && <div className="gallery-grid">{videos.map((video, index) => <figure className="media-card media-card-video" key={video.path}><button type="button" className="media-video-button" aria-label={`Open gallery video ${index + 1}`} onClick={(event) => { mediaTriggerRef.current = event.currentTarget; setActiveMedia({ type: 'video', media: video }) }}><StorageVideo media={video} controls={false} preload="metadata" muted /><span className="media-video-play" aria-hidden="true"><Icon name="play" size={24} /></span></button></figure>)}</div>}
      </section>

      {activeMedia && <div className="image-lightbox" onMouseDown={(event) => { if (event.target === event.currentTarget) setActiveMedia(null) }}>
        <div className="image-lightbox-dialog" ref={lightboxRef} role="dialog" aria-modal="true" aria-label={activeMedia.type === 'video' ? 'Academy video player' : 'Academy image preview'} tabIndex="-1" onKeyDown={(event) => { if (event.key === 'Tab') { event.preventDefault(); lightboxCloseRef.current?.focus() } }}>
          <button type="button" className="image-lightbox-close" ref={lightboxCloseRef} aria-label="Close media preview" onClick={() => setActiveMedia(null)}><Icon name="close" /></button>
          {activeMedia.type === 'video' ? <StorageVideo media={activeMedia.media} preload="metadata" /> : <img src={activeMedia.media.url} alt="Full-size academy gallery image" />}
        </div>
      </div>}

      <section id="contact" className="contact-section">
        <div className="contact-card reveal">
          <div className="contact-info"><div className="section-label">Enrollment</div><h2>Begin Your Quran Journey Today</h2><p>Reach out to learn more about courses and find the right learning plan for you or your child.</p>
            <div className="contact-links">
              <a href="https://wa.me/923200275829" target="_blank" rel="noreferrer"><span><Icon name="whatsapp" /></span><div><small>WhatsApp</small><strong>+92 320 0275829</strong></div></a>
              <a href="tel:+923200275829"><span><Icon name="phone" /></span><div><small>Phone</small><strong>+92 320 0275829</strong></div></a>
              <a href="mailto:mirhaquranonline@gmail.com"><span><Icon name="email" /></span><div><small>Email</small><strong>mirhaquranonline@gmail.com</strong></div></a>
            </div>
          </div>
          <form className="contact-form" onSubmit={prepareEmail}>
            <label>Your Name<input name="name" type="text" placeholder="Enter your name" required /></label>
            <label>Email Address<input name="email" type="email" placeholder="Enter your email" required /></label>
            <label>Message<textarea name="message" rows="4" placeholder="Tell us about your learning goals" required /></label>
            <button type="submit" className="primary-btn">Prepare Enrollment Email <Icon name="arrow" /></button>
            {formStatus && <p className="form-status" role="status">{formStatus}</p>}
          </form>
        </div>
      </section>

      <footer>
        <div className="footer-main">
          <div className="footer-brand"><img src={logo} alt="Mirha Quran International Academy" /><p>Online Quran and Tajweed education guided with care, clarity and purpose.</p></div>
          <div><h3>Explore</h3>{navItems.slice(0,6).map(([label,id]) => <button key={id} onClick={() => goTo(id)}>{label}</button>)}</div>
          <div><h3>Contact</h3><a href="tel:+923200275829">+92 320 0275829</a><a href="mailto:mirhaquranonline@gmail.com">mirhaquranonline@gmail.com</a></div>
          <div><h3>Follow Us</h3><div className="social-links"><a href="https://www.facebook.com/profile.php?id=61578979056504" target="_blank" rel="noreferrer" aria-label="Facebook"><Icon name="facebook" /></a><a href="https://www.instagram.com/Mirhaquranonline" target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" /></a><a href="https://wa.me/923200275829" target="_blank" rel="noreferrer" aria-label="WhatsApp"><Icon name="whatsapp" /></a><a href="mailto:mirhaquranonline@gmail.com" aria-label="Email"><Icon name="email" /></a></div></div>
        </div>
        <div className="footer-bottom"><span>© {new Date().getFullYear()} Mirha Quran International Academy</span><span>Quran with Tajweed</span></div>
      </footer>

      <div className="floating-contact" aria-label="Quick contact links">
        <a href="https://wa.me/923200275829" target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"><Icon name="whatsapp" /></a>
        <a href="tel:+923200275829" aria-label="Call Mirha Quran Academy"><Icon name="phone" /></a>
        <a href="mailto:mirhaquranonline@gmail.com" aria-label="Email Mirha Quran Academy"><Icon name="email" /></a>
        <a href="https://www.facebook.com/profile.php?id=61578979056504" target="_blank" rel="noreferrer" aria-label="Facebook"><Icon name="facebook" /></a>
        <a href="https://www.instagram.com/Mirhaquranonline" target="_blank" rel="noreferrer" aria-label="Instagram"><Icon name="instagram" /></a>
      </div>
    </main>
  )
}

export default App
