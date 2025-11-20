import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import users from "../../../../utils/users.json"

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "text" },
        password: { label: "Password", type: "password" }
      },
      authorize(credentials) {
        const user = users.find(
          u => u.email === credentials.email && u.password === credentials.password
        ) 
        console.log(users)
        if (user) return { id: user.id, email: user.email, role: user.role }
        return null
      }
    })
  ],
  pages: {
    signIn: "/signin"
  },
  callbacks: {
    async session({ session, token }) {
      session.user.id = token.sub
      session.user.role = token.role
      return session
    },
    async jwt({ token, user }) {
      if (user) token.role = user.role
      return token
    }
  }
})

export { handler as GET, handler as POST }
