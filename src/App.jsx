import SearchPage from "./pages/SearchPage";
import DashboardPage from "./pages/DashboardPage";
import PlayGround  from "./pages/PlayGround";
import { Route, Routes, Navigate } from "react-router";
import { useState, useEffect } from "react";
import Background from "./components/Background";
import supabase from "./services/supabase";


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

function toggleTracked(id){
  if(trackedFlights.includes(id)){
    setTrackedFlight(trackedFlights.filter((flightId)=>{return flightId !== id;}));
  }else{
    setTrackedFlight([...trackedFlights,id]);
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