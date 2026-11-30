import SearchPage from "./pages/SearchPage";
import DashboardPage from "./pages/DashboardPage";
import PlayGround  from "./pages/PlayGround";
import { Route, Routes, Navigate } from "react-router";
import { useState } from "react";
import Background from "./components/Background";


function App() {
  const [user, setUser] = useState(null);
  const [trackedFlights, setTrackedFlight]=useState([]);

function toggleTracked(id){
  if(trackedFlights.includes(id)){
    setTrackedFlight(trackedFlights.filter((flightId)=>{return flightId !== id;}));
  }else{
    setTrackedFlight([...trackedFlights,id]);
  }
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
