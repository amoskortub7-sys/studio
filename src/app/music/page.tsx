import { redirect } from 'next/navigation';

export default function MusicPage() {
  // By default, redirect to the discover page
  redirect('/music/discover');
}
