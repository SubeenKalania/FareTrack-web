import supabase from "./supabase";
import { format, differenceInCalendarDays } from "date-fns";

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

function toTracked(row) {
  return {
    id: row.flight_key,
    date: row.depart_date,
    airline: row.airline,
    flightNo: row.flight_no,
    from: row.from_code,
    to: row.to_code,
    departTime: row.depart_time,
    arriveTime: row.arrive_time,
    arrivalDayOffset: row.arrival_day_offset,
    duration: row.duration,
    stops: row.stops,
    legs: row.legs,
    price: row.current_price,
    priceDrop: row.tracked_price - row.current_price,
  };
}

export async function getTrackedFlights() {
  const { data, error } = await supabase
    .from("tracked_flights")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Could not load tracked flights");
  }

  return data.map((row) => toTracked(row));
}

export async function trackFlight(flight) {
  const { error } = await supabase.from("tracked_flights").insert({
    flight_key: flight.id,
    flight_no: flight.flightNo,
    airline: flight.airline,
    from_code: flight.from,
    to_code: flight.to,
    depart_date: flight.date,
    depart_time: flight.departTime,
    arrive_time: flight.arriveTime,
    arrival_day_offset: flight.arrivalDayOffset,
    duration: flight.duration,
    stops: flight.stops,
    legs: flight.legs,
    tracked_price: flight.price,
    current_price: flight.price,
  });

  if (error) {
    throw new Error("Could not track flight");
  }
}

export async function untrackFlight(flightKey) {
  const { error } = await supabase
    .from("tracked_flights")
    .delete()
    .eq("flight_key", flightKey);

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

function parseTime(text) {
  return new Date(text.replace(" ", "T"));
}

function formatMinutes(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  return hours === 0 ? minutes + "m" : hours + "h " + minutes + "m";
}

function toLiveFlight(option, date) {
  const legs = option.flights;
  const first = legs[0];
  const last = legs[legs.length - 1];
  const departs = new Date(first.departure_airport.time.replace(" ", "T"));
  const arrives = new Date(last.arrival_airport.time.replace(" ", "T"));
  const hours = Math.floor(option.total_duration / 60);
  const minutes = option.total_duration % 60;

  return {
    id: legs.map((leg) => leg.flight_number).join("+") + "|" + date,
    date: date,
    airline: first.airline,
    flightNo:
      legs.length === 1
        ? first.flight_number
        : first.flight_number + " +" + (legs.length - 1),
    from: first.departure_airport.id,
    to: last.arrival_airport.id,
    departTime: format(departs, "h:mm a"),
    arriveTime: format(arrives, "h:mm a"),
    arrivalDayOffset: differenceInCalendarDays(arrives, departs),
    duration: hours === 0 ? minutes + "m" : hours + "h " + minutes + "m",
    stops: legs.length - 1,
    legs: legs.map((leg, index) => {
      const layover = option.layovers ? option.layovers[index] : null;
      return {
        flightNo: leg.flight_number,
        airline: leg.airline,
        airplane: leg.airplane,
        from: leg.departure_airport.id,
        fromName: leg.departure_airport.name,
        departTime: format(parseTime(leg.departure_airport.time), "h:mm a"),
        to: leg.arrival_airport.id,
        toName: leg.arrival_airport.name,
        arriveTime: format(parseTime(leg.arrival_airport.time), "h:mm a"),
        arriveDayOffset: differenceInCalendarDays(parseTime(leg.arrival_airport.time), departs),
        duration: formatMinutes(leg.duration),
        layover: layover ? formatMinutes(layover.duration) + " layover in " + layover.name : "",
      };
    }),
    price: option.price,
    priceDrop: 0,
  };
}

export async function searchLive(from, to, date) {
  const { data, error } = await supabase.functions.invoke("search-flights", {
    body: { from, to, date },
  });

  if (error) {
    let body = null;
    try {
      body = await error.context.json();
    } catch (readError) {
      body = null;
    }

    if (body !== null && body.error === "limit_reached") {
      throw new Error("limit_reached");
    }

    throw new Error("Could not search live flights");
  }

  return data.bestFlights
    .concat(data.otherFlights)
    .map((option) => toLiveFlight(option, date));
}