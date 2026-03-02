import NextAuth from 'next-auth'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      studentId: string
      name: string
      role: string
    }
  }

  interface User {
    id: string
    studentId: string
    name: string
    role: string
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string
    studentId: string
    role: string
  }
}
