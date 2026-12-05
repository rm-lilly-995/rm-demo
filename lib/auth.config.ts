// // lib/auth.config.ts
// import type { NextAuthConfig } from "next-auth";

// export const authConfig = {
//   pages: {
//     signIn: "/login",
//   },
//   basePath: "/api/auth", // 👈 Explic
//   providers: [], // Keep this empty; we add providers in the Node-only auth.ts
//   callbacks: {
//     authorized({ auth, request: { nextUrl } }) {
//       const isLoggedIn = !!auth?.user;
//       const isOnDashboard = nextUrl.pathname.startsWith('/dashboard');
//       if (isOnDashboard) {
//         if (isLoggedIn) return true;
//         return false; // Redirect unauthenticated users to login page
//       }
//       return true;
//     },
//     async jwt({ token, user }) {
//       if (user) {
//         token.role = (user).role;
//       }
//       return token;
//     },
//     async session({ session, token }) {
//       if (token.role && session.user) {
//         session.user.role = token.role;
//       }
//       return session;
//     },
//   },
// } satisfies NextAuthConfig;




import type { NextAuthConfig } from "next-auth";

// export const authConfig = {
//   // Explicitly add this line to stop auto-detection
//   basePath: "/api/auth", 
//   providers: [], // Empty array for middleware/proxy compatibility
//   pages: {
//     signIn: "/login",
//   },

//   callbacks: {
//     authorized({ auth, request: { nextUrl } }) {
//       const isLoggedIn = !!auth?.user;
//       // const isOnLoginPage = nextUrl.pathname === "/login";
//       const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
//       const isOnRoot = nextUrl.pathname === "/";
     
//       // // 1. If already logged in & trying to access login page -> REDIRECT TO DASHBOARD
//       // if (isOnLoginPage && isLoggedIn) {
//       //   return Response.redirect(new URL("/dashboard", nextUrl));
//       // }

//       // // 2. Protect dashboard: if not logged in -> REDIRECT TO LOGIN (returning false does this)
//       // if (isOnDashboard) {
//       //   if (isLoggedIn) return true;
//       //   return false; 
//       // }


//       if (isOnDashboard && !isLoggedIn) {
//         return false; // Redirect to /login
//       }
      
//       // If they are on /login but logged in, bounce them to /dashboard
//       if (nextUrl.pathname === "/login" && isLoggedIn) {
//         return Response.redirect(new URL("/dashboard", nextUrl));
//       }
//       const role = auth?.user?.role;
//       // 1. If Admin/SuperAdmin hits "/", send them to dashboard
//       if (isOnRoot && isLoggedIn && (role === "ADMIN" || role === "SUPER_ADMIN")) {
//         return Response.redirect(new URL("/dashboard", nextUrl));
//       }
//       if (isLoggedIn && (role === "ADMIN" || role === "SUPER_ADMIN")) {
//         return Response.redirect(new URL("/dashboard", nextUrl));
//       }

//       // 2. Protect dashboard: redirect unauthenticated users to /login
//       if (isOnDashboard) {
//         if (isLoggedIn) return true;
//         return false; 
//       }

//       // 3. Prevent logged-in users from seeing the login page
//       if (nextUrl.pathname === "/login" && isLoggedIn) {
//         return Response.redirect(new URL("/dashboard", nextUrl));
//       }

//       console.log('x', nextUrl)
//       // 3. Allow all other public pages
//       return true;
//     },
    
//     // ... your jwt and session callbacks here
//   },

//   // callbacks: {
//   //   authorized({ auth, request: { nextUrl } }) {
//   //     const isLoggedIn = !!auth?.user;
//   //     return isLoggedIn || nextUrl.pathname === "/login";
//   //   },
//   // },
// } satisfies NextAuthConfig;




// lib/auth.config.ts
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isProtectedRoute = nextUrl.pathname.startsWith("/dashboard") || 
                               nextUrl.pathname.startsWith("/admin") || 
                               nextUrl.pathname.startsWith("/super-admin");

      // 1. If user is on a protected route and not logged in, redirect to login
      if (isProtectedRoute && !isLoggedIn) {
        return false; // This automatically redirects to /login
      }

      // 2. If user is logged in and tries to access /login, redirect to /dashboard
      if (isLoggedIn && nextUrl.pathname === "/login" && auth?.user?.role === 'USER') {
        return Response.redirect(new URL("/", nextUrl));
      }
      if (isLoggedIn && nextUrl.pathname === "/login" && auth?.user?.role !== 'USER') {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }

      return true; // Allow access to all other routes
    },
    
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.lastActive = Date.now();
      }

      // Inactivity logic for Admin/Super-Admin
      const rolesToLimit = ["admin", "super-admin"];
      if (rolesToLimit.includes(token.role as string)) {
        const now = Date.now();
        const oneMinute = 60 * 1000;
        const lastActive = token.lastActive as number;

        if (lastActive && (now - lastActive > oneMinute)) {
          return null; // Invalidate session
        }
        token.lastActive = now;
      }
      return token;
    },

    async session({ session, token }) {
      // Ensure the role from the token is actually passed to the session
      if (token && session.user) {
        session.user.role = token.role as string;
      }
      return session;
    },
  },
  providers: [], 
  session: { strategy: "jwt" },
} satisfies NextAuthConfig;