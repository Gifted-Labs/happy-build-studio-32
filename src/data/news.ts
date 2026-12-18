/**
 * Fallback news stories, used only when there is no database binding — `vite dev`.
 *
 * Deliberately empty. The stories the site launched with described things the
 * foundation had not done, and the news page now lists only real outreaches plus
 * stories published in /admin. Editing this file changes nothing on the live site.
 */
export const newsStories: Array<{
  id: string;
  image: string;
  date: string;
  title: string;
  body: string;
}> = [];
