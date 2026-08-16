import { useRouter } from 'expo-router';
import { Form } from './expense';

export default function AddIncome() {
  const router = useRouter();
  return <Form kind="income" onDone={() => router.back()} />;
}
