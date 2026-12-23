import { BrowserRouter as Router, Navigate, NavLink, Route, Routes } from 'react-router-dom';
import CreatePost from './pages/CreatePost';
import Feed from './pages/Feed';

const App = () => (
  <Router>
    <header className="site-header">
      <nav>
        <NavLink to="/feed">Feed</NavLink>
        <NavLink to="/create-post">Create post</NavLink>
      </nav>
    </header>
    <main>
      <Routes>
        <Route path="/create-post" element={<CreatePost />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="*" element={<Navigate to="/feed" replace />} />
      </Routes>
    </main>
  </Router>
);

export default App;
