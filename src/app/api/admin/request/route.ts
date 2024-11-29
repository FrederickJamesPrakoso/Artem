import { NextRequest, NextResponse } from "next/server";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/app/lib/firebase";
import { db } from "@/app/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/app/lib/auth";
import { noAuthorizeResponse } from "@/utils/noAuthorizeMessage";
import { Prisma, Status } from "@prisma/client";

async function getAllRequests() {
  const statusShow: Status[] = ["ACCEPTED", "PENDING", "PAYMENT_PENDING"].map((status) => status as Status);
  try {
    const requests = await db.request.findMany({
      where: {
        status: {
          in: statusShow,
        },
      },
    });
    return requests;
  } catch (error) {
    // Check for Prisma specific errors
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      console.error("Prisma error fetching requests:", error.code, error.message);
      return NextResponse.json({
        code: 500,
        error: true,
        message: `Error fetching requests: ${error.code}`, // Use Prisma error code
      });
    } else {
      console.error("Unknown error fetching requests:", error);
      return NextResponse.json({
        code: 500,
        error: true,
        message: "Error fetching requests",
      });
    }
  } finally {
    await db.$disconnect();
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);

  const isNotAuthorized = !session?.admin && !session?.user && !session?.token;

  if (isNotAuthorized) return NextResponse.json(noAuthorizeResponse);

  try {
    const requests = await getAllRequests();
    return NextResponse.json({
      data: requests,
      code: 200,
      error: false,
      message: "Success",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({
      code: 500,
      error: true,
      message: "Error fetching requests",
    });
  } finally {
    await db.$disconnect();
  }
}