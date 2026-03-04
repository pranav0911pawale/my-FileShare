import { BrowserRouter, Routes, Route } from "react-router-dom";
import { RedirectToSignIn, SignedIn, SignedOut } from "@clerk/clerk-react";
import { Toaster } from "react-hot-toast";

import { ThemeProvider } from "./context/ThemeContext";

import Landing from "./pages/Landing";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import MyFiles from "./pages/MyFiles";
import PublicFileView from "./pages/PublicFileView";
import Transactions from "./pages/Transactions";
import Subscriptions from "./pages/Subscriptions";
import PublicFiles from "./pages/PublicFiles";

const ProtectedRoute = ({ children }) => (
  <>
    <SignedIn>{children}</SignedIn>
    <SignedOut><RedirectToSignIn /></SignedOut>
  </>
);

const App = () => {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              fontFamily: "'Outfit', sans-serif",
              fontSize: "14px",
              borderRadius: "12px",
              border: "1px solid var(--border)",
              background: "var(--bg-surface)",
              color: "var(--tx-1)",
              boxShadow: "var(--shadow-md)",
            },
          }}
        />
        <Routes>
          <Route path="/"               element={<Landing />} />
          <Route path="/dashboard"      element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/upload"         element={<ProtectedRoute><Upload /></ProtectedRoute>} />
          <Route path="/my-files"       element={<ProtectedRoute><MyFiles /></ProtectedRoute>} />
          <Route path="/public-files"   element={<ProtectedRoute><PublicFiles /></ProtectedRoute>} />
          <Route path="/subscriptions"  element={<ProtectedRoute><Subscriptions /></ProtectedRoute>} />
          <Route path="/transactions"   element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
          <Route path="/publicfileview" element={<PublicFileView />} />
          <Route path="*"               element={<RedirectToSignIn />} />
        </Routes>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;