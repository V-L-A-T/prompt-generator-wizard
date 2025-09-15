import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Index from './pages/Index';
import { BugReportButton } from './components/BugReportButton';

function App() {
  return (
    <Router>
      <div className="relative min-h-screen bg-background font-sans antialiased">
        <header className="sticky top-0 z-40 w-full border-b bg-background">
          <div className="container flex h-16 items-center justify-between py-4">
            <div className="mr-4 hidden md:flex">
              <h1 className="text-xl font-bold">Prompt Generator Wizard</h1>
            </div>
            <div className="flex items-center space-x-4">
              <BugReportButton />
            </div>
          </div>
        </header>
        <main className="container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Index />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;