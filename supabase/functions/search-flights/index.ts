import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";

const CACHE_HOURS = 6;
const DAILY_LIMIT = 6;

export default {
  fetch: withSupabase({ auth: ["user", "publishable"] }, async (req, ctx) => {
    const { from, to, date } = await req.json();

    if (
      !/^[A-Z]{3}$/.test(from) ||
      !/^[A-Z]{3}$/.test(to) ||
      !/^\d{4}-\d{2}-\d{2}$/.test(date)
    ) {
      return Response.json({ error: "Invalid search" }, { status: 400 });
    }

    const cacheKey = from + "|" + to + "|" + date;
    const oldest = new Date(Date.now() - CACHE_HOURS * 60 * 60 * 1000).toISOString();

    const { data: cached } = await ctx.supabaseAdmin
      .from("search_cache")
      .select("results")
      .eq("cache_key", cacheKey)
      .gte("created_at", oldest)
      .maybeSingle();

    if (cached) {
      return Response.json(cached.results);
    }

    const today = new Date().toISOString().slice(0, 10);

    const { data: usage } = await ctx.supabaseAdmin
      .from("search_usage")
      .select("count")
      .eq("day", today)
      .maybeSingle();

    const used = usage ? usage.count : 0;

    if (used >= DAILY_LIMIT) {
      return Response.json({ error: "limit_reached" }, { status: 429 });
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

    const result = {
      bestFlights: data.best_flights || [],
      otherFlights: data.other_flights || [],
      priceInsights: data.price_insights || null,
    };

    await ctx.supabaseAdmin
      .from("search_usage")
      .upsert({ day: today, count: used + 1 });

    await ctx.supabaseAdmin
      .from("search_cache")
      .upsert({
        cache_key: cacheKey,
        results: result,
        created_at: new Date().toISOString(),
      });

    return Response.json(result);
  }),
};