'use client';

import { useState, type FormEvent } from 'react';
import Link from 'next/link';
import { Arrow, Logo } from '@/components/Art';
import { siteHeader } from '@/components/Layout';
import { Eyebrow } from '@/components/Sections';
import { alertBox, outlineAction, primaryAction } from '@/components/ui';
import { shell } from './styles';

/** Passcode screen shown until the team member is signed in. */
export function AdminLogin({
  error,
  loading,
  onLogin,
}: {
  error: string;
  loading: boolean;
  onLogin: (passcode: string) => void;
}) {
  const [passcode, setPasscode] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onLogin(passcode);
  }

  return (
    <div className={shell}>
      <header className={siteHeader}>
        <Link href="/nl" aria-label="Huurbaken home">
          <Logo textClassName="phone:text-[12px]" />
        </Link>
        <Link href="/nl" className={outlineAction()}>
          Back to website
          <Arrow />
        </Link>
      </header>

      <main className="flex-1 grid place-items-center py-12 px-5 bg-sand">
        <form
          className="w-[min(480px,100%)] bg-paper border border-ink/16 py-11 px-10 phone:py-8 phone:px-6"
          onSubmit={handleSubmit}
        >
          <Eyebrow>Huurbaken GmbH · Internal</Eyebrow>
          <h1 className="mt-0 mx-0 mb-[14px] font-serif font-normal text-[44px] leading-none">Acquisitions Portal</h1>
          <p className="mt-0 mx-0 mb-7 text-muted text-[14px] leading-[1.65]">
            Review property-owner inquiries, monthly rent rolls, and update acquisition status from first call to notary.
          </p>
          {error && (
            <div className={alertBox} role="alert">
              {error}
            </div>
          )}
          <label htmlFor="admin-passcode">
            Team passcode
            <input
              id="admin-passcode"
              type="password"
              autoComplete="current-password"
              placeholder="Enter passcode"
              value={passcode}
              onChange={(e) => setPasscode(e.target.value)}
              className="w-full border-0 border-b border-[#9fa9a5] bg-transparent py-3 px-0 text-[15px] text-ink outline-none focus:border-orange"
            />
          </label>
          <div className="flex items-center justify-between gap-4 mt-6">
            <button type="submit" className={primaryAction()} disabled={loading}>
              {loading ? 'Signing in…' : 'Open dashboard'}
              <Arrow />
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
