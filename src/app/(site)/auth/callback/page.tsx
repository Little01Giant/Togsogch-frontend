'use client';
import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import { Loading } from '@/components/common';
import { t } from '@/i18n';
import { takeReturnTo } from '@/lib/return-to';

export default function AuthCallback() {
  const router = useRouter();
  const qc = useQueryClient();
  // Буцах замыг НЭГ удаа (ref-д) уншина: effect дахин ажиллавал (React Strict Mode, router солигдох) хоёр дахь удаа хоосон ирж нүүр хуудас руу үсрэхээс сэргийлнэ.
  const target = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (target.current === undefined) target.current = takeReturnTo();
    qc.invalidateQueries({ queryKey: ['me'] }).then(() => router.replace(target.current ?? '/'));
  }, [qc, router]);
  return <Loading label={t.auth.callbackWorking} />;
}
