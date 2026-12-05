// import NextAuth from "next-auth";
// import { authConfig } from "./lib/auth.config";
// import { NextResponse } from "next/server";

// const { auth } = NextAuth(authConfig);

// export default auth((req) => {
//   const { nextUrl } = req;
//   const isLoggedIn = !!req.auth;
//   const userRole = req.auth?.user?.role;

//   // 1. Route Classifications
//   const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
//   const isPublicRoute = ["/login", "/"].includes(nextUrl.pathname);
//   const isProtectedRoute = 
//     nextUrl.pathname.startsWith("/dashboard") || 
//     nextUrl.pathname.startsWith("/admin") || 
//     nextUrl.pathname.startsWith("/super-admin");

//   // 2. Allow API Auth routes to pass through
//   if (isApiAuthRoute) return NextResponse.next();

//   // 3. Handle Logged-in users hitting public routes (Redirect to Dashboard)
//   if (isPublicRoute && isLoggedIn) {
//     if (userRole === "SUPER_ADMIN" || userRole === "ADMIN") {
//       // Use nextUrl.origin to force the redirect to stay on the same domain
//       return NextResponse.redirect(new URL("/dashboard", nextUrl.origin));
//     }
//   }

//   // 4. Handle Unauthenticated users hitting protected routes
//   if (isProtectedRoute && !isLoggedIn) {
//     const loginUrl = new URL("/login", nextUrl.origin); // Ensure local origin
//     loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
//     return NextResponse.redirect(loginUrl);
//   }

//   // 5. Strict Role-based protection
//   if (nextUrl.pathname.startsWith("/super-admin") && userRole !== "SUPER_ADMIN") {
//     return NextResponse.redirect(new URL("/unauthorized", nextUrl.origin));
//   }
  
//   if (nextUrl.pathname.startsWith("/admin") && userRole !== "ADMIN") {
//     // If a super admin tries to access /admin, you might want to allow it?
//     if (userRole !== "SUPER_ADMIN") {
//       return NextResponse.redirect(new URL("/unauthorized", nextUrl.origin));
//     }
//   }

//   return NextResponse.next();
// });

// export const config = {
//   // Exclude static assets and api routes
//   matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
// };







import NextAuth from "next-auth";
import { authConfig } from "./lib/auth.config";
import { NextResponse } from "next/server";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const { nextUrl } = req;
  const isLoggedIn = !!req.auth;
  const userRole = req.auth?.user?.role;

  // 1. Route Classifications
  const isApiAuthRoute = nextUrl.pathname.startsWith("/api/auth");
  const isPublicRoute = ["/login", "/"].includes(nextUrl.pathname);
  const isProtectedRoute = 
    nextUrl.pathname.startsWith("/dashboard") || 
    nextUrl.pathname.startsWith("/admin") || 
    nextUrl.pathname.startsWith("/super-admin");

  // 2. Allow API Auth routes
  if (isApiAuthRoute) return NextResponse.next();

  // 3. Handle Logged-in users hitting public routes (Login page)
  if (isPublicRoute && isLoggedIn) {
    // Admins and Super Admins go to Dashboard
    if (userRole === "SUPER_ADMIN" || userRole === "ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", nextUrl.origin));
    }
    
    // Standard USERS remain on the home page or root
    // If they are specifically on "/login", send them back to "/"
    if (nextUrl.pathname === "/login") {
      return NextResponse.redirect(new URL("/", nextUrl.origin));
    }
  }

  // 4. Handle Unauthenticated users
  if (isProtectedRoute && !isLoggedIn) {
    const loginUrl = new URL("/login", nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // 5. Block standard USERS from the Dashboard and Admin areas
  const isAdminArea = 
    nextUrl.pathname.startsWith("/dashboard") || 
    nextUrl.pathname.startsWith("/admin") || 
    nextUrl.pathname.startsWith("/super-admin");

  if (isAdminArea && userRole === "USER") {
    // Sending them to home page instead of an unauthorized page
    return NextResponse.redirect(new URL("/", nextUrl.origin));
  }

  // 6. Strict Role-based protection for Sub-Admin routes
  if (nextUrl.pathname.startsWith("/super-admin") && userRole !== "SUPER_ADMIN") {
    return NextResponse.redirect(new URL("/", nextUrl.origin));
  }
  
  if (nextUrl.pathname.startsWith("/admin") && !["ADMIN", "SUPER_ADMIN"].includes(userRole || "")) {
    return NextResponse.redirect(new URL("/", nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};