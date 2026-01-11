import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import LibraryClient from './LibraryClient'

export default async function LibraryPage() {
  const session = await getServerSession()
  
  if (!session) {
    redirect('/login')
  }

  return <LibraryClient />
}