import { router } from 'expo-router';
import { CreatePostScreen } from '@/modules/social-score/screens/create-post';

export default function CreatePostRoute() {
  return <CreatePostScreen onCreated={() => (router.canGoBack() ? router.back() : router.replace('/social'))} />;
}
