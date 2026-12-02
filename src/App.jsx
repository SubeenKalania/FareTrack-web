import SearchPage from "./pages/SearchPage";
import DashboardPage from "./pages/DashboardPage";
import PlayGround  from "./pages/PlayGround";
import { Route, Routes, Navigate } from "react-router";
import { useState, useEffect } from "react";
import Background from "./components/Background";
import supabase from "./services/supabase";
import { getTrackedFlights, trackFlight, untrackFlight } from "./services/api";

const MAX_TRACKED = 3;

function App() {
  const [user, setUser] = useState(null);
  const [trackedFlights, setTrackedFlight]=useState([]);
  const [authLoading, setAuthLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [searchQuery, setSearchQuery] = useState(null);
  const [searchStatus, setSearchStatus] = useState("idle");
  const [searchResults, setSearchResults] = useState([]);

  useEffect(() => {
    async function restoreSession() {
      const { data } = await supabase.auth.getSession();

      if (data.session) {
        setUser({
          name: data.session.user.user_metadata.name,
          email: data.session.user.email,
        });
      }

      setAuthLoading(false);
    }

    restoreSession();
  }, []);

  useEffect(() => {
    async function loadTracked() {
      if (user === null) {
        setTrackedFlight([]);
        return;
      }

      try {
        const flights = await getTrackedFlights();
        setTrackedFlight(flights);
      } catch (error) {
        setTrackedFlight([]);
      }
    }

    loadTracked();
  }, [user]);

  function showNotice(message) {
    setNotice(message);
    setTimeout(() => {
      setNotice("");
    }, 3500);
  }

  async function toggleTracked(flight) {
    const alreadyTracked = trackedFlights.some((tracked) => tracked.id === flight.id);

    if (!alreadyTracked && trackedFlights.length >= MAX_TRACKED) {
      showNotice("You can track up to " + MAX_TRACKED + " flights. Stop tracking one to add another.");
      return;
    }

    try {
      if (alreadyTracked) {
        await untrackFlight(flight.id);
        setTrackedFlight(trackedFlights.filter((tracked) => { return tracked.id !== flight.id; }));
      } else {
        await trackFlight(flight);
        setTrackedFlight([...trackedFlights, flight]);
      }
    } catch (error) {
      console.error(error);
      showNotice("Something went wrong. Please try again.");
    }
  }

  if (authLoading) {
    return null;
  }

  return (
    <>
    <Background />
      <Routes>
        <Route
          path="/"
          element={
            <SearchPage
              user={user}
              setUser={setUser}
              trackedFlights={trackedFlights}
              onToggleTracked={toggleTracked}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              status={searchStatus}
              setStatus={setSearchStatus}
              results={searchResults}
              setResults={setSearchResults}
            />
          }
        />
        <Route
          path="/dashboard"
          element={
            user ? (
              <DashboardPage user={user} setUser={setUser} trackedFlights={trackedFlights} onToggleTracked={toggleTracked}/>
            ) : (
              <Navigate to="/" />
            )
          }
        />
        {import.meta.env.DEV && (
          <Route path="/playground"
        element={<PlayGround />}></Route>
        )}
      </Routes>

      {notice !== "" && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 animate-dropdown bg-red-950/10 border border-red-800 text-red-400 font-inter px-5 py-3 rounded-2xl shadow-lg">
          {notice}
        </div>
      )}
    </>
  );
}

export default App;