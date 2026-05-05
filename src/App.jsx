import React, { useState, useEffect, useRef, useMemo } from 'react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

// --- STYLES (Cartoon Theme, Responsive, Animations, No White Borders) ---
const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Comic+Neue:wght@400;700&display=swap');

  html, body, #root { 
    margin: 0; padding: 0; width: 100%; min-height: 100vh; 
    background-color: #483D8B; color: #fff; 
    -webkit-font-smoothing: antialiased; overflow-x: hidden; 
  }
  
  * { box-sizing: border-box; font-family: 'Comic Neue', 'Comic Sans MS', cursive, sans-serif; }
  
  /* Animations */
  @keyframes fadeIn { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes popIn { 0% { transform: scale(0.9); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
  @keyframes modalFadeIn { from { opacity: 0; } to { opacity: 1; } }
  .animate-fade { animation: fadeIn 0.4s ease-out forwards; }
  .animate-pop { animation: popIn 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }

  /* Math Background Elements */
  .math-background {
    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
    z-index: -1; overflow: hidden; pointer-events: none; background-color: #483D8B;
  }
  .math-symbol {
    position: absolute; top: -10%; color: #fff; opacity: 0.15; font-weight: bold;
    animation: fall linear infinite; text-shadow: 1px 1px 2px #000;
  }
  @keyframes fall {
    0% { transform: translateY(-10vh) rotate(0deg); }
    100% { transform: translateY(110vh) rotate(360deg); }
  }

  /* Layout */
  .app-wrapper { display: flex; justify-content: center; min-height: 100vh; padding-bottom: 40px; position: relative; z-index: 1;}
  .app-container { width: 100%; max-width: 800px; padding: 15px; }

  /* Navigation Bar */
  .top-nav {
    display: flex; justify-content: space-between; align-items: center; 
    background: #FFD700; border: 4px solid #000; border-radius: 16px;
    padding: 15px 20px; margin-bottom: 30px; box-shadow: 4px 4px 0 #000;
  }
  .top-nav .logo {
    font-size: 24px; font-weight: bold; color: #000; cursor: pointer;
    text-shadow: 1px 1px 0 #fff; transition: transform 0.2s;
  }
  .top-nav .logo:hover { transform: scale(1.05); }
  .top-nav .nav-links button {
    background: #fff; border: 3px solid #000; padding: 8px 15px; font-weight: bold;
    border-radius: 12px; cursor: pointer; box-shadow: 2px 2px 0 #000; transition: all 0.1s;
  }
  .top-nav .nav-links button:active { transform: translate(2px, 2px); box-shadow: 0 0 0 #000; }

  /* Headings & Text */
  .header {
    text-align: center; padding: 10px; font-size: 32px; font-weight: bold; margin-bottom: 20px;
    color: #FFD700; text-shadow: 3px 3px 0 #000, -1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000;
  }
  .sub-header { font-size: 22px; color: #fff; text-align: center; margin-bottom: 20px; font-weight: bold; text-shadow: 2px 2px 0 #000; }

  /* Buttons */
  .btn-cartoon {
    background-color: #FFD700; color: #000; font-weight: bold; font-size: 18px;
    padding: 15px; border: 4px solid #000; border-radius: 12px;
    box-shadow: 4px 4px 0 #000; cursor: pointer; text-align: center;
    transition: transform 0.1s, box-shadow 0.1s; display: block; width: 100%; margin-bottom: 15px;
  }
  .btn-cartoon:hover { transform: translateY(-2px); box-shadow: 4px 6px 0 #000; }
  .btn-cartoon:active { transform: translate(4px, 4px); box-shadow: 0px 0px 0 #000; }
  .btn-cartoon.secondary { background-color: #fff; }

  /* Grids */
  .grid-3 { display: grid; grid-template-columns: 1fr; gap: 15px; margin-bottom: 20px; }
  @media (min-width: 600px) { .grid-3 { grid-template-columns: repeat(3, 1fr); } }

  .card-cartoon {
    background-color: #fff; color: #000; border: 4px solid #000; border-radius: 12px;
    box-shadow: 4px 4px 0 #000; padding: 20px; margin-bottom: 20px;
  }

  /* Empty State */
  .empty-state {
    background: rgba(255, 255, 255, 0.1); border: 3px dashed #FFD700; border-radius: 12px;
    padding: 30px 20px; text-align: center; color: #FFD700; font-weight: bold; font-size: 18px;
    backdrop-filter: blur(5px);
  }
  .empty-state .icon { font-size: 40px; margin-bottom: 10px; }

  /* Hierarchy */
  .paper-tabs { display: flex; gap: 10px; margin-bottom: 20px; }
  .paper-tab { flex: 1; opacity: 0.6; padding: 12px; }
  .paper-tab.active { opacity: 1; transform: scale(1.05); }

  .chapter-dropdown { margin-bottom: 15px; }
  .chapter-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0; }
  .topic-list { 
    background: #fff; color: #000; border: 4px solid #000; border-top: none; 
    border-radius: 0 0 12px 12px; padding: 10px; box-shadow: 4px 4px 0 #000; margin-top: -8px;
  }
  .topic-item { 
    padding: 12px; border: 2px solid #000; border-radius: 8px; margin-bottom: 8px; 
    font-weight: bold; cursor: pointer; background: #FFEFD5; transition: background 0.2s;
  }
  .topic-item:hover { background: #FFE4B5; }
  .topic-item:active { background: #FFD700; }

  /* Media & Images */
  .image-container { 
    width: 100%; border: 4px solid #000; border-radius: 12px; margin-bottom: 15px; 
    overflow: hidden; box-shadow: 4px 4px 0 #000; background: #fff; cursor: zoom-in;
    transition: transform 0.2s ease-in-out;
  }
  .image-container:hover { transform: scale(1.02); }
  .image-container img { width: 100%; display: block; }

  /* Fullscreen Image Lightbox */
  .image-modal-overlay {
    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
    background: rgba(0,0,0,0.85); z-index: 10000; display: flex;
    justify-content: center; align-items: center; padding: 20px;
    animation: modalFadeIn 0.3s ease-out; cursor: zoom-out;
  }
  .image-modal-content { position: relative; max-width: 100%; max-height: 100%; }
  .image-modal-content img {
    max-width: 100%; max-height: 90vh; border: 4px solid #FFD700; border-radius: 12px;
    box-shadow: 0 0 20px rgba(0,0,0,0.5); cursor: default;
  }
  .close-img-btn {
    position: absolute; top: -50px; right: 0; background: transparent; color: #FFD700;
    border: none; font-size: 50px; cursor: pointer; font-weight: bold; text-shadow: 2px 2px 0 #000;
  }

  /* Video Thumbnail */
  .video-thumbnail {
    width: 100%; height: 220px; background: #000; border: 4px solid #000; border-radius: 12px;
    position: relative; display: flex; justify-content: center; align-items: center;
    cursor: pointer; overflow: hidden; margin-bottom: 10px; box-shadow: 4px 4px 0 #000;
  }
  @media (min-width: 600px) { .video-thumbnail { height: 350px; } }
  .video-thumbnail img { width: 100%; height: 100%; object-fit: cover; opacity: 0.7; transition: opacity 0.3s; }
  .video-thumbnail:hover img { opacity: 0.9; }
  .play-icon {
    position: absolute; width: 70px; height: 70px; background: #FFD700; border: 4px solid #000;
    border-radius: 50%; display: flex; justify-content: center; align-items: center; box-shadow: 2px 2px 0 #000;
    transition: transform 0.2s;
  }
  .video-thumbnail:hover .play-icon { transform: scale(1.1); }
  .play-icon::after { content: ''; display: block; border-left: 18px solid #000; border-top: 12px solid transparent; border-bottom: 12px solid transparent; margin-left: 6px; }

  /* Fullscreen Video Player */
  .fullscreen-player {
    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh; background: #000;
    z-index: 9999; display: flex; flex-direction: column;
  }
  .exit-fs-btn { position: absolute; top: 20px; left: 20px; z-index: 10000; width: auto; padding: 10px 20px; }

  /* Admin Layout */
  .admin-nav { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 20px; }
  .admin-nav button { padding: 10px; font-size: 14px; flex: 1; min-width: 30%; margin-bottom: 0;}
  .admin-form { display: flex; flex-direction: column; gap: 12px; }
  .admin-form input, .admin-form select { 
    padding: 12px; border: 3px solid #000; border-radius: 8px; font-size: 16px; font-family: inherit; width: 100%;
  }
  
  .drag-item {
    display: flex; justify-content: space-between; align-items: center;
    padding: 12px; border: 3px solid #000; border-radius: 8px; background: #fff; color: #000;
    margin-bottom: 8px; cursor: grab; font-weight: bold; box-shadow: 2px 2px 0 #000;
  }
  .drag-item:active { cursor: grabbing; }
  .delete-btn { background: #FF6347; color: white; border: 2px solid #000; padding: 8px 12px; border-radius: 8px; cursor: pointer; font-weight: bold;}
`;

// --- HELPER COMPONENTS ---
const MathBackground = () => {
  const symbols =['∑', 'π', '∫', '√', '∞', '≈', '≠', '÷', '±', 'θ', '+', '-', '=', 'x²'];
  
  const elements = useMemo(() => Array.from({ length: 40 }).map((_, i) => {
    const sym = symbols[Math.floor(Math.random() * symbols.length)];
    const left = Math.random() * 100;
    const delay = Math.random() * -20; 
    const duration = Math.random() * 15 + 10; 
    const fontSize = Math.random() * 24 + 16; 
    return (
      <div key={i} className="math-symbol" style={{
        left: `${left}vw`, animationDelay: `${delay}s`,
        animationDuration: `${duration}s`, fontSize: `${fontSize}px`
      }}>
        {sym}
      </div>
    );
  }),[]);

  return <div className="math-background">{elements}</div>;
};

const EmptyState = ({ text }) => (
  <div className="empty-state animate-fade">
    <div className="icon">🚧</div>
    <div>{text || "The Tutor is working on the content and it will be available soon."}</div>
  </div>
);

const FullscreenImageModal = ({ src, onClose }) => {
  if (!src) return null;
  return (
    <div className="image-modal-overlay" onClick={onClose}>
      <div className="image-modal-content">
        <button className="close-img-btn" onClick={onClose}>&times;</button>
        <img src={src} alt="Fullscreen content" onClick={(e) => e.stopPropagation()} />
      </div>
    </div>
  );
};

function getYouTubeID(url) {
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
  const match = url?.match(regExp);
  return (match && match[2].length === 11) ? match[2] : null;
}

// --- MAIN APP COMPONENT ---
export default function App() {
  const [route, setRoute] = useState({ path: '/', params: null });
  const [session, setSession] = useState(null);
  
  // LIFTED STATE: So the Home screen remembers the Subject, Grade, and Paper when the user hits "Back"
  const [homeState, setHomeState] = useState({ subject: null, grade: null, paper: 1 });

  useEffect(() => {
    const handleNavigation = () => {
      const path = window.location.pathname;
      if (path === '/admin') setRoute({ path: '/admin', params: null });
      else setRoute({ path: '/', params: null });
    };
    handleNavigation();
    window.addEventListener('popstate', handleNavigation);

    supabase.auth.getSession().then(({ data: { session } }) => setSession(session));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => setSession(session));

    return () => { window.removeEventListener('popstate', handleNavigation); subscription.unsubscribe(); };
  },[]);

  const navigate = (path, params = null) => {
    setRoute({ path, params });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: globalStyles }} />
      <MathBackground /> {/* Elegant falling background symbols */}
      
      <div className="app-wrapper">
        <div className="app-container">
          
          {/* Global Header Navigation */}
          <div className="top-nav animate-fade">
            <div className="logo" onClick={() => navigate('/')}>Math With Jeba</div>
            <div className="nav-links">
              <button onClick={() => navigate('/profile')}>Tutor Profile</button>
            </div>
          </div>

          {/* Router View */}
          {route.path === '/' && <ClientHome navigate={navigate} homeState={homeState} setHomeState={setHomeState} />}
          {route.path === '/profile' && <ProfileView navigate={navigate} />}
          {route.path === '/topic' && <ClientTopic topicId={route.params} navigate={navigate} />}
          {route.path === '/activities' && <ClientActivities topicId={route.params} navigate={navigate} />}
          {route.path === '/activity-content' && <ClientActivityContent params={route.params} navigate={navigate} />}
          {route.path === '/admin' && <AdminPanel session={session} />}
        </div>
      </div>
    </>
  );
}

// ==========================================
// CLIENT VIEWS
// ==========================================

function ClientHome({ navigate, homeState, setHomeState }) {
  const { subject, grade, paper } = homeState;
  
  const [chapters, setChapters] = useState([]);
  const[topics, setTopics] = useState([]);
  const [openChapter, setOpenChapter] = useState(null);

  // State Updaters
  const handleSetSubject = (val) => setHomeState(prev => ({ ...prev, subject: val, grade: null }));
  const handleSetGrade = (val) => setHomeState(prev => ({ ...prev, grade: val }));
  const handleSetPaper = (val) => setHomeState(prev => ({ ...prev, paper: val }));
  
  // Back handlers
  const goBackToSubjects = () => setHomeState(prev => ({ ...prev, subject: null, grade: null }));
  const goBackToGrades = () => setHomeState(prev => ({ ...prev, grade: null }));

  useEffect(() => {
    if (subject && grade) {
      const fetchData = async () => {
        const { data: chaps } = await supabase.from('chapters')
          .select('*').eq('subject', subject).eq('grade', grade).eq('paper', paper).order('sort_order');
        if (chaps) setChapters(chaps);

        const { data: tops } = await supabase.from('topics').select('*').order('sort_order');
        if (tops) setTopics(tops);
      };
      fetchData();
    }
  }, [subject, grade, paper]);

  if (!subject) {
    return (
      <div className="animate-fade">
        <div className="header">Select Subject</div>
        <div className="grid-3">
          <button className="btn-cartoon animate-pop" style={{animationDelay: '0s'}} onClick={() => handleSetSubject('Mathematics')}>Mathematics</button>
          <button className="btn-cartoon animate-pop" style={{animationDelay: '0.1s'}} onClick={() => handleSetSubject('Mathematical Literacy')}>Mathematical Literacy</button>
          <button className="btn-cartoon animate-pop" style={{animationDelay: '0.2s'}} onClick={() => handleSetSubject('Technical Mathematics')}>Technical Mathematics</button>
        </div>
      </div>
    );
  }

  if (!grade) {
    return (
      <div className="animate-fade">
        <button className="btn-cartoon secondary" style={{width: 'auto', padding: '10px 20px'}} onClick={goBackToSubjects}>⬅ Back to Subjects</button>
        <div className="header">{subject}</div>
        <div className="sub-header">Select Grade</div>
        <div className="grid-3">
          <button className="btn-cartoon animate-pop" style={{animationDelay: '0s'}} onClick={() => handleSetGrade(10)}>Grade 10</button>
          <button className="btn-cartoon animate-pop" style={{animationDelay: '0.1s'}} onClick={() => handleSetGrade(11)}>Grade 11</button>
          <button className="btn-cartoon animate-pop" style={{animationDelay: '0.2s'}} onClick={() => handleSetGrade(12)}>Grade 12</button>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade">
      <button className="btn-cartoon secondary" style={{width: 'auto', padding: '10px 20px', marginBottom: '20px'}} onClick={goBackToGrades}>
        ⬅ Back ({subject} - Grade {grade})
      </button>
      
      <div className="paper-tabs">
        <button className={`btn-cartoon paper-tab ${paper === 1 ? 'active' : ''}`} onClick={() => handleSetPaper(1)}>Paper 1</button>
        <button className={`btn-cartoon paper-tab ${paper === 2 ? 'active' : ''}`} onClick={() => handleSetPaper(2)}>Paper 2</button>
      </div>

      {chapters.length === 0 ? (
        <EmptyState />
      ) : (
        chapters.map((chapter, index) => (
          <div key={chapter.id} className="chapter-dropdown animate-pop" style={{animationDelay: `${index * 0.05}s`}}>
            <button className="btn-cartoon chapter-header" onClick={() => setOpenChapter(openChapter === chapter.id ? null : chapter.id)}>
              {chapter.title} <span>{openChapter === chapter.id ? '▲' : '▼'}</span>
            </button>
            
            {openChapter === chapter.id && (
              <div className="topic-list animate-fade">
                {topics.filter(t => t.chapter_id === chapter.id).length === 0 ? (
                  <div style={{textAlign:'center', padding: '10px', color: '#555', fontStyle:'italic'}}>
                    The Tutor is working on the content and it will be available soon.
                  </div>
                ) : (
                  topics.filter(t => t.chapter_id === chapter.id).map(topic => (
                    <div key={topic.id} className="topic-item" onClick={() => navigate('/topic', topic.id)}>
                      {topic.title}
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}

// ============================================================
// DROP-IN REPLACEMENT for ProfileView in App.jsx
// Replace the existing ProfileView function with this one.
// ============================================================

function ProfileView({ navigate }) {
  return (
    <div className="animate-fade">
      <style>{`
        /* Profile-specific styles */
        .profile-hero {
          background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);
          border: 4px solid #000;
          border-radius: 20px;
          box-shadow: 6px 6px 0 #000;
          padding: 30px 25px 25px;
          text-align: center;
          margin-bottom: 20px;
          position: relative;
          overflow: hidden;
        }
        .profile-hero::before {
          content: '';
          position: absolute;
          top: -30px; right: -30px;
          width: 140px; height: 140px;
          background: rgba(255,255,255,0.15);
          border-radius: 50%;
        }
        .profile-hero::after {
          content: '';
          position: absolute;
          bottom: -40px; left: -20px;
          width: 120px; height: 120px;
          background: rgba(255,255,255,0.1);
          border-radius: 50%;
        }
        .profile-avatar {
          font-size: 72px;
          line-height: 1;
          margin-bottom: 8px;
          filter: drop-shadow(3px 3px 0px rgba(0,0,0,0.3));
        }
        .profile-name {
          font-size: 30px;
          font-weight: bold;
          color: #000;
          margin: 0 0 4px 0;
          text-shadow: 2px 2px 0 rgba(255,255,255,0.4);
        }
        .profile-tagline {
          font-size: 16px;
          font-weight: bold;
          color: #483D8B;
          background: rgba(255,255,255,0.5);
          display: inline-block;
          padding: 4px 14px;
          border-radius: 20px;
          border: 2px solid #000;
          margin-top: 4px;
        }
        .profile-section {
          background: #fff;
          color: #000;
          border: 4px solid #000;
          border-radius: 16px;
          box-shadow: 5px 5px 0 #000;
          padding: 22px 20px;
          margin-bottom: 18px;
        }
        .section-title {
          font-size: 20px;
          font-weight: bold;
          margin: 0 0 14px 0;
          display: flex;
          align-items: center;
          gap: 8px;
          padding-bottom: 10px;
          border-bottom: 3px dashed #000;
        }
        .badge {
          display: inline-block;
          background: #FFD700;
          border: 2px solid #000;
          border-radius: 8px;
          padding: 2px 10px;
          font-size: 14px;
          font-weight: bold;
          margin-left: 6px;
          box-shadow: 2px 2px 0 #000;
        }
        .badge.purple {
          background: #9B89D4;
          color: #fff;
        }
        .subject-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 8px;
          margin-top: 10px;
        }
        @media (min-width: 500px) { .subject-grid { grid-template-columns: repeat(3, 1fr); } }
        .subject-pill {
          background: #FFEFD5;
          border: 2px solid #000;
          border-radius: 8px;
          padding: 8px 10px;
          font-size: 13px;
          font-weight: bold;
          text-align: center;
          box-shadow: 2px 2px 0 #000;
        }
        .subject-pill.blue {
          background: #E0F0FF;
        }
        .grade-label {
          font-size: 13px;
          font-weight: bold;
          color: #483D8B;
          margin: 12px 0 6px 0;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }
        .price-tag {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: #483D8B;
          color: #FFD700;
          border: 3px solid #000;
          border-radius: 12px;
          padding: 8px 18px;
          font-size: 22px;
          font-weight: bold;
          box-shadow: 3px 3px 0 #000;
          margin: 10px 0;
        }
        .info-row {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 10px 0;
          border-bottom: 2px dashed #eee;
          font-size: 15px;
          line-height: 1.5;
        }
        .info-row:last-child { border-bottom: none; }
        .info-icon { font-size: 22px; flex-shrink: 0; margin-top: 1px; }
        .whatsapp-btn {
          display: block;
          background: #25D366;
          color: #fff;
          border: 3px solid #000;
          border-radius: 12px;
          padding: 14px 20px;
          font-size: 18px;
          font-weight: bold;
          text-align: center;
          text-decoration: none;
          box-shadow: 4px 4px 0 #000;
          transition: transform 0.1s, box-shadow 0.1s;
          margin-top: 12px;
          cursor: pointer;
        }
        .whatsapp-btn:hover { transform: translateY(-2px); box-shadow: 4px 6px 0 #000; }
        .whatsapp-btn:active { transform: translate(4px, 4px); box-shadow: 0 0 0 #000; }
        .online-only-note {
          background: #FFF3CD;
          border: 2px solid #FFA500;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 13px;
          font-weight: bold;
          margin-top: 10px;
          color: #7A5200;
        }
        .inperson-only-note {
          background: #E8F5E9;
          border: 2px solid #4CAF50;
          border-radius: 8px;
          padding: 10px 14px;
          font-size: 13px;
          font-weight: bold;
          margin-top: 10px;
          color: #1B5E20;
        }
      `}</style>

      <div className="header">Tutor Profile</div>

      {/* Hero Card */}
      <div className="profile-hero animate-pop">
        <div className="profile-avatar">👨🏾‍🏫</div>
        <h2 className="profile-name">Jafta September</h2>
        <span className="profile-tagline">Mathematics With Jeba · Tutoring since 2022</span>
      </div>

      {/* In-Person Classes */}
      <div className="profile-section animate-pop" style={{animationDelay:'0.05s'}}>
        <div className="section-title">
          🏫 In-Person Extra Classes
          <span className="badge">Welkom</span>
        </div>

        <div className="info-row">
          <span className="info-icon">📍</span>
          <div>
            <strong>Seabo Primary School</strong><br />
            3825 Mgabadeli St, Thabong Ext 3, Welkom, 9478
          </div>
        </div>

        <div className="info-row">
          <span className="info-icon">💰</span>
          <div>
            <div className="price-tag">R150 <span style={{fontSize:'15px', fontWeight:'normal'}}>/ subject / month</span></div>
          </div>
        </div>

        <div className="grade-label">Grades 10 – 12</div>
        <div className="subject-grid">
          {['Mathematics','Physical Sciences','Life Sciences','Mathematical Literacy','Technical Mathematics','Technical Sciences'].map(s => (
            <div key={s} className="subject-pill">{s}</div>
          ))}
        </div>

        <div className="grade-label">Grades 8 – 9</div>
        <div className="subject-grid">
          {['Mathematics','Natural Science & Technology'].map(s => (
            <div key={s} className="subject-pill blue">{s}</div>
          ))}
        </div>

        <div className="inperson-only-note">
          🧪 Science subjects (Physical Sciences, Life Sciences, Technical Sciences, Natural Science &amp; Technology) are available <strong>in-person only</strong>.
        </div>
      </div>

      {/* WhatsApp Tutoring */}
      <div className="profile-section animate-pop" style={{animationDelay:'0.1s'}}>
        <div className="section-title">
          📱 WhatsApp Tutoring Service
          <span className="badge purple">Online</span>
        </div>

        <div className="info-row">
          <span className="info-icon">💰</span>
          <div>
            <div className="price-tag">R250 <span style={{fontSize:'15px', fontWeight:'normal'}}>/ subject / month</span></div>
          </div>
        </div>

        <p style={{margin:'8px 0 4px', fontWeight:'bold', fontSize:'15px'}}>Available subjects (Grades 10 – 12):</p>
        <div className="subject-grid">
          {['Mathematics','Mathematical Literacy','Technical Mathematics'].map(s => (
            <div key={s} className="subject-pill">{s}</div>
          ))}
        </div>

        <div className="online-only-note">
          ⚠️ Science subjects are <strong>not available</strong> on WhatsApp — please attend in-person classes for those.
        </div>

        <a href="https://wa.me/27679899888" target="_blank" rel="noopener noreferrer" className="whatsapp-btn">
          💬 Chat on WhatsApp · +27 67 989 9888
        </a>
      </div>

      <button className="btn-cartoon" onClick={() => navigate('/')}>⬅ Return Home</button>
    </div>
  );
}

function ClientTopic({ topicId, navigate }) {
  const [topic, setTopic] = useState(null);
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopicInfo = async () => {
      const { data: t } = await supabase.from('topics').select('*').eq('id', topicId).single();
      if (t) setTopic(t);
      const { data: c } = await supabase.from('topic_content').select('*').eq('topic_id', topicId).order('sort_order');
      if (c) setContent(c);
      setLoading(false);
    };
    fetchTopicInfo();
  }, [topicId]);

  if (loading) return null;

  const lessons = content.filter(c => c.type === 'lesson');
  const examples = content.filter(c => c.type === 'example');

  return (
    <div className="animate-fade">
      <button className="btn-cartoon secondary" style={{width: 'auto', padding: '10px 20px', marginBottom: '15px'}} onClick={() => navigate('/')}>⬅ Back to Chapters</button>
      <div className="header" style={{fontSize: '26px'}}>{topic?.title}</div>

      {content.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          {lessons.length > 0 && <h3 style={{textShadow: '2px 2px 0 #000'}}>Lesson Videos</h3>}
          {lessons.map(vid => (
            <div key={vid.id} style={{marginBottom: '25px'}} className="animate-pop">
              <VideoThumbnail url={vid.youtube_url} />
              <div style={{fontWeight: 'bold', fontSize:'16px', padding: '5px'}}>{vid.title} {vid.duration && `| ⏱ ${vid.duration}`}</div>
            </div>
          ))}

          {examples.length > 0 && <h3 style={{textShadow: '2px 2px 0 #000', marginTop: '30px'}}>Example Videos</h3>}
          {examples.map(vid => (
            <div key={vid.id} style={{marginBottom: '25px'}} className="animate-pop">
              <VideoThumbnail url={vid.youtube_url} />
              <div style={{fontWeight: 'bold', fontSize:'16px', padding: '5px'}}>{vid.title} {vid.duration && `| ⏱ ${vid.duration}`}</div>
            </div>
          ))}
        </>
      )}

      <button className="btn-cartoon" style={{ marginTop: '30px' }} onClick={() => navigate('/activities', topicId)}>
        Go to Activities
      </button>
    </div>
  );
}

function ClientActivities({ topicId, navigate }) {
  const [activities, setActivities] = useState([]);
  const [topic, setTopic] = useState({});

  useEffect(() => {
    const fetchActivities = async () => {
      const { data: t } = await supabase.from('topics').select('*').eq('id', topicId).single();
      if (t) setTopic(t);
      const { data: a } = await supabase.from('activities').select('*').eq('topic_id', topicId).order('sort_order');
      if (a) setActivities(a);
    };
    fetchActivities();
  }, [topicId]);

  return (
    <div className="animate-fade">
      <button className="btn-cartoon secondary" style={{width: 'auto', padding: '10px 20px', marginBottom: '15px'}} onClick={() => navigate('/topic', topicId)}>⬅ Back to Videos</button>
      <div className="header" style={{fontSize: '26px'}}>{topic.title} - Activities</div>

      {activities.length === 0 ? (
        <EmptyState />
      ) : (
        activities.map((act, idx) => (
          <div key={act.id} className="card-cartoon animate-pop" style={{animationDelay: `${idx * 0.1}s`}}>
            <h3 style={{marginTop: 0, fontSize: '22px'}}>{act.title}</h3>
            {/* FIX: Included `topicId: topicId` in the params here so it knows where to return to */}
            <button className="btn-cartoon secondary" onClick={() => navigate('/activity-content', { activityId: act.id, category: 'activity', title: act.title, topicId: topicId })}>📝 Open Activity</button>
            <button className="btn-cartoon secondary" onClick={() => navigate('/activity-content', { activityId: act.id, category: 'memo', title: act.title, topicId: topicId })}>✅ View Memo</button>
            <button className="btn-cartoon secondary" onClick={() => navigate('/activity-content', { activityId: act.id, category: 'video', title: act.title, topicId: topicId })}>▶️ Watch Video</button>
          </div>
        ))
      )}
    </div>
  );
}

function ClientActivityContent({ params, navigate }) {
  // FIX: Extract `topicId` from the incoming parameters
  const { activityId, category, title, topicId } = params;
  const[content, setContent] = useState([]);
  const [fullScreenImage, setFullScreenImage] = useState(null);

  useEffect(() => {
    const fetchContent = async () => {
      const { data } = await supabase.from('activity_content')
        .select('*').eq('activity_id', activityId).eq('category', category).order('sort_order');
      if (data) setContent(data);
    };
    fetchContent();
  }, [activityId, category]);

  return (
    <div className="animate-fade">
       {/* FIX: The back button now passes `topicId` so the Activities page loads perfectly */}
       <button className="btn-cartoon secondary" style={{width: 'auto', padding: '10px 20px', marginBottom: '15px'}} onClick={() => navigate('/activities', topicId)}>⬅ Back</button>
       <div className="header" style={{fontSize: '26px'}}>{title} <br/><span style={{fontSize:'20px', color:'#fff'}}>- {category.toUpperCase()} -</span></div>

       {content.length === 0 ? (
         <EmptyState />
       ) : (
         content.map((item, idx) => (
           <div key={item.id} className="animate-pop" style={{animationDelay: `${idx * 0.1}s`}}>
             {item.media_type === 'image' ? (
               <div className="image-container" onClick={() => setFullScreenImage(item.url)}>
                 <img src={item.url} alt="Content" loading="lazy" />
               </div>
             ) : (
               <VideoThumbnail url={item.url} />
             )}
           </div>
         ))
       )}

       {/* Render Fullscreen Lightbox if an image is clicked */}
       <FullscreenImageModal src={fullScreenImage} onClose={() => setFullScreenImage(null)} />
    </div>
  );
}

// --- FULLSCREEN VIDEO LOGIC ---
function VideoThumbnail({ url }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const videoId = getYouTubeID(url);
  const thumbUrl = videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : '';
  const playerRef = useRef(null);

  useEffect(() => {
    if (isPlaying) {
      const el = playerRef.current;
      if (el && el.requestFullscreen) {
        el.requestFullscreen().catch(err => console.log("Error attempting fullscreen", err));
        if (window.screen && window.screen.orientation && window.screen.orientation.lock) {
          window.screen.orientation.lock('landscape').catch(() => {});
        }
      }
    }
  }, [isPlaying]);

  const handleExit = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    if (window.screen && window.screen.orientation && window.screen.orientation.unlock) window.screen.orientation.unlock();
    setIsPlaying(false);
  };

  useEffect(() => {
    const handleFSChange = () => { if (!document.fullscreenElement) handleExit(); };
    document.addEventListener('fullscreenchange', handleFSChange);
    return () => document.removeEventListener('fullscreenchange', handleFSChange);
  },[]);

  if (isPlaying) {
    return (
      <div className="fullscreen-player animate-fade" ref={playerRef}>
        <button className="btn-cartoon exit-fs-btn" onClick={handleExit}>&lt; Exit</button>
        <iframe 
          width="100%" height="100%" 
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&playsinline=1`} 
          title="YouTube video player" frameBorder="0" 
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
          allowFullScreen>
        </iframe>
      </div>
    );
  }

  return (
    <div className="video-thumbnail" onClick={() => setIsPlaying(true)}>
      {thumbUrl ? <img src={thumbUrl} alt="Thumbnail" /> : <div style={{color:'white'}}>Invalid URL</div>}
      <div className="play-icon"></div>
    </div>
  );
}

// ==========================================
// ADMIN VIEWS
// ==========================================

function AdminPanel({ session }) {
  const[email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const[activeTab, setActiveTab] = useState('chapters');

  const handleLogin = async (e) => {
    e.preventDefault();
    await supabase.auth.signInWithPassword({ email, password });
  };

  if (!session) {
    return (
      <div className="animate-fade">
        <div className="header">Admin Login</div>
        <form className="admin-form card-cartoon" onSubmit={handleLogin}>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} required />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="submit" className="btn-cartoon">Login</button>
        </form>
      </div>
    );
  }

  return (
    <div className="animate-fade">
      <div className="header" style={{fontSize: '28px'}}>Admin Dashboard</div>
      <div className="admin-nav">
        <button className={`btn-cartoon ${activeTab==='chapters'?'':'secondary'}`} onClick={() => setActiveTab('chapters')}>Chapters</button>
        <button className={`btn-cartoon ${activeTab==='topics'?'':'secondary'}`} onClick={() => setActiveTab('topics')}>Topics</button>
        <button className={`btn-cartoon ${activeTab==='t_content'?'':'secondary'}`} onClick={() => setActiveTab('t_content')}>Topic Content</button>
        <button className={`btn-cartoon ${activeTab==='activities'?'':'secondary'}`} onClick={() => setActiveTab('activities')}>Activities</button>
        <button className={`btn-cartoon ${activeTab==='a_content'?'':'secondary'}`} onClick={() => setActiveTab('a_content')}>Activity Content</button>
      </div>
      
      <div style={{ background: 'rgba(0,0,0,0.2)', padding: '15px', borderRadius: '12px' }}>
        {activeTab === 'chapters' && <AdminChapters />}
        {activeTab === 'topics' && <AdminTopics />}
        {activeTab === 't_content' && <AdminTopicContent />}
        {activeTab === 'activities' && <AdminActivities />}
        {activeTab === 'a_content' && <AdminActivityContent />}
      </div>
      
      <button className="btn-cartoon secondary" style={{marginTop: '30px'}} onClick={() => supabase.auth.signOut()}>Log Out</button>
    </div>
  );
}

// --- ADMIN SUBCOMPONENTS ---

function DragList({ items, setItems, tableName, renderItem }) {
  const[draggedIdx, setDraggedIdx] = useState(null);

  const handleDragStart = (e, index) => { setDraggedIdx(index); e.dataTransfer.effectAllowed = "move"; };
  const handleDragOver = (e) => e.preventDefault();
  const handleDrop = async (e, index) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === index) return;
    
    const newItems = [...items];
    const draggedItem = newItems.splice(draggedIdx, 1)[0];
    newItems.splice(index, 0, draggedItem);
    setItems(newItems);
    
    const updates = newItems.map((item, idx) => ({ id: item.id, sort_order: idx }));
    for (let update of updates) {
      await supabase.from(tableName).update({ sort_order: update.sort_order }).eq('id', update.id);
    }
  };

  const handleDelete = async (id) => {
    if(window.confirm('Are you sure you want to delete this item?')) {
      await supabase.from(tableName).delete().eq('id', id);
      setItems(items.filter(i => i.id !== id));
    }
  };

  return (
    <div style={{marginTop: '20px'}}>
      {items.map((item, idx) => (
        <div key={item.id} className="drag-item animate-pop" draggable onDragStart={(e) => handleDragStart(e, idx)} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, idx)}>
          <div style={{flex: 1}}>{renderItem(item)}</div>
          <button className="delete-btn" onClick={() => handleDelete(item.id)}>X</button>
        </div>
      ))}
      {items.length === 0 && <div style={{textAlign: 'center', padding: '10px', color: '#FFD700'}}>No items found for this selection.</div>}
    </div>
  );
}

function AdminChapters() {
  const [chapters, setChapters] = useState([]);
  const[title, setTitle] = useState('');
  
  const [filterSubject, setFilterSubject] = useState('Mathematics');
  const[filterGrade, setFilterGrade] = useState(12);
  const[filterPaper, setFilterPaper] = useState(1);

  useEffect(() => { load() },[filterSubject, filterGrade, filterPaper]);
  
  const load = async () => {
    const { data } = await supabase.from('chapters')
      .select('*').eq('subject', filterSubject).eq('grade', filterGrade).eq('paper', filterPaper).order('sort_order');
    if (data) setChapters(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await supabase.from('chapters').insert([{ title, subject: filterSubject, grade: filterGrade, paper: filterPaper, sort_order: chapters.length }]);
    setTitle(''); load();
  };

  return (
    <div className="animate-fade">
      <form onSubmit={handleAdd} className="admin-form card-cartoon">
        <h3>Manage Chapters</h3>
        <div style={{display:'flex', gap:'10px'}}>
          <select value={filterSubject} onChange={e=>setFilterSubject(e.target.value)}>
            <option value="Mathematics">Mathematics</option>
            <option value="Mathematical Literacy">Mathematical Literacy</option>
            <option value="Technical Mathematics">Technical Mathematics</option>
          </select>
          <select value={filterGrade} onChange={e=>setFilterGrade(Number(e.target.value))}>
            <option value={10}>Gr 10</option><option value={11}>Gr 11</option><option value={12}>Gr 12</option>
          </select>
          <select value={filterPaper} onChange={e=>setFilterPaper(Number(e.target.value))}>
            <option value={1}>Paper 1</option><option value={2}>Paper 2</option>
          </select>
        </div>
        <hr style={{borderTop: '2px dashed #000', margin: '10px 0', width: '100%'}}/>
        <input placeholder="New Chapter Title" value={title} onChange={e=>setTitle(e.target.value)} required />
        <button className="btn-cartoon" type="submit">Add Chapter</button>
      </form>
      <DragList items={chapters} setItems={setChapters} tableName="chapters" renderItem={(i) => i.title} />
    </div>
  );
}

function AdminTopics() {
  const [chapters, setChapters] = useState([]);
  const[topics, setTopics] = useState([]);
  const [title, setTitle] = useState('');
  const[chapterId, setChapterId] = useState('');

  useEffect(() => { loadChapters() },[]);
  useEffect(() => { if(chapterId) loadTopics() }, [chapterId]);

  const loadChapters = async () => {
    const { data } = await supabase.from('chapters').select('*').order('subject').order('grade').order('paper');
    if (data) { setChapters(data); if(data.length > 0) setChapterId(data[0].id); }
  };
  const loadTopics = async () => {
    const { data } = await supabase.from('topics').select('*').eq('chapter_id', chapterId).order('sort_order');
    if (data) setTopics(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await supabase.from('topics').insert([{ title, chapter_id: chapterId, sort_order: topics.length }]);
    setTitle(''); loadTopics();
  };

  return (
    <div className="animate-fade">
      <form onSubmit={handleAdd} className="admin-form card-cartoon">
        <h3>Manage Topics</h3>
        <select value={chapterId} onChange={e=>setChapterId(e.target.value)}>
          {chapters.map(c => <option key={c.id} value={c.id}>[{c.subject} Gr{c.grade} P{c.paper}] - {c.title}</option>)}
        </select>
        <input placeholder="New Topic Title" value={title} onChange={e=>setTitle(e.target.value)} required />
        <button className="btn-cartoon" type="submit">Add Topic</button>
      </form>
      <DragList items={topics} setItems={setTopics} tableName="topics" renderItem={(i) => i.title} />
    </div>
  );
}

function AdminTopicContent() {
  const[topics, setTopics] = useState([]);
  const [content, setContent] = useState([]);
  const[formData, setFormData] = useState({ topic_id: '', title: '', type: 'lesson', youtube_url: '', duration: '' });

  useEffect(() => { loadTopics() },[]);
  useEffect(() => { if(formData.topic_id) loadContent() },[formData.topic_id]);

  const loadTopics = async () => {
    const { data } = await supabase.from('topics').select('*, chapters(subject, grade)').order('title');
    if (data) { setTopics(data); if(data.length > 0) setFormData(prev => ({...prev, topic_id: data[0].id})); }
  };
  const loadContent = async () => {
    const { data } = await supabase.from('topic_content').select('*').eq('topic_id', formData.topic_id).order('sort_order');
    if (data) setContent(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await supabase.from('topic_content').insert([{ ...formData, sort_order: content.length }]);
    setFormData({ ...formData, title: '', youtube_url: '', duration: '' }); loadContent();
  };

  return (
    <div className="animate-fade">
      <form onSubmit={handleAdd} className="admin-form card-cartoon">
        <h3>Add Video to Topic</h3>
        <select value={formData.topic_id} onChange={e=>setFormData({...formData, topic_id: e.target.value})}>
          {topics.map(t => <option key={t.id} value={t.id}>[{t.chapters?.subject} Gr{t.chapters?.grade}] {t.title}</option>)}
        </select>
        <select value={formData.type} onChange={e=>setFormData({...formData, type: e.target.value})}>
          <option value="lesson">Lesson Video</option><option value="example">Example Video</option>
        </select>
        <input placeholder="Video Title" value={formData.title} onChange={e=>setFormData({...formData, title: e.target.value})} required />
        <input placeholder="YouTube URL" value={formData.youtube_url} onChange={e=>setFormData({...formData, youtube_url: e.target.value})} required />
        <input placeholder="Duration (e.g. 10:45)" value={formData.duration} onChange={e=>setFormData({...formData, duration: e.target.value})} />
        <button className="btn-cartoon" type="submit">Add Video</button>
      </form>
      <DragList items={content} setItems={setContent} tableName="topic_content" renderItem={(i) => `[${i.type.toUpperCase()}] ${i.title}`} />
    </div>
  );
}

function AdminActivities() {
  const [topics, setTopics] = useState([]);
  const[activities, setActivities] = useState([]);
  const [title, setTitle] = useState('');
  const[topicId, setTopicId] = useState('');

  useEffect(() => { loadTopics() },[]);
  useEffect(() => { if(topicId) loadActivities() }, [topicId]);

  const loadTopics = async () => {
    const { data } = await supabase.from('topics').select('*, chapters(subject, grade)').order('title');
    if (data) { setTopics(data); if(data.length > 0) setTopicId(data[0].id); }
  };
  const loadActivities = async () => {
    const { data } = await supabase.from('activities').select('*').eq('topic_id', topicId).order('sort_order');
    if (data) setActivities(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    await supabase.from('activities').insert([{ title, topic_id: topicId, sort_order: activities.length }]);
    setTitle(''); loadActivities();
  };

  return (
    <div className="animate-fade">
      <form onSubmit={handleAdd} className="admin-form card-cartoon">
        <h3>Create Activity Block</h3>
        <select value={topicId} onChange={e=>setTopicId(e.target.value)}>
          {topics.map(t => <option key={t.id} value={t.id}>[{t.chapters?.subject} Gr{t.chapters?.grade}] {t.title}</option>)}
        </select>
        <input placeholder="Activity Name (e.g. November 2022 Q1)" value={title} onChange={e=>setTitle(e.target.value)} required />
        <button className="btn-cartoon" type="submit">Add Activity</button>
      </form>
      <DragList items={activities} setItems={setActivities} tableName="activities" renderItem={(i) => i.title} />
    </div>
  );
}

function AdminActivityContent() {
  const[activities, setActivities] = useState([]);
  const[content, setContent] = useState([]);
  const[formData, setFormData] = useState({ activity_id: '', category: 'activity', media_type: 'image', url: '' });
  const [file, setFile] = useState(null);
  const[uploading, setUploading] = useState(false);

  useEffect(() => { loadActivities() },[]);
  useEffect(() => { if(formData.activity_id) loadContent() },[formData.activity_id, formData.category]);

  const loadActivities = async () => {
    const { data } = await supabase.from('activities').select('*, topics(title)').order('title');
    if (data) { setActivities(data); if(data.length > 0) setFormData(prev => ({...prev, activity_id: data[0].id})); }
  };
  const loadContent = async () => {
    const { data } = await supabase.from('activity_content')
      .select('*').eq('activity_id', formData.activity_id).eq('category', formData.category).order('sort_order');
    if (data) setContent(data);
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    setUploading(true);
    let finalUrl = formData.url;

    if (formData.media_type === 'image' && file) {
      const fileName = `${Date.now()}_${file.name}`;
      const { error } = await supabase.storage.from('media').upload(fileName, file);
      if (error) { alert('Upload failed: ' + error.message); setUploading(false); return; }
      
      const { data: { publicUrl } } = supabase.storage.from('media').getPublicUrl(fileName);
      finalUrl = publicUrl;
    }

    await supabase.from('activity_content').insert([{ ...formData, url: finalUrl, sort_order: content.length }]);
    setFormData({ ...formData, url: '' }); setFile(null); loadContent(); setUploading(false);
  };

  return (
    <div className="animate-fade">
      <form onSubmit={handleAdd} className="admin-form card-cartoon">
        <h3>Add Activity Media</h3>
        <select value={formData.activity_id} onChange={e=>setFormData({...formData, activity_id: e.target.value})}>
          {activities.map(a => <option key={a.id} value={a.id}>[{a.topics?.title}] {a.title}</option>)}
        </select>
        <div style={{display:'flex', gap:'10px'}}>
          <select value={formData.category} onChange={e=>setFormData({...formData, category: e.target.value})}>
            <option value="activity">Activity Question</option>
            <option value="memo">Memo/Answer</option>
            <option value="video">Explanation Video</option>
          </select>
          <select value={formData.media_type} onChange={e=>setFormData({...formData, media_type: e.target.value})}>
            <option value="image">Upload Image</option>
            <option value="video">YouTube URL</option>
          </select>
        </div>

        {formData.media_type === 'image' ? (
           <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} required />
        ) : (
           <input placeholder="YouTube URL" value={formData.url} onChange={e=>setFormData({...formData, url: e.target.value})} required />
        )}
        
        <button className="btn-cartoon" type="submit" disabled={uploading}>
          {uploading ? 'Uploading...' : 'Add Media'}
        </button>
      </form>
      <DragList items={content} setItems={setContent} tableName="activity_content" renderItem={(i) => `[${i.category.toUpperCase()}] ${i.media_type} item`} />
    </div>
  );
}