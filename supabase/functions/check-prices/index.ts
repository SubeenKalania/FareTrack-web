import "@supabase/functions-js/edge-runtime.d.ts";
import { withSupabase } from "@supabase/server";
import nodemailer from "npm:nodemailer@6.9.16";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: Deno.env.get("GMAIL_USER"),
    pass: Deno.env.get("GMAIL_APP_PASSWORD"),
  },
});

async function searchRoute(from: string, to: string, date: string) {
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
    return null;
  }

  const data = await response.json();
  return (data.best_flights || []).concat(data.other_flights || []);
}

function flightKey(option: any, date: string) {
  return option.flights.map((leg: any) => leg.flight_number).join("+") + "|" + date;
}

export default {
  fetch: withSupabase({ auth: "secret" }, async (_req, ctx) => {
    const cutoff = new Date(Date.now() - 70 * 60 * 60 * 1000).toISOString();
    const today = new Date().toISOString().slice(0, 10);

    const { data: due, error } = await ctx.supabaseAdmin
      .from("tracked_flights")
      .select("*")
      .gte("depart_date", today)
      .or("last_checked_at.is.null,last_checked_at.lt." + cutoff);

    if (error) {
      return Response.json({ error: "Could not load tracked flights" }, { status: 500 });
    }

    console.log("due rows:", due.length);

    const { data: settingsRows } = await ctx.supabaseAdmin
      .from("user_settings")
      .select("user_id, alert_threshold, email_alerts");

    const thresholds: Record<string, number> = {};
    const emailOn: Record<string, boolean> = {};
    (settingsRows || []).forEach((row) => {
      thresholds[row.user_id] = row.alert_threshold;
      emailOn[row.user_id] = row.email_alerts;
    });

    const groups: Record<string, any[]> = {};

    due.forEach((row) => {
      const key = row.from_code + "|" + row.to_code + "|" + row.depart_date;
      if (!groups[key]) {
        groups[key] = [];
      }
      groups[key].push(row);
    });

    const keys = Object.keys(groups);
    const MAX_SEARCHES = 10;
    const toSearch = keys.slice(0, MAX_SEARCHES);

    let updated = 0;
    let alertsCreated = 0;
    let emailsSent = 0;

    for (const key of toSearch) {
      const rows = groups[key];
      const first = rows[0];
      const options = await searchRoute(first.from_code, first.to_code, first.depart_date);

      console.log("search", key, options === null ? "failed" : options.length + " options");

      if (options === null) {
        continue;
      }

      for (const row of rows) {
        const match = options.find((option: any) => {
          return flightKey(option, row.depart_date) === row.flight_key;
        });

        const changes: Record<string, any> = {
          last_checked_at: new Date().toISOString(),
        };

        if (match) {
          changes.current_price = match.price;
        }

        const { error: updateError } = await ctx.supabaseAdmin
          .from("tracked_flights")
          .update(changes)
          .eq("user_id", row.user_id)
          .eq("flight_key", row.flight_key);

        if (updateError) {
          console.log("update failed:", updateError.message);
        }

        updated = updated + 1;

        if (match && match.price < row.current_price) {
          const drop = row.tracked_price - match.price;
          const threshold = thresholds[row.user_id] || 10;

          if (drop >= threshold) {
            const { error: alertError } = await ctx.supabaseAdmin.from("alerts").insert({
              user_id: row.user_id,
              message: row.flight_no + " " + row.from_code + " to " + row.to_code,
              price_drop: drop,
            });

            if (alertError) {
              console.log("alert failed:", alertError.message);
            } else {
              alertsCreated = alertsCreated + 1;
            }

            if (emailOn[row.user_id]) {
              try {
                const { data: userData } = await ctx.supabaseAdmin.auth.admin.getUserById(row.user_id);
                const email = userData && userData.user ? userData.user.email : null;

                if (email) {
                  await transporter.sendMail({
                    from: '"FareTrack" <' + Deno.env.get("GMAIL_USER") + ">",
                    to: email,
                    subject: "Price drop: " + row.flight_no + " " + row.from_code + " to " + row.to_code + " is down $" + drop,
                    text:
                      row.flight_no + " from " + row.from_code + " to " + row.to_code +
                      " on " + row.depart_date + " dropped to $" + match.price +
                      ". You started tracking it at $" + row.tracked_price +
                      ", so that is $" + drop + " lower.\n\nOpen FareTrack to see the details.",
                  });
                  emailsSent = emailsSent + 1;
                }
              } catch (mailError) {
                console.log("email failed:", String(mailError));
              }
            }
          }
        }
      }
    }

    return Response.json({ searches: toSearch.length, updated, alertsCreated, emailsSent });
  }),
};