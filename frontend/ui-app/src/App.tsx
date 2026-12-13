import { Route, Routes } from "react-router-dom";

import { Layout } from "./components/Layout";
import { ShowcasePage } from "./pages/Showcase";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ShowcasePage />} />
      </Routes>
    </Layout>
  );
}
