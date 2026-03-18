import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import ServiceBoard from '../../components/ServiceBoard/ServiceBoard';
import '../../pages/Services/ServicesPage.css';

export default function EssentialsPage() {
  const navigate = useNavigate();
  return (
    <div className="board-page">
      <Header />
      <main className="board-main">
        <div className="board-page-header">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Dashboard</button>
          <div>
            <h1 className="board-page-title">📦 Essentials</h1>
            <p className="board-page-sub">Share or borrow everyday items — kettles, stationery, appliances</p>
          </div>
        </div>
        <ServiceBoard boardType="essentials" hasCost={false} />
      </main>
    </div>
  );
}