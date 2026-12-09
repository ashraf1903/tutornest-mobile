import { Redirect } from 'expo-router';
import { useSnapshot } from '@/features/store/AppStore';

/** Storage is hydrated by the root layout before this renders. */
export default function Index() {
  const { profile } = useSnapshot();
  return <Redirect href={profile ? '/home' : '/welcome'} />;
}
