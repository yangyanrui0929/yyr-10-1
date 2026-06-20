import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Lab from "@/pages/Lab";
import Records from "@/pages/Records";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Lab />} />
        <Route path="/records" element={<Records />} />
      </Routes>
    </Router>
  );
}
