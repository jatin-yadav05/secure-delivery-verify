import { useState } from 'react';
import Navigation from '@/components/Navigation';
import HomePage from '@/components/HomePage';
import DeliveryDashboard from '@/components/DeliveryDashboard';
import CustomerVerification from '@/components/CustomerVerification';
import AdminDashboard from '@/components/AdminDashboard';

const Index = () => {
  const [currentView, setCurrentView] = useState('home');

  const renderCurrentView = () => {
    switch (currentView) {
      case 'agent':
        return <DeliveryDashboard />;
      case 'customer':
        return <CustomerVerification />;
      case 'admin':
        return <AdminDashboard />;
      default:
        return <HomePage onViewChange={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen">
      <Navigation currentView={currentView} onViewChange={setCurrentView} />
      {renderCurrentView()}
    </div>
  );
};

export default Index;
