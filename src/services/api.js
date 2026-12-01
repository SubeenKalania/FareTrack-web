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