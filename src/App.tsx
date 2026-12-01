import { BrowserRouter, Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import Vistazo from "./pages/Vistazo";
import Demo from "./pages/Demo";
import NotFound from "./pages/NotFound.tsx";
import ProjectDetail from "./pages/ProjectDetail.tsx";
import NebrijaAudit from "./pages/reports/NebrijaAudit.tsx";
import { caseOpen } from "./components/ProjectsGallery.tsx";

// Old /vistazo links keep the project they point to
const ToHome = () => <Navigate to={"/" + useLocation().search} replace />;

// Only the open case pages render (see PUBLIC_CASES); the rest go home
const Case = () => {
  const { slug = "" } = useParams();
  return caseOpen(slug) ? <ProjectDetail /> : <Navigate to="/" replace />;
};

const App = () => (
  <BrowserRouter>
    <Routes>
      {/* Home: the one-screen portfolio (Work / On my own; projects open in place with ?p=slug) */}
      <Route path="/" element={<Vistazo />} />
      <Route path="/vistazo" element={<ToHome />} />
      <Route path="/work/:slug" element={<Case />} />
      {/* The Lab is being reworked: off the site for now */}
      <Route path="/lab" element={<Navigate to="/" replace />} />
      {/* One web animation alone, to try it live (linked from "On my own") */}
      <Route path="/lab/:piece" element={<Demo />} />
      {/* Reports for one reader: unlisted, noindex (see vercel.json) */}
      <Route path="/informes/nebrija" element={<NebrijaAudit />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  </BrowserRouter>
);

export default App;
