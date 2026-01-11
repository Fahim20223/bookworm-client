import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'

export default async function Home() {
  const session = await getServerSession()
  
  if (!session) {
    redirect('/login')
  }
  
  // Redirect based on user role
  if (session.user.role === 'admin') {
    redirect('/admin/dashboard')
  } else {
    redirect('/library')
  }
}
