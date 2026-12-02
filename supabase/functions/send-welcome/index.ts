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

export default {
  fetch: withSupabase({ auth: "secret" }, async (req) => {
    const { email, name } = await req.json();

    if (!email) {
      return Response.json({ error: "Missing email" }, { status: 400 });
    }

    const firstName = name ? String(name).split(" ")[0] : "there";

    try {
      await transporter.sendMail({
        from: '"FareTrack" <' + Deno.env.get("GMAIL_USER") + ">",
        to: email,
        subject: "Welcome to FareTrack",
        text:
          "Hi " + firstName + ",\n\n" +
          "Your email is confirmed and your FareTrack account is ready.\n\n" +
          "Search a route, press Track on a flight you like, and we will watch the price for you. " +
          "When it drops by your chosen amount, you will get an alert on your dashboard, and by email if you switch Email alerts on.\n\n" +
          "Start here: https://faretrack-xi.vercel.app\n\n" +
          "Happy travels,\nFareTrack",
      });

      return Response.json({ sent: true });
    } catch (mailError) {
      console.log("welcome email failed:", String(mailError));
      return Response.json({ error: "Email failed" }, { status: 500 });
    }
  }),
};