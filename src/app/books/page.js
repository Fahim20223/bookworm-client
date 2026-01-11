import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import BooksClient from './BooksClient'

export default async function BooksPage() {
  const session = await getServerSession()
  
  if (!session) {
    redirect('/login')
  }

  return <BooksClient />
}