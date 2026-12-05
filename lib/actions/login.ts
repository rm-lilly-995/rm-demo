// lib/actions/login.ts
"use server";

import { signIn } from "@/lib/auth";
import AuthError from "next-auth";

// ✅ Define the type for the state
export type LoginFormState = 
  | { error: string; success?: never } 
  | { success: string; error?: never } 
  | undefined;

// ✅ Use the type in the function signature


export async function loginAction(
  prevState: LoginFormState,
  formData: FormData
): Promise<LoginFormState> {
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/dashboard",
    });
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error) {
        case "CredentialsSignin":
          return { error: "Invalid credentials!" };
        default:
          return { error: "Something went wrong." };
      }
    }

    // IMPORTANT: Next.js redirects are actually errors. 
    // You MUST throw the error so Next.js can handle the redirect.
    throw error; 
  }
  
  // This line is technically unreachable if signIn succeeds 
  // because the throw error above handles the redirect.
  return { success: "Login successful!" };
}


// export async function loginAction(
//   prevState: LoginFormState, // Replace 'any' with LoginFormState
//   formData: FormData
// ): Promise<LoginFormState> {
//   const email = formData.get("email") as string;
//   const password = formData.get("password") as string;

//   try {
//     await signIn("credentials", {
//       email,
//       password,
//       redirectTo: "/dashboard",
//     });
//     return { success: "Login successful!" };
//   } catch (error) {
//     if (error instanceof AuthError) {
//       switch (error.type) {
//         case "CredentialsSignin":
//           return { error: "Invalid credentials!" };
//         default:
//           return { error: "Something went wrong." };
//       }
//     }
//     // Rethrow redirect errors (Auth.js uses these internally)
//     throw error;
//   }
// }