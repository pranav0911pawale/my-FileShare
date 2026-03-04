import { createContext, useState, useEffect, useContext } from "react";
import { useAuth } from "@clerk/clerk-react";
import axios from "axios";

export const UserCreditsContext = createContext();

export const UserCreditsProvider = ({ children }) => {
    const [credits, setCredits] = useState(0);
    const [loading, setLoading] = useState(false);
    const { getToken, isSignedIn, isLoaded } = useAuth(); // ADD isSignedIn, isLoaded

    const fetchCredits = async () => {
        // CHECK: don't fetch if not logged in
        if (!isSignedIn) {
            setCredits(0);
            return;
        }

        try {
            setLoading(true);
            const token = await getToken();

            // CHECK: don't fetch if token is null
            if (!token) {
                setCredits(0);
                return;
            }

            const creditsResponse = await axios.get(
                'http://localhost:8080/api/v1.0/user/credits',
                { headers: { Authorization: `Bearer ${token}` } }
            );

            if (creditsResponse.status === 200) {
                setCredits(creditsResponse.data.credits);
            }
        } catch (error) {
            console.error("Error fetching credits:", error);
            setCredits(0);
        } finally {
            setLoading(false);
        }
    };

    const updateCredits = (newCredits) => {
        setCredits(newCredits);
    };

    const deductCredit = () => {
        setCredits(prev => prev - 1);
    };

    // Only fetch when Clerk is fully loaded AND user is signed in
    useEffect(() => {
        if (isLoaded && isSignedIn) {
            fetchCredits();
        } else if (isLoaded && !isSignedIn) {
            setCredits(0); // reset to 0 when logged out
        }
    }, [isLoaded, isSignedIn]); // re-run when auth state changes

    return (
        <UserCreditsContext.Provider value={{
            credits,
            loading,
            fetchCredits,
            updateCredits,
            deductCredit
        }}>
            {children}
        </UserCreditsContext.Provider>
    );
};

export const useUserCredits = () => useContext(UserCreditsContext);