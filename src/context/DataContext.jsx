"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import { auth, db } from "../lib/firebase";
import {
  collection,
  addDoc,
  serverTimestamp,
  doc,
  updateDoc,
  getDoc,
} from "firebase/firestore";

export const DataContext = createContext();

export function DataProvider({ children }) {
  const [recommendations, setRecommendations] = useState(null);
  const [trackprogress, setTrackprogress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null);
  const router = useRouter();

  // Cache keys for localStorage (fallback only)
  const RECOMMENDATIONS_CACHE_KEY = "recommendations_cache";
  const TRACKPROGRESS_CACHE_KEY = "trackprogress_cache";
  const CURRENT_USER_KEY = "current_data_user";
  const FOUR_DAYS_MS = 4 * 24 * 60 * 60 * 1000; // 4 days in milliseconds

  // Check if recommendations need refresh (4 days old)
  const needsRecommendationRefresh = (lastGeneratedTimestamp) => {
    if (!lastGeneratedTimestamp) return true;
    
    const now = Date.now();
    const lastGenerated = lastGeneratedTimestamp.seconds * 1000; // Convert Firestore timestamp
    return (now - lastGenerated) >= FOUR_DAYS_MS;
  };

  // ENHANCED recommendation fetcher with Firestore integration
  const fetchRecommendations = useCallback(async (userId) => {
    try {
      setLoading(true);
      console.log(`[Recommendations] Fetching for user: ${userId}`);

      // Store current user ID
      localStorage.setItem(CURRENT_USER_KEY, userId);
      setCurrentUserId(userId);

      // First, check Firestore for existing recommendations
      const patientRef = doc(db, "patients", userId);
      const patientDoc = await getDoc(patientRef);
      
      if (patientDoc.exists()) {
        const patientData = patientDoc.data();
        const { recommendations: existingRecs, recommendationsGeneratedAt } = patientData;
        
        // Check if we have valid recommendations that don't need refresh
        if (existingRecs && !needsRecommendationRefresh(recommendationsGeneratedAt)) {
          console.log("[Recommendations] Using valid Firestore data - NO API CALL");
          setRecommendations(existingRecs);
          
          // Also cache in localStorage for debugging
          localStorage.setItem(
            RECOMMENDATIONS_CACHE_KEY,
            JSON.stringify({
              data: existingRecs,
              timestamp: Date.now(),
              userId,
              source: "firestore"
            })
          );
          
          return existingRecs;
        }
      }

      // Check localStorage as fallback
      const cached = localStorage.getItem(RECOMMENDATIONS_CACHE_KEY);
      if (cached) {
        const { data, timestamp, userId: cachedUserId } = JSON.parse(cached);
        if (
          cachedUserId === userId &&
          Date.now() - timestamp < FOUR_DAYS_MS
        ) {
          console.log("[Recommendations] Using localStorage fallback - NO API CALL");
          setRecommendations(data);
          return data;
        }
      }

      // No valid cache found - make API call and save to Firestore
      console.log("[Recommendations] NO VALID CACHE - Making API call and saving to Firestore");
      const response = await fetch(`/api/recommendation`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patientId: userId }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      console.log("[Recommendations] API response received:", data);

      // Save to Firestore
      await updateDoc(patientRef, {
        recommendations: data,
        recommendationsGeneratedAt: serverTimestamp(),
        lastUpdated: serverTimestamp()
      });

      console.log("[Recommendations] Saved to Firestore successfully");

      // Update state
      setRecommendations(data);

      // Also save to localStorage for debugging
      localStorage.setItem(
        RECOMMENDATIONS_CACHE_KEY,
        JSON.stringify({
          data,
          timestamp: Date.now(),
          userId,
          source: "api_fresh"
        })
      );

      return data;
    } catch (error) {
      console.error("[Recommendations] Fetch error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // ENHANCED Track progress fetcher with force refresh option
  const fetchTrackProgress = useCallback(async (userId, forceRefresh = false) => {
    try {
      setLoading(true);
      console.log(`[TrackProgress] Fetching for user: ${userId}, forceRefresh: ${forceRefresh}`);

      // Store current user ID
      localStorage.setItem(CURRENT_USER_KEY, userId);
      setCurrentUserId(userId);

      // Check cache first (skip if force refresh)
      if (!forceRefresh) {
        const cached = localStorage.getItem(TRACKPROGRESS_CACHE_KEY);
        if (cached) {
          const { data, timestamp, userId: cachedUserId } = JSON.parse(cached);
          if (
            cachedUserId === userId &&
            Date.now() - timestamp < (30 * 60 * 1000) // 30 minutes for track progress
          ) {
            console.log("[TrackProgress] Using cached data");
            setTrackprogress(data);
            return data;
          }
        }
      } else {
        console.log("[TrackProgress] Force refresh - bypassing cache");
      }

      const response = await fetch(`/api/getpatient?patientId=${userId}`);
      if (!response.ok) {
        throw new Error(`API Error: ${response.status}`);
      }

      const data = await response.json();
      console.log("[TrackProgress] API response:", data);

      // Update state and cache
      setTrackprogress(data);
      localStorage.setItem(
        TRACKPROGRESS_CACHE_KEY,
        JSON.stringify({
          data,
          timestamp: Date.now(),
          userId,
        })
      );

      return data;
    } catch (error) {
      console.error("[TrackProgress] Fetch error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize app with user-specific data
  useEffect(() => {
    if (initialized) return;

    const initializeApp = async () => {
      try {
        const storedUser = localStorage.getItem("user");
        if (!storedUser) {
          clearAllData();
          return;
        }

        const { uid: userId, role, status } = JSON.parse(storedUser);

        if (role === "doctor") {
          handleDoctorRouting(status);
        } else if (role === "patient") {
          await handlePatientInitialization(userId);
        }
      } catch (error) {
        console.error("Initialization error:", error);
        router.push("/auth");
      } finally {
        setInitialized(true);
        setLoading(false);
      }
    };

    const clearAllData = () => {
      localStorage.removeItem(RECOMMENDATIONS_CACHE_KEY);
      localStorage.removeItem(TRACKPROGRESS_CACHE_KEY);
      localStorage.removeItem(CURRENT_USER_KEY);
      setRecommendations(null);
      setTrackprogress(null);
      setCurrentUserId(null);
    };

    const handleDoctorRouting = (status) => {
      if (status === "verified") {
        router.push("/doctor/dashboard");
      } else if (status === "pending") {
        router.push("/doctor/pending");
      }
    };

    const handlePatientInitialization = async (userId) => {
      // Clear any existing data if user changed
      const lastUser = localStorage.getItem(CURRENT_USER_KEY);
      if (lastUser && lastUser !== userId) {
        console.log(
          `[Init] User changed from ${lastUser} to ${userId} - clearing data`
        );
        clearAllData();
      }

      // Store current user
      localStorage.setItem(CURRENT_USER_KEY, userId);
      setCurrentUserId(userId);

      // Fetch fresh data (will use Firestore cache if available)
      await refreshAllData(userId);
    };

    initializeApp();
  }, [initialized, router, fetchRecommendations, fetchTrackProgress]);

  // Manual data fetching functions
  const recommendationData = async (patientId) => {
    try {
      const data = await fetchRecommendations(patientId);
      return { success: true, data };
    } catch (error) {
      console.error("Recommendation error:", error);
      return { success: false, error: error.message };
    }
  };

  const trackprogressData = async (userId, forceRefresh = false) => {
    try {
      const data = await fetchTrackProgress(userId, forceRefresh);
      return { success: true, data };
    } catch (error) {
      console.error("Track progress error:", error);
      return { success: false, error: error.message };
    }
  };

  // Enhanced upload function with aggressive trackprogress refresh
  const uploadPatientData = async (formData, files) => {
    try {
      setLoading(true);
      console.log("[Upload] Starting upload process");

      const formDataToSend = new FormData();
      files.forEach((file) => formDataToSend.append("files", file));

      // Append form data
      Object.entries(formData).forEach(([key, value]) => {
        formDataToSend.append(key, value);
      });

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formDataToSend,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || "Upload failed");
      }

      const result = await response.json();
      console.log("[Upload] Success:", result);

      // AGGRESSIVE UPDATE: Clear all caches and force refresh after upload
      if (formData.userId) {
        console.log("[Upload] Clearing ALL caches and forcing aggressive refresh");
        
        // Clear recommendations cache from Firestore
        const patientRef = doc(db, "patients", formData.userId);
        await updateDoc(patientRef, {
          recommendations: null,
          recommendationsGeneratedAt: null,
          lastUpdated: serverTimestamp()
        });
        
        // Clear ALL localStorage caches
        localStorage.removeItem(RECOMMENDATIONS_CACHE_KEY);
        localStorage.removeItem(TRACKPROGRESS_CACHE_KEY);
        
        // Force refresh trackprogress immediately (bypass cache)
        console.log("[Upload] Force refreshing track progress data");
        await fetchTrackProgress(formData.userId, true); // Force refresh = true
        
        // Then fetch recommendations (will use cache logic)
        await fetchRecommendations(formData.userId);
      }

      return { success: true, data: result };
    } catch (error) {
      console.error("[Upload] Error:", error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Helper function to refresh all data with optional force refresh
  const refreshAllData = async (userId, forceRefresh = false) => {
    try {
      await Promise.all([
        fetchRecommendations(userId),
        fetchTrackProgress(userId, forceRefresh),
      ]);
      console.log("[Refresh] Data refreshed successfully");
    } catch (error) {
      console.error("[Refresh] Error:", error);
      throw error;
    }
  };

  // Function to force refresh trackprogress specifically
  const forceRefreshTrackProgress = async (userId) => {
    try {
      console.log("[Force Refresh TrackProgress] Clearing cache and fetching fresh data");
      
      // Clear from localStorage
      localStorage.removeItem(TRACKPROGRESS_CACHE_KEY);
      
      // Fetch fresh data
      const freshData = await fetchTrackProgress(userId, true);
      
      return { success: true, data: freshData };
    } catch (error) {
      console.error("[Force Refresh TrackProgress] Error:", error);
      return { success: false, error: error.message };
    }
  };

  // Function to force clear recommendation cache and generate new ones
  const forceRegenerateRecommendations = async (userId) => {
    try {
      console.log("[Force Regenerate] Clearing cache and generating new recommendations");
      
      // Clear from Firestore
      const patientRef = doc(db, "patients", userId);
      await updateDoc(patientRef, {
        recommendations: null,
        recommendationsGeneratedAt: null,
        lastUpdated: serverTimestamp()
      });
      
      // Clear from localStorage
      localStorage.removeItem(RECOMMENDATIONS_CACHE_KEY);
      
      // Fetch fresh recommendations
      const newRecommendations = await fetchRecommendations(userId);
      
      return { success: true, data: newRecommendations };
    } catch (error) {
      console.error("[Force Regenerate] Error:", error);
      return { success: false, error: error.message };
    }
  };

  // Function to check if recommendations exist and when they were last generated
  const getRecommendationStatus = async (userId) => {
    try {
      const patientRef = doc(db, "patients", userId);
      const patientDoc = await getDoc(patientRef);
      
      if (patientDoc.exists()) {
        const { recommendations, recommendationsGeneratedAt } = patientDoc.data();
        
        return {
          exists: !!recommendations,
          lastGenerated: recommendationsGeneratedAt,
          needsRefresh: needsRecommendationRefresh(recommendationsGeneratedAt),
          data: recommendations
        };
      }
      
      return { exists: false, needsRefresh: true };
    } catch (error) {
      console.error("[Recommendation Status] Error:", error);
      return { exists: false, needsRefresh: true, error: error.message };
    }
  };

  const value = {
    recommendations,
    trackprogress,
    loading,
    currentUserId,
    recommendationData,
    trackprogressData,
    uploadPatientData,
    refreshData: refreshAllData,
    forceRegenerateRecommendations,
    forceRefreshTrackProgress, // NEW: Force refresh track progress
    getRecommendationStatus,
    clearCache: () => {
      localStorage.removeItem(RECOMMENDATIONS_CACHE_KEY);
      localStorage.removeItem(TRACKPROGRESS_CACHE_KEY);
      localStorage.removeItem(CURRENT_USER_KEY);
      setRecommendations(null);
      setTrackprogress(null);
      setCurrentUserId(null);
    },
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error("useData must be used within a DataProvider");
  }
  return context;
}