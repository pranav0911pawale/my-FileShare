import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { ClerkProvider } from "@clerk/clerk-react";
import { UserCreditsProvider } from "./context/UserCreditsContext";

const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

createRoot(document.getElementById('root')).render(
    <ClerkProvider publishableKey={clerkPubKey}>
        <UserCreditsProvider>
            <App clerkPubKey={clerkPubKey} />
        </UserCreditsProvider>
    </ClerkProvider>
)
