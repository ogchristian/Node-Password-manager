import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/requireAdmin";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** GET /api/admin/users?search=...&page=1&limit=20 — list users (admin only). Search by email or name. */
export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") || "20", 10)));
    const skip = (page - 1) * limit;

    const filter: Record<string, unknown> = {};
    if (search) {
      const re = new RegExp(escapeRegex(search), "i");
      filter.$or = [
        { email: re },
        { Email: re },
        { name: re },
      ];
    }

    const [items, total] = await Promise.all([
      User.find(filter)
        .select("email name subscription_end SubscriptionEnd isVerified createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    const users = items.map((u: Record<string, unknown>) => {
      const end = u.subscription_end ?? u.SubscriptionEnd;
      return {
        _id: u._id,
        email: u.email ?? u.Email,
        name: u.name ?? null,
        subscription_end: end ? new Date(end as Date).toISOString() : null,
        isVerified: !!u.isVerified,
        createdAt: u.createdAt ? new Date(u.createdAt as Date).toISOString() : null,
      };
    });

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return NextResponse.json({ users, total, page, totalPages }, { status: 200 });
  } catch (error) {
    console.error("GET /api/admin/users error:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to load users" },
      { status: 500 }
    );
  }
}
