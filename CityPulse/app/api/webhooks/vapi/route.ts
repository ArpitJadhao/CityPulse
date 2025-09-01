import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

// This will handle POST requests from Vapi
export async function POST(req: Request) {
  try {
    const body = await req.json();

    // Log incoming event from Vapi
    console.log("📞 Vapi Webhook Event:", body);

    // Extract data from Vapi event
    const { event, call, agent, metadata } = body;

    // Save data to your SQL DB here
    if (call?.id) {
      const supabase = await createClient();
      
      const { data, error } = await supabase.from("calls").insert({
        call_id: call.id,
        status: event,
        user_phone: call.to || call.from,
        agent_name: agent?.name || "Alex",
        metadata: metadata || {},
      });

      if (error) {
        console.error("❌ Database error:", error);
      } else {
        console.log("✅ Call data saved:", data);
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("❌ Webhook error:", error);
    return NextResponse.json({ success: false, error: "Invalid webhook" }, { status: 400 });
  }
}

// Optional: Handle GET to test if webhook is alive
export async function GET() {
  return NextResponse.json({ status: "Webhook working ✅" });
}
