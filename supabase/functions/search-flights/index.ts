import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

export default {
  fetch: withSupabase({ auth: ["user","publishable"] }, async (req) => {
    const { from, to, date } = await req.json();

    if (
      !/^[A-Z]{3}$/.test(from) ||
      !/^[A-Z]{3}$/.test(to) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return Response.json({ error: "Invalid search" }, { status: 400 });
    }

    const url = new URL("https://serpapi.com/search.json");
    url.searchParams.set("engine", "google_flights");
    url.searchParams.set("type", "2");
    url.searchParams.set("departure_id", from);
    url.searchParams.set("arrival_id", to);
    url.searchParams.set("outbound_date", date);
    url.searchParams.set("currency", "USD");
    url.searchParams.set("api_key", Deno.env.get("SERPAPI_KEY") || "");

    const response = await fetch(url);

    if (!response.ok) {
      return Response.json({ error: "Flight search failed" }, { status: 502 });
    }

    const data = await response.json();

    return Response.json({
      bestFlights: data.best_flights || [],
      otherFlights: data.other_flights || [],
      priceInsights: data.price_insights || null,
    });
  }),
};