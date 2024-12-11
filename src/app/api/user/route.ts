import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import { db } from "@/app/lib/prisma";
import { getUserByEmail } from "@/app/features/user";
import { RegisterSchema } from "@/app/form_schema";
import { PrismaClient, Prisma } from "@prisma/client";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "@/app/lib/firebase";

async function getAllUsers() {
  // Corrected function name (plural)
  try {
    const users = await db.user.findMany(); // Use findMany for retrieval
    return users; // Return the retrieved users directly
  } catch (error) {
    console.error("Error fetching users:", error);
    throw new Error("Error fetching users"); // Re-throw for proper error handling
  } finally {
    await db.$disconnect();
  }
}

export async function GET() {
  try {
    const users = await getAllUsers();
    return NextResponse.json({
      data: users,
      code: 200,
      error: false,
      message: "Success",
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({
      code: 500,
      error: true,
      message: "Error fetching users",
    });
  } finally {
    await db.$disconnect();
  }
}

const userData = {
  name: "", // Placeholder for name
  password: "", // Placeholder for hashed password
  email: "", // Placeholder for email
  phoneNumber: "", // Placeholder for phone number
  address: "", // Placeholder for address
  image: "",
  verified: false,
};

async function createUser(userData: any) {
  try {
    const user = await db.user.create({
      data: {
        ...userData,
      },
    });

  } catch (error) {
    console.error("Error creating user:", error);
  } finally {
    await db.$disconnect();
  }
}

const prisma = new PrismaClient();

export async function PUT(req: NextRequest, { params }: { params: { userId: string } }) {
  if (!params.userId) {
    return NextResponse.json({
      code: 400,
      error: true,
      message: "Missing user ID in the request URL",
    });
  }
  const reqBody = await req.formData();
  const requestBody = (await reqBody.get("data"))?.toString();
  const file = await reqBody.get("image");
  if (!file || !(file instanceof File)) {
    return NextResponse.json({ status: 400, message: "Invalid file" });
  }

  try {
    if (requestBody != null) {
      const body = JSON.parse(requestBody);
      const fileName = `profile_pictures/${Date.now()}_${file.name}`;
      const urlRef = ref(storage, fileName);
      const uploadFile = await uploadBytes(urlRef, file);
      const urlUser = await getDownloadURL(uploadFile.ref);
      const userId = await (params.userId);

      body.image = urlUser;

      await prisma.user.update({
        where: { id: userId },
        data: body,
      });

      return NextResponse.json({
        code: 200,
        error: false,
        message: "Profile picture updated successfully",
        data: body,
      });
    }
  } catch (error) {
    console.error("Error uploading profile picture:", error);
    return NextResponse.json({
      code: 500,
      error: true,
      message: "Error fetching users",
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    const requestBody = await request.json();

    const validatedFields = RegisterSchema.safeParse(requestBody);

    if (!validatedFields.success) {
      const errorMessage = validatedFields.error.errors
        .map((error, index, array) => {
          if (index === array.length - 1) {
            return `${error.message}!`;
          }

          return error.message;
        })
        .join("! ");

      return NextResponse.json({ status: 500, message: errorMessage });
    }

    if (!requestBody.name || !requestBody.email || !requestBody.phoneNumber || !requestBody.address) {
      return NextResponse.json({ error: "Missing required fields" });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(requestBody.password, saltRounds);


    const existingUser = await getUserByEmail(requestBody.email);


    if (existingUser) {
      return NextResponse.json({ code: 401, message: "Email has already taken" });
    } else {
      const mergedUserData = {
        ...userData,
        ...requestBody,
        password: hashedPassword,
      };

      await createUser(mergedUserData);

      return NextResponse.json({
        code: 200,
        error: false,
        message: "Success",
      });
    }
  } catch (e) {
    console.error(e);
    return NextResponse.json({
      code: 500,
      error: true,
      message: "Error creating user " + e,
    });
  } finally {
    await db.$disconnect();
  }
}
