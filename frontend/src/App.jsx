import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./Pages/LandingPage";
import Dashboard from "./Pages/Dashboard";
import Hold from "./Pages/Hold";
import AnimatedLanding from "./Pages/AnimatedLanding";
import About from "./Pages/About";
import { ThemeProvider } from "./contexts/ThemeContext";

function App() {
  return (
    <ThemeProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/land" element={<AnimatedLanding />} />
          <Route path="/about" element={<About />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/hold" element={<Hold />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
