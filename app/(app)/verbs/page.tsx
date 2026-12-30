import { redirect } from 'next/navigation';

/** The verbs moved into Palavras; old links and bookmarks still arrive here. */
export default function VerbsPage() {
  redirect('/vocabulary?ver=verbos');
}
