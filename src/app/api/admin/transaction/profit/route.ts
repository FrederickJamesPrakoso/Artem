import { NextRequest, NextResponse } from "next/server";
import { db } from "@/app/lib/db";
import { authOptions } from "@/app/lib/auth";
import { getServerSession } from "next-auth";
import { noAuthorizeResponse } from "@/utils/noAuthorizeMessage";

async function getProfitOvertime(startTime: Date, endTime: Date) {
  // Truncate the time component of startTime to the beginning of the day
  const startOfDay = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate());

  startTime = startOfDay(startTime);

  // Aggregate order profits grouped by date
  const orderProfit = await db.order.groupBy({
    by: ['date'],
    _sum: {
      total_price: true,
    },
    where: {
      status: 'DONE',
      date: {
        gte: startTime,
        lte: endTime,
      },
    },
  });

  // Aggregate request profits grouped by date
  const requestProfit = await db.request.groupBy({
    by: ['date'],
    _sum: {
      total_price: true,
    },
    where: {
      status: 'DONE',
      date: {
        gte: startTime,
        lte: endTime,
      },
    },
  });

  const profitOvertime: Record<string, number> = {};

  // Process order profits
  orderProfit.forEach((item) => {
    const date = new Date(item.date.getFullYear(), item.date.getMonth(), item.date.getDate())
      .toISOString()
      .split('T')[0]; // Truncate time and format as 'YYYY-MM-DD'
    profitOvertime[date] = (profitOvertime[date] || 0) + (item._sum.total_price || 0);
  });

  // Process request profits
  requestProfit.forEach((item) => {
    const date = new Date(item.date.getFullYear(), item.date.getMonth(), item.date.getDate())
      .toISOString()
      .split('T')[0]; // Truncate time and format as 'YYYY-MM-DD'
    profitOvertime[date] = (profitOvertime[date] || 0) + (item._sum.total_price || 0);
  });

  return Object.entries(profitOvertime).map(([date, profit]) => ({
    date,
    profit,
  }));
}

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions);

  const isNotAuthorized = !session?.admin && !session?.token;
  if (isNotAuthorized) return NextResponse.json(noAuthorizeResponse);

  try {
    const { searchParams } = new URL(req.url);
    const startTime = searchParams.get("startTime");
    const endTime = searchParams.get("endTime");

    if (!startTime || !endTime) {
      return NextResponse.json({
        status: 400,
        message: "Missing startTime or endTime in query parameters.",
      });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    // Adjust end to include the current time
    if (!isNaN(end.getTime())) {
      end.setHours(new Date().getHours(), new Date().getMinutes(), new Date().getSeconds(), 0);
    }

    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      return NextResponse.json({
        status: 400,
        message: "Invalid date format for startTime or endTime.",
      });
    }

    const profitOvertime = await getProfitOvertime(start, end);

    return NextResponse.json({
      status: 200,
      message: "Success",
      profitOvertime,
    });
  } catch (error) {
    console.error("Error fetching profit over time:", error);
    return NextResponse.json({
      status: 500,
      message: "Internal server error!",
    });
  }
}
