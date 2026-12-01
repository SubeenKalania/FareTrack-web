import SearchPage from "./pages/SearchPage";
import DashboardPage from "./pages/DashboardPage";
import PlayGround  from "./pages/PlayGround";
import { Route, Routes, Navigate } from "react-router";
import { useState, useEffect } from "react";
import Background from "./components/Background";
import supabase from "./services/supabase";
import { getTrackedFlights, trackFlight, untrackFlight } from "./services/api";


function App() {
  const [user, setUser] = useState(null);
  const [trackedFlights, setTrackedFlight]=useState([]);
  const [authLoading, setAuthLoading] = useState(true);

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

  async function toggleTracked(flight) {
    try {
      if (trackedFlights.some((tracked) => tracked.id === flight.id)) {
        await untrackFlight(flight.id);
        setTrackedFlight(trackedFlights.filter((tracked) => { return tracked.id !== flight.id; }));
      } else {
        await trackFlight(flight);
        setTrackedFlight([...trackedFlights, flight]);
      }
    } catch (error) {
      console.error(error);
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
          element={<SearchPage user={user} setUser={setUser} trackedFlights={trackedFlights} onToggleTracked={toggleTracked}/>}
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
    </>
  );
}

export default App;