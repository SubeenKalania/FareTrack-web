import supabase from "./supabase";

function toFlight(row) {
  return {
    id: row.id,
    airline: row.airline,
    flightNo: row.flight_no,
    from: row.from_code,
    to: row.to_code,
    departTime: row.depart_time,
    arriveTime: row.arrive_time,
    arrivalDayOffset: row.arrival_day_offset,
    duration: row.duration,
    stops: row.stops,
    price: row.price,
    priceDrop: row.price_drop,
  };
}

export async function searchFlights(from, to) {
  const { data, error } = await supabase
    .from("flights")
    .select("*")
    .eq("from_code", from)
    .eq("to_code", to);

  if (error) {
    console.error(error);
    throw new Error("Could not load flights");
  }

  return data.map((row) => toFlight(row));
}

export async function getFlightsByIds(ids) {
  if (ids.length === 0) {
    return [];
  }

  const { data, error } = await supabase
    .from("flights")
    .select("*")
    .in("id", ids);

  if (error) {
    throw new Error("Could not load tracked flights");
  }

  return data.map((row) => toFlight(row));
}

export async function getTrackedIds() {
  const { data, error } = await supabase
    .from("tracked_flights")
    .select("flight_id");

  if (error) {
    throw new Error("Could not load tracked flights");
  }

  return data.map((row) => row.flight_id);
}

export async function trackFlight(flightId) {
  const { error } = await supabase
    .from("tracked_flights")
    .insert({ flight_id: flightId });

  if (error) {
    throw new Error("Could not track flight");
  }
}

export async function untrackFlight(flightId) {
  const { error } = await supabase
    .from("tracked_flights")
    .delete()
    .eq("flight_id", flightId);

  if (error) {
    throw new Error("Could not stop tracking flight");
  }
}

export async function getSettings() {
  const { data, error } = await supabase
    .from("user_settings")
    .select("*")
    .maybeSingle();

  if (error) {
    throw new Error("Could not load settings");
  }

  if (data === null) {
    return { emailAlerts: false, weeklySummary: false, threshold: 10 };
  }

  return {
    emailAlerts: data.email_alerts,
    weeklySummary: data.weekly_summary,
    threshold: data.alert_threshold,
  };
}

export async function saveSettings(settings) {
  const { error } = await supabase.from("user_settings").upsert({
    email_alerts: settings.emailAlerts,
    weekly_summary: settings.weeklySummary,
    alert_threshold: settings.threshold,
    updated_at: new Date().toISOString(),
  });

  if (error) {
    throw new Error("Could not save settings");
  }
}

export async function getAlerts() {
  const { data, error } = await supabase
    .from("alerts")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    throw new Error("Could not load alerts");
  }

  return data.map((row) => {
    return {
      id: row.id,
      message: row.message,
      priceDrop: row.price_drop,
      createdAt: row.created_at,
    };
  });
}

export async function deleteAlert(alertId) {
  const { error } = await supabase.from("alerts").delete().eq("id", alertId);

  if (error) {
    throw new Error("Could not delete alert");
  }
}