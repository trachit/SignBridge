import { BrowserRouter, Route, Routes } from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { Shell } from "./components/Shell";
import { Home } from "./pages/Home";
import { Studio } from "./pages/Studio";
import { About, Documentation, Technology } from "./pages/InfoPages";
import "./styles.css";

export default function App() {
  return <MotionConfig reducedMotion="user"><BrowserRouter><Routes><Route element={<Shell />}>
    <Route index element={<Home />} />
    <Route path="studio" element={<Studio />} />
    <Route path="about" element={<About />} />
    <Route path="technology" element={<Technology />} />
    <Route path="docs" element={<Documentation />} />
    <Route path="*" element={<Home />} />
  </Route></Routes></BrowserRouter></MotionConfig>;
}
