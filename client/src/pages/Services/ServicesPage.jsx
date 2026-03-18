import { useNavigate } from 'react-router-dom';
import Header from '../../components/Header/Header';
import ServiceBoard from '../../components/ServiceBoard/ServiceBoard';
import './ServicesPage.css';

export default function ServicesPage() {
  const navigate = useNavigate();
  return (
    <div className="board-page">
      <Header />
      <main className="board-main">
        <div className="board-page-header">
          <button className="back-btn" onClick={() => navigate('/dashboard')}>← Dashboard</button>
          <div>
            <h1 className="board-page-title">🔧 Services</h1>
            <p className="board-page-sub">Offer or find services — laundry, printing, errands and more</p>
          </div>
        </div>
        <ServiceBoard boardType="services" hasCost={true} />
      </main>
    </div>
  );
}