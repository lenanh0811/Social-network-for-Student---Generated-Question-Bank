import { router, useLocalSearchParams } from 'expo-router';
import type { search_type } from '@/modules/social-score/api/types';
import { SearchScreen } from '@/modules/social-score/screens/search';

export default function SocialSearchRoute() {
  const { q, type } = useLocalSearchParams<{ q?: string; type?: search_type }>();
  return (
    <SearchScreen
      key={`${q ?? ''}|${type ?? ''}`}
      query={(q ?? '').trim()}
      initialType={type}
      onOpenPost={(post) => router.push({ pathname: '/posts/[id]', params: { id: post.id } })}
    />
  );
}
