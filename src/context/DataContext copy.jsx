"use client";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { useRouter } from "next/navigation";
import { auth } from "../lib/firebase";

export const DataContext = createContext();

export function DataProvider({ children }) {
  const [recommendations, setRecommendations] = useState(null);
  const [trackprogress, setTrackprogress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const [currentUserId, setCurrentUserId] = useState(null); // Track current user ID
  const router = useRouter();

  // Cache keys for localStorage
  const RECOMMENDATIONS_CACHE_KEY = "recommendations_cache";
  const TRACKPROGRESS_CACHE_KEY = "trackprogress_cache";
  const RECOMMENDATIONS_PERMANENT_KEY = "recommendations_permanent";
  const CURRENT_USER_KEY = "current_data_user"; // To track which user the data belongs to
  const CACHE_EXPIRY_MS = 30 * 60 * 1000; // 30 minutes cache expiry

  // STRICT recommendation fetcher - checks user ID match
  const fetchRecommendations = useCallback(async (userId) => {
    try {
      setLoading(true);
      console.log(`[Recommendations] Fetching for user: ${userId}`);

      // Clear cache if user changed (safety check)
      const lastUser = localStorage.getItem(CURRENT_USER_KEY);
      if (lastUser && lastUser !== userId) {
        console.log(
          `[Recommendations] User changed from ${lastUser} to ${userId} - clearing cache`
        );
        localStorage.removeItem(RECOMMENDATIONS_CACHE_KEY);
        localStorage.removeItem(RECOMMENDATIONS_PERMANENT_KEY);
      }

      // Store current user ID
      localStorage.setItem(CURRENT_USER_KEY, userId);
      setCurrentUserId(userId);

      // Check permanent cache (never expires) - must match current user
      const permanentCache = localStorage.getItem(
        RECOMMENDATIONS_PERMANENT_KEY
      );
      if (permanentCache) {
        const { data, userId: cachedUserId } = JSON.parse(permanentCache);
        if (cachedUserId === userId) {
          console.log(
            "[Recommendations] Using PERMANENT cached data - NO API CALL"
          );
          setRecommendations(data);
          return data;
        }
      }

      // Check regular cache (with expiry) - must match current user
      const cached = localStorage.getItem(RECOMMENDATIONS_CACHE_KEY);
      if (cached) {
        const { data, timestamp, userId: cachedUserId } = JSON.parse(cached);
        if (
          cachedUserId === userId &&
          Date.now() - timestamp < CACHE_EXPIRY_MS
        ) {
          console.log("[Recommendations] Using cached data - NO API CALL");
          setRecommendations(data);

          // Also save to permanent cache
          localStorage.setItem(
            RECOMMENDATIONS_PERMANENT_KEY,
            JSON.stringify({ data, userId })
          );
          return data;
        }
      }

      // No valid cache found - make API call
      console.log("[Recommendations] NO VALID CACHE - Making API call");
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

      // Update state
      setRecommendations(data);

      // Save to BOTH regular cache AND permanent cache
      const cacheData = { data, timestamp: Date.now(), userId };
      localStorage.setItem(
        RECOMMENDATIONS_CACHE_KEY,
        JSON.stringify(cacheData)
      );
      localStorage.setItem(
        RECOMMENDATIONS_PERMANENT_KEY,
        JSON.stringify({ data, userId })
      );

      console.log("[Recommendations] Data saved to both caches");
      return data;
    } catch (error) {
      console.error("[Recommendations] Fetch error:", error);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  // Track progress fetcher with user ID check
  const fetchTrackProgress = useCallback(async (userId) => {
    try {
      setLoading(true);
      console.log(`[TrackProgress] Fetching for user: ${userId}`);

      // Clear cache if user changed (safety check)
      const lastUser = localStorage.getItem(CURRENT_USER_KEY);
      if (lastUser && lastUser !== userId) {
        console.log(
          `[TrackProgress] User changed from ${lastUser} to ${userId} - clearing cache`
        );
        localStorage.removeItem(TRACKPROGRESS_CACHE_KEY);
      }

      // Store current user ID
      localStorage.setItem(CURRENT_USER_KEY, userId);
      setCurrentUserId(userId);

      // Check cache first - must match current user
      const cached = localStorage.getItem(TRACKPROGRESS_CACHE_KEY);
      if (cached) {
        const { data, timestamp, userId: cachedUserId } = JSON.parse(cached);
        if (
          cachedUserId === userId &&
          Date.now() - timestamp < CACHE_EXPIRY_MS
        ) {
          console.log("[TrackProgress] Using cached data");
          setTrackprogress(data);
          return data;
        }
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
      // NOTE: NOT clearing permanent cache on purpose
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

      // Load from cache if valid
      loadValidCache(userId);

      // Fetch fresh data (recommendations will use cache if available)
      await refreshAllData(userId);
    };

    const loadValidCache = (userId) => {
      // Check permanent cache first for recommendations
      const permanentCache = localStorage.getItem(
        RECOMMENDATIONS_PERMANENT_KEY
      );
      if (permanentCache) {
        const { data, userId: cachedUserId } = JSON.parse(permanentCache);
        if (cachedUserId === userId) {
          console.log("[Init] Loading recommendations from permanent cache");
          setRecommendations(data);
        }
      } else {
        // Check regular cache
        const cachedRecs = localStorage.getItem(RECOMMENDATIONS_CACHE_KEY);
        if (cachedRecs) {
          const {
            data,
            timestamp,
            userId: cachedUserId,
          } = JSON.parse(cachedRecs);
          if (
            cachedUserId === userId &&
            Date.now() - timestamp < CACHE_EXPIRY_MS
          ) {
            setRecommendations(data);
          }
        }
      }

      // Check track progress cache
      const cachedProgress = localStorage.getItem(TRACKPROGRESS_CACHE_KEY);
      if (cachedProgress) {
        const {
          data,
          timestamp,
          userId: cachedUserId,
        } = JSON.parse(cachedProgress);
        if (
          cachedUserId === userId &&
          Date.now() - timestamp < CACHE_EXPIRY_MS
        ) {
          setTrackprogress(data);
        }
      }
    };

    const refreshAllData = async (userId) => {
      try {
        await Promise.all([
          fetchRecommendations(userId), // Will use cache if available
          fetchTrackProgress(userId),
        ]);
      } catch (error) {
        console.error("Error refreshing data:", error);
      }
    };

    initializeApp();
  }, [initialized, router, fetchRecommendations, fetchTrackProgress]);

  // ... rest of your code remains the same (recommendationData, trackprogressData, uploadPatientData, etc.)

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
 const trackprogressData = async (userId) => {
    try {
      const data = await fetchTrackProgress(userId);
      return { success: true, data };
    } catch (error) {
      console.error("Track progress error:", error);
      return { success: false, error: error.message };
    }
  };
  // Enhanced upload function with automatic refresh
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

      // Refresh data after successful upload
      if (formData.userId) {
        console.log("[Upload] Refreshing data for user:", formData.userId);
        await refreshAllData(formData.userId);
      }

      return { success: true, data: result };
    } catch (error) {
      console.error("[Upload] Error:", error);
      return { success: false, error: error.message };
    } finally {
      setLoading(false);
    }
  };

  // Helper function to refresh all data
  const refreshAllData = async (userId) => {
    try {
      await Promise.all([
        fetchRecommendations(userId), // Will use cache if available
        fetchTrackProgress(userId),
      ]);
      console.log("[Refresh] Data refreshed successfully");
    } catch (error) {
      console.error("[Refresh] Error:", error);
      throw error;
    }
  };

  // Function to force clear recommendation cache (use with caution)
  const clearRecommendationCache = () => {
    localStorage.removeItem(RECOMMENDATIONS_CACHE_KEY);
    localStorage.removeItem(RECOMMENDATIONS_PERMANENT_KEY);
    setRecommendations(null);
    console.log("[Cache] Recommendation cache cleared");
  };

  // Function to check if recommendations exist in cache
  const hasRecommendationCache = (userId) => {
    const permanentCache = localStorage.getItem(RECOMMENDATIONS_PERMANENT_KEY);
    if (permanentCache) {
      const { userId: cachedUserId } = JSON.parse(permanentCache);
      return cachedUserId === userId;
    }
    return false;
  };

  const value = {
    recommendations,
    trackprogress,
    loading,
    currentUserId, // Expose current user ID
    recommendationData,
    trackprogressData,
    uploadPatientData,
    refreshData: refreshAllData,
    clearCache: () => {
      localStorage.removeItem(RECOMMENDATIONS_CACHE_KEY);
      localStorage.removeItem(TRACKPROGRESS_CACHE_KEY);
      localStorage.removeItem(CURRENT_USER_KEY);
      // NOTE: NOT clearing permanent cache
      setRecommendations(null);
      setTrackprogress(null);
      setCurrentUserId(null);
    },
    clearRecommendationCache,
    hasRecommendationCache,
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