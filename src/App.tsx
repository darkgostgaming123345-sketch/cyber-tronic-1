/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppProvider } from './context/AppContext';
import { HomePage } from './pages/HomePage';
import { ThemesPage } from './pages/ThemesPage';
import { EffectsPage } from './pages/EffectsPage';
import { ShopPage } from './pages/ShopPage';
import { CircleDividerPage } from './pages/CircleDividerPage';
import { WifiControllerPage } from './pages/WifiControllerPage';
import { SdControllerPage } from './pages/SdControllerPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { AboutPage } from './pages/AboutPage';
import { ContactPage } from './pages/ContactPage';
import { FaqPage } from './pages/FaqPage';
import { DynamicCmsPage } from './pages/DynamicCmsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/themes" element={<ThemesPage />} />
            <Route path="/effects" element={<EffectsPage />} />
            <Route path="/shop" element={<ShopPage />} />
            <Route path="/circle-divider" element={<CircleDividerPage />} />
            <Route path="/wifi-controller" element={<WifiControllerPage />} />
            <Route path="/sd-controller" element={<SdControllerPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/faq" element={<FaqPage />} />
            <Route path="/p/:slug" element={<DynamicCmsPage />} />
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ErrorBoundary>
  );
}
