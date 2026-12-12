import { Route, Routes } from "react-router-dom";

import { Layout } from "./components/Layout";
import { EventsPage } from "./pages/Events";
import { ShowcasePage } from "./pages/Showcase";
import { ItemsPage } from "./pages/Items";
import { ModelsPage } from "./pages/Models";
import { RunsPage } from "./pages/Runs";
import { workflowApi } from "./api/client";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ShowcasePage />} />
        <Route path="/items" element={<ItemsPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/models" element={<ModelsPage />} />
        <Route path="/runs" element={<RunsPage api={workflowApi} />} />
      </Routes>
    </Layout>
  );
}
