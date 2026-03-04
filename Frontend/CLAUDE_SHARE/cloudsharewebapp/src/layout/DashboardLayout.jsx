import { useState, useEffect } from "react";
import { useUser } from "@clerk/clerk-react";
import Navbar from "../components/Navbar";
import SideMenu from "../components/SideMenu";

const DashboardLayout = ({ children, activeMenu }) => {
  const { user } = useUser();
  const [isDesktop, setIsDesktop] = useState(window.innerWidth >= 1024);

  useEffect(() => {
    const fn = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-base)", transition: "background 0.35s ease" }}>
      <Navbar activeMenu={activeMenu} />
      {user && (
        <div style={{ display: "flex" }}>
          {/* Sidebar — only visible on desktop (≥1024px) */}
          {isDesktop && <SideMenu activeMenu={activeMenu} />}

          {/* Page content */}
          <main style={{ flex: 1, minWidth: 0, overflowX: "hidden" }}>
            {children}
          </main>
        </div>
      )}
    </div>
  );
};

export default DashboardLayout;
