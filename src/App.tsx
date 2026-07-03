import { useState } from "react";
import styles from "./App.module.css";
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import MapView from "./components/map/MapContainer";
import Sidebar from "./components/sidebar/Sidebar";
import TopPlaces from "./components/sections/TopPlaces";
import TopReviews from "./components/sections/TopReviews";
import AboutPage from "./components/sections/AboutPage";
import AuthModal from "./components/auth/AuthModal";
import { useAuthStore } from "./store/authStore";
import { useMapStore } from "./store/mapStore";
import type { ApiPlace } from "./types/api";
import "./styles/global.css";

type ActiveView = "map" | "top" | "about";

const App = () => {
  const [activeView, setActiveView] = useState<ActiveView>("map");
  const [authModal, setAuthModal] = useState<{
    open: boolean;
    mode: "login" | "register";
  }>({ open: false, mode: "login" });

  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const selectedPlace = useMapStore((s) => s.selectedPlace);
  const sidebarOpen = useMapStore((s) => s.sidebarOpen);
  const selectPlace = useMapStore((s) => s.selectPlace);
  const closeSidebar = useMapStore((s) => s.closeSidebar);

  const handlePlaceSelect = (place: ApiPlace) => {
    // При выборе места из «Топ мест» — переходим на карту и открываем Sidebar
    setActiveView("map");
    selectPlace(place);
  };

  const handleRequireLogin = () => {
    setAuthModal({ open: true, mode: "login" });
  };

  return (
    <div className={styles.appRoot}>
      <Navbar
        activeView={activeView}
        isAuthenticated={isAuthenticated}
        userName={user?.username ?? ""}
        onNavClick={setActiveView}
        onLoginClick={() => setAuthModal({ open: true, mode: "login" })}
        onRegisterClick={() => setAuthModal({ open: true, mode: "register" })}
      />

      <div className={styles.mainArea}>
        {/* Карта — рендерится всегда, но скрыта когда не активна.
            Это нужно чтобы Leaflet не пересоздавался при переключении вкладок */}
        <div className={activeView === "map" ? styles.viewVisible : styles.viewHidden}>
          <MapView
            onPlaceSelect={handlePlaceSelect}
            selectedPlaceId={selectedPlace?.id ?? null}
          />
          <Sidebar
            place={selectedPlace}
            isOpen={sidebarOpen}
            onClose={closeSidebar}
            isAuthenticated={isAuthenticated}
            onRequireLogin={handleRequireLogin}
          />
        </div>

        {activeView === "top" && (
          <div className={styles.topViewScroll}>
            <TopPlaces onPlaceSelect={handlePlaceSelect} />
            <TopReviews />
            <Footer />
          </div>
        )}

        {activeView === "about" && (
          <div className={styles.topViewScroll}>
            <AboutPage />
            <Footer />
          </div>
        )}
      </div>

      <AuthModal
        isOpen={authModal.open}
        initialMode={authModal.mode}
        onClose={() => setAuthModal((s) => ({ ...s, open: false }))}
        onSuccess={() => setAuthModal((s) => ({ ...s, open: false }))}
      />
    </div>
  );
};

export default App;
