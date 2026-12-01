import Navbar from "../components/Navbar";
import Avatar from "../components/Avatar";
import ToggleRow from "../components/ToggleRow";
import ThresholdButton from "../components/ThresholdButton";
import TrackedFlightRow from "../components/TrackedFlightRow";
import AlertRow from "../components/AlertRow";
import EmptyState from "../components/EmptyState";
import Button from "../components/Button";
import { useNavigate } from "react-router";
import { getFlightsByIds, getSettings, saveSettings } from "../services/api";
import { useEffect, useState } from "react";
import supabase from "../services/supabase";

const planeIcon = (
  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z" />
  </svg>
);

function DashboardPage({ user, setUser, trackedFlights, onToggleTracked }) {
    const navigate = useNavigate();
    const [settings, setSettings] = useState({ emailAlerts: false, weeklySummary: false, threshold: 10 });

    useEffect(() => {
        async function loadSettings() {
            try {
                const loaded = await getSettings();
                setSettings(loaded);
            } catch (error) {
                console.error(error);
            }
        }
        loadSettings();
    }, []);

    async function updateSetting(changes) {
        const next = { ...settings, ...changes };
        setSettings(next);
        try {
            await saveSettings(next);
        } catch (error) {
            console.error(error);
        }
    }

    const [loadedFlights, setLoadedFlights] = useState([]);

    useEffect(() => {
        async function loadTracked() {
            try {
                const found = await getFlightsByIds(trackedFlights);
                setLoadedFlights(found);
            } catch (error) {
                setLoadedFlights([]);
            }
        }
        loadTracked();
    }, [trackedFlights]);

    const trackedList = loadedFlights.filter((flight) => {
        return trackedFlights.includes(flight.id);
    });
    const alerts = [
        { id: 0, message: "DL 1244 JFK to LAX dropped to $230", timeAgo: "2 hours ago" },
        { id: 1, message: "DL 1422 LAX to JFK dropped to $250", timeAgo: "Yesterday" },
        { id: 2, message: "AC 764 YOW to YVR dropped to $385", timeAgo: "2 days ago" },
    ];
    const thresholds = [10, 25, 50];

    return (
        <div className="animate-pageIn">
            <Navbar user={user}></Navbar>

            <div className="flex max-w-350 mx-auto p-20 gap-10 ">
                {/* --------------------------------------Card div -------------------------------------- */}
                <div className="w-80 border border-gray-800 self-start bg-surfaceColor rounded-3xl p-5">
                    <div className="flex items-center gap-4 pb-8">
                        <div className="shrink-0">
                            <Avatar name={user.name} />
                        </div>
                        <div className="font-inter min-w-0">
                            <h1 className="text-gray-200 font-medium text-xl truncate">{user.name}</h1>
                            <h4 className="text-gray-500 font-medium text-sm truncate">{user.email}</h4>
                        </div>
                    </div>

                    <div className="h-px bg-gray-800"></div>
                    <h3 className="pt-4 text-gray-200 font-semibold pb-4">Alert Settings</h3>
                    <ToggleRow title="Email alerts" description="Get an email when a tracked price drops" isOn={settings.emailAlerts} onToggle={() => updateSetting({ emailAlerts: settings.emailAlerts ? false : true })} />
                    <ToggleRow title="Weekly Summary" description="A Monday recap of every flight you track" isOn={settings.weeklySummary} onToggle={() => updateSetting({ weeklySummary: settings.weeklySummary ? false : true })} />

                    <div className="flex flex-col gap-1 pt-7 pb-8">
                        <h3 className=" text-gray-200 ">Alert me when a price drops by</h3>
                        <div className="grid grid-cols-3 gap-3 pt-3">
                            {thresholds.map((amount) => {
                                return (
                                    <ThresholdButton
                                        key={amount}
                                        price={amount}
                                        isSelected={settings.threshold === amount}
                                        onClick={() => updateSetting({ threshold: amount })}
                                    />
                                );
                            })}
                        </div>
                    </div>
                    <div className="h-px bg-gray-800"></div>
                    <Button text="Sign Out" variant="secondary" className="w-full mt-6" onClick={async () => { await supabase.auth.signOut(); setUser(null); navigate("/"); }}></Button>
                </div>

                {/* --------------------------------------Right column -------------------------------------- */}
                <div className="flex flex-1 flex-col gap-4 min-w-0 ">
                    <div className="grid grid-cols-2 items-center  font-inter pb-15 ">
                        <h2 className="text-gray-200 text-4xl font-semibold">Tracked Flights</h2>
                        <Button text="Track a new Flight" className="w-60 justify-self-end" onClick={() => navigate("/")}></Button>
                    </div>

                    {trackedList.length > 0 && (
                        <div className="overflow-x-auto pb-5 scroll-bar-x">
                            <div className="min-w-250">
                                <div className="gap-8 py-5 grid grid-cols-[1fr_1.5fr_2fr_1fr_1fr_2fr_160px] items-center font-inter text-gray-600" >
                                    <div>Flight</div>
                                    <div>Route</div>
                                    <div>Departs</div>
                                    <div className="text-right">Tracked</div>
                                    <div className="text-right">Now</div>
                                    <div>Change</div>
                                    <div></div>
                                </div>
                                <div className="h-px bg-gray-900"></div>

                                {trackedList.map((flight) => {
                                    return (
                                        <TrackedFlightRow
                                            key={flight.id}
                                            flightNo={flight.flightNo}
                                            from={flight.from}
                                            to={flight.to}
                                            departs={flight.departTime}
                                            tracked={flight.price + flight.priceDrop}
                                            now={flight.price}
                                            change={flight.priceDrop}
                                            onStop={() => onToggleTracked(flight.id)}
                                        />
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {trackedList.length === 0 && (
                        <EmptyState
                            icon={planeIcon}
                            title="You are not tracking any flights"
                            message="Search a route and press Track. We will watch the price and list it here."
                            action={
                                <Button
                                    text="Search flights"
                                    variant="secondary"
                                    onClick={() => navigate("/")}
                                />
                            }
                        />
                    )}

                    <div>
                        <h2 className="text-white text-2xl font-inter py-3 font-semibold pt-10">Recent Alerts</h2>
                        {alerts.map((alert) => {
                            return (
                                <AlertRow
                                    key={alert.id}
                                    message={alert.message}
                                    timeAgo={alert.timeAgo}
                                />
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default DashboardPage;