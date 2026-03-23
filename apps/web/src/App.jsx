import Hero from './components/Hero';
import Features from './components/Features';
import Footer from './components/Footer';

function App() {
  return (
    <div className="min-h-screen bg-white text-gray-900 selection:bg-blue-500/20">
      <Hero />
      <Features />
      <Footer />
    </div>
  );
}

export default App;
