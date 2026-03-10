import "next-auth";

declare module "next-auth" {
  interface User {
    client_id?: string;
    isAdmin?: boolean;
  }
  interface Session {
    user: {
      email?: string | null;
      name?: string | null;
      image?: string | null;
      client_id?: string;
      isAdmin?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    client_id?: string;
    isAdmin?: boolean;
  }
}
