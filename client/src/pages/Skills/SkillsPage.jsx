import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import ServiceBoard from '../../components/ServiceBoard/ServiceBoard';
import '../../pages/Services/ServicesPage.css';

export default function SkillsPage() {
  const navigate = useNavigate();
  return (
    <div className="board-page">
      <Header />
      <main className="board-main">
        <div className="board-page-header">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Dashboard</button>
          <div>
            <h1 className="board-page-title">🎓 Skills</h1>
            <p className="board-page-sub">Share notes, offer tutoring, teach what you know</p>
          </div>
        </div>
        <ServiceBoard boardType="skills" hasCost={true} />
      </main>
    </div>
  );
}