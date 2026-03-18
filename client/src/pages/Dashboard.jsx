import { useNavigate } from 'react-router-dom';
import Header from '../components/Header/Header';
import './Dashboard.css';

const CARDS = [
  { id:'services',   emoji:'🔧', title:'Services',   desc:'Get help or offer your skills — laundry, printing, errands and more.',  color:'#C9A84C', path:'/services'   },
  { id:'essentials', emoji:'📦', title:'Essentials',  desc:'Share or borrow everyday items — kettles, stationery, appliances.',      color:'#5B9BD5', path:'/essentials' },
  { id:'emergency',  emoji:'🚨', title:'Emergency',   desc:'Urgent help needed? Post or respond to emergency requests instantly.',    color:'#D64E4E', path:'/emergency'  },
  { id:'skills',     emoji:'🎓', title:'Skills',      desc:'Share notes, offer tutoring, teach what you know to fellow students.',    color:'#4CAF50', path:'/skills'     },
  { id:'ride',       emoji:'🏍️', title:'Ride Share',  desc:'Find or offer a ride — campus commute, city trips, daily routes.',       color:'#9C27B0', path:'/ride'       },
];

export default function Dashboard() {
  const navigate = useNavigate();
  return (
    <div className="dash-page">
      <Header />
      <main className="dash-content">
        <div className="dash-welcome">
          <h1 className="dash-title">What are you looking for today?</h1>
          <p className="dash-subtitle">Connect with your college community — share, borrow, collaborate.</p>
        </div>
        <div className="dash-grid">
          {CARDS.map((card, i) => (
            <div key={card.id} className="dash-card" style={{ animationDelay: `${i * 0.08}s` }} onClick={() => navigate(card.path)}>
              <div className="card-glow" style={{ background: card.color + '18' }} />
              <div className="card-emoji" style={{ color: card.color }}>{card.emoji}</div>
              <h2 className="card-title" style={{ color: card.color }}>{card.title}</h2>
              <p className="card-desc">{card.desc}</p>
              <button className="card-go" style={{ borderColor: card.color + '66', color: card.color }}>
                Go <span>→</span>
              </button>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}