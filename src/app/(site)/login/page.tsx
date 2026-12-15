'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Loading } from '@/components/common';
import { useMe } from '@/lib/auth';
import Login from '@/features/login-form';
import { takeReturnTo } from '@/lib/return-to';

export default function LoginPage() {
  const { data: me, isLoading } = useMe();
  const router = useRouter();
  const target = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (!me) return;
    if (target.current === undefined) target.current = takeReturnTo();
    router.replace(target.current ?? '/');
  }, [me, router]);
  if (isLoading || me) return <Loading />;
  return <Login />;
}
