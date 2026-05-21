import { Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout/Layout";
import { ErrorBoundary } from "./components/ErrorBoundary/ErrorBoundary";
import { HomePage } from "./pages/HomePage/HomePage";
import { ContactPage } from "./pages/ContactPage/ContactPage";
import { ApplicationsPage } from "./pages/ApplicationsPage/ApplicationsPage";

export default function App() {
  return (
    <Layout>
      <ErrorBoundary>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/applications/:id/contact"
            element={<ContactPage />}
          />
          <Route path="/applications" element={<ApplicationsPage />} />
        </Routes>
      </ErrorBoundary>
    </Layout>
  );
}
