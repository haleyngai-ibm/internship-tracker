import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Navigation from './components/Navigation';
import GoalsPage from './pages/GoalsPage';
import TasksPage from './pages/TasksPage';
import NetworkingPage from './pages/NetworkingPage';
import NotesPage from './pages/NotesPage';
import ProfilePage from './pages/ProfilePage';

const AppInner: React.FC = () => {
  const { activePage } = useApp();

  const renderPage = () => {
    switch (activePage) {
      case 'goals':
        return <GoalsPage />;
      case 'tasks':
        return <TasksPage />;
      case 'networking':
        return <NetworkingPage />;
      case 'notes':
        return <NotesPage />;
      case 'profile':
        return <ProfilePage />;
      default:
        return <GoalsPage />;
    }
  };

  return (
    <div className="app-container">
      <Navigation />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
};

const App: React.FC = () => (
  <AppProvider>
    <AppInner />
  </AppProvider>
);

export default App;
