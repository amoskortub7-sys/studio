
'use client';
// This page only redirects. 
// It is not part of the main music layout to avoid rendering the shell on a redirect.
import { redirect } from 'next/navigation';

export default function HomeRedirectPage() {
  // By default, redirect to the english locale of the home page.
  redirect('/en');
}
