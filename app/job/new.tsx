import { Redirect } from 'expo-router';

/** DESIGN.md route alias — `/job/new` redirects to `/create-job`. */
export default function NewJobRedirect() {
  return <Redirect href="/create-job" />;
}
