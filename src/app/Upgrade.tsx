import { useEffect, useState } from 'react';
import { Modal, ModalButton } from './settings/Modal';
import { FEATURE_ICONS } from './upgrade-icons';

/*
 * صفحة الترقية — مقاسة من التقاط حيّ (Free، 1280×900).
 *   العنوان 28/600 عند y=72 · المفتاح 224×40 عند y=140
 *   البطاقات 400×696 نصف قطرها 24 · الفجوة 24 · x=223/647
 *   الحشو 24 · CTA 44 · الصفوف 14/20
 * والعرض ملء الشاشة فوق التطبيق، لا نافذة صغيرة.
 */

/** نجمة Zapier/Sparkle كما في زرّ الشراء الحيّ. */
function Sparkle({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true" style={{ flex: 'none' }}>
      <path d="M11.183 2.51499C11.1148 1.91366 10.6064 1.45912 10.0013 1.4585C9.39609 1.45788 8.88675 1.91138 8.81741 2.51257C8.38448 6.26606 6.26594 8.3846 2.51245 8.81753C1.91126 8.88687 1.45776 9.39621 1.45837 10.0014C1.45899 10.6066 1.91354 11.115 2.51486 11.1831C6.21512 11.6022 8.48056 13.7003 8.81424 17.4567C8.86884 18.0714 9.38421 18.5425 10.0014 18.5418C10.6186 18.5411 11.1329 18.0689 11.1861 17.454C11.5066 13.7508 13.7506 11.5068 17.4539 11.1862C18.0688 11.133 18.541 10.6187 18.5417 10.0015C18.5424 9.38433 18.0713 8.86897 17.4566 8.81436C13.7002 8.48068 11.6021 6.21524 11.183 2.51499Z" fill="currentColor" />
    </svg>
  );
}

const FREE_FEATURES = [
  'Unlimited everyday text chats',
  'Limited access to image creation',
  'Limited memory and storage',
  'Limited voice chats',
  'Ad supported',
];

const PLUS_FEATURES = [
  'Advanced models for complex tasks',
  'Higher quality image creation',
  'Agentic actions across apps and files',
  'Codex to automate coding',
  'Expanded memory and 20 GB of storage',
  'Email and calendar connections',
  'Larger projects to organize your work',
  'Tools for personal finance and data analysis',
  'No ads',
];

const BUSINESS_FEATURES = [
  'Secure workspace with SAML, SSO, and MFA',
  'Connections for Google Workspace, Slack, GitHub, Microsoft 365, and more',
  'Usage analytics and spend controls',
  'Centralized billing and administration',
  'No training on your business data by default',
  'Workspace agents for customized workflows',
  'Mix and match seat types',
];

/** الأيقونة الحقيقية للصفّ — من SVG الموقع، لا أيقونة عامّة. */
function FeatureIcon({ text, color = 'currentColor' }: { text: string; color?: string }) {
  const html = FEATURE_ICONS[text];
  if (!html) return null;
  return <span aria-hidden="true" style={{ display: 'inline-flex', width: 20, height: 20, flex: 'none', color }} dangerouslySetInnerHTML={{ __html: html }} />;
}

function FreeCard({ business }: { business?: boolean }) {
  return (
    <section style={{ width: 400, maxWidth: '100%', background: 'var(--c-price-free)', borderRadius: 24, padding: '32px 24px 24px', minHeight: business ? 728 : 696, display: 'flex', flexDirection: 'column' }}>
      <p style={{ fontSize: 16, lineHeight: '20px', fontWeight: 500 }}>Free</p>
      <h2 style={{ fontSize: 28, lineHeight: '34px', fontWeight: 600, marginTop: 20 }}>Try ChatGPT</h2>
      <p style={{ marginTop: 2, fontSize: 16, lineHeight: '26px', color: 'var(--c-price-muted)' }}>See what AI can do.</p>
      <div
        className="flex items-center justify-center"
        style={{ marginTop: 16, height: 44, borderRadius: 12, border: '1px solid var(--c-price-border)', color: 'var(--c-price-muted)', fontSize: 14, lineHeight: '20px', fontWeight: 510 }}
      >
        Your current plan
      </div>
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 14, color: 'var(--c-price-muted)' }}>SAR</span>
        <span style={{ fontSize: 28, lineHeight: '34px', fontWeight: 600 }}>0</span>
        <span style={{ fontSize: 14, color: 'var(--c-price-muted)' }}>/ month</span>
      </div>
      <ul style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {FREE_FEATURES.map((text) => (
          <li key={text} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <FeatureIcon text={text} color="var(--c-price-muted)" />
            <span style={{ fontSize: 14, lineHeight: '20px' }}>{text}</span>
          </li>
        ))}
      </ul>
      <div style={{ marginTop: 'auto', paddingTop: 24, fontSize: 12, lineHeight: '16px', color: 'var(--c-price-muted)' }}>
        Unlimited subject to abuse guardrails.
        <br />
        Have an existing plan?{' '}
        <a href="https://help.openai.com" target="_blank" rel="noreferrer" style={{ textDecoration: 'underline' }}>See billing help</a>
        {business ? null : null}
      </div>
    </section>
  );
}

function PlusCard({ onClaim }: { onClaim: () => void }) {
  return (
    <section
      style={{
        width: 400,
        maxWidth: '100%',
        borderRadius: 24,
        padding: '32px 24px 24px',
        minHeight: 696,
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        background: 'var(--c-price-plus-bg)',
        border: '1px solid var(--c-price-plus-border)',
      }}
    >
      <span
        style={{ position: 'absolute', top: 24, right: 24, display: 'flex', alignItems: 'center', gap: 4, height: 28, paddingInline: 10, borderRadius: 9999, background: 'var(--c-price-badge-bg)', color: 'var(--c-price-badge-text)', fontSize: 12, lineHeight: '16px', fontWeight: 590 }}
      >
        <Sparkle size={12} />
        LIMITED TIME
      </span>
      <p style={{ fontSize: 16, lineHeight: '20px', fontWeight: 500 }}>Plus</p>
      <h2 style={{ fontSize: 28, lineHeight: '34px', fontWeight: 600, marginTop: 20 }}>Advanced capabilities</h2>
      <p style={{ marginTop: 2, fontSize: 16, lineHeight: '26px', color: 'var(--c-price-muted)' }}>Personalized AI for life and work.</p>
      <button
        type="button"
        onClick={onClaim}
        className="flex items-center justify-center gap-2"
        style={{ marginTop: 16, height: 44, borderRadius: 12, background: 'var(--c-price-cta)', color: '#fff', fontSize: 14, lineHeight: '20px', fontWeight: 600 }}
      >
        <Sparkle size={16} />
        Claim free offer
      </button>
      <div style={{ marginTop: 16, display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <span style={{ fontSize: 16, color: 'var(--c-price-strike)', textDecoration: 'line-through' }}>SAR 90</span>
        <span style={{ fontSize: 14, color: 'var(--c-price-muted)' }}>SAR</span>
        <span style={{ fontSize: 28, lineHeight: '34px', fontWeight: 600 }}>0</span>
        <span style={{ fontSize: 14, color: 'var(--c-price-muted)' }}>/ month</span>
      </div>
      <ul style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
        {PLUS_FEATURES.map((text) => (
          <li key={text} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
            <FeatureIcon text={text} color="var(--c-price-muted)" />
            <span style={{ fontSize: 14, lineHeight: '20px' }}>{text}</span>
          </li>
        ))}
      </ul>
      <p style={{ marginTop: 'auto', paddingTop: 24, fontSize: 12, lineHeight: '16px', color: 'var(--c-price-muted)' }}>
        <a href="https://openai.com/policies/terms-of-use/" target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>Promo terms apply</a>. Promo pricing applies for 1 month. Starting Dec 30, 2026, ChatGPT Plus will continue at SAR 90/month. Cancel anytime.
      </p>
    </section>
  );
}

function BusinessCard({ onBuy }: { onBuy: () => void }) {
  return (
    <section style={{ width: 400, maxWidth: '100%', height: 728, borderRadius: 24, overflow: 'hidden', background: 'rgb(44,103,197)', color: '#fff', display: 'flex', flexDirection: 'column' }}>
      <div style={{ height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingInline: 16, fontSize: 13, lineHeight: '20px', fontWeight: 510 }}>
        Buy now for 2× usage through Dec 31
      </div>
      <div style={{ padding: 24, display: 'flex', flexDirection: 'column', flex: 1, borderRadius: 24, background: 'linear-gradient(rgb(33,33,33), rgb(39,75,114))' }}>
        <div className="flex items-center justify-between">
          <h3 style={{ fontSize: 18, lineHeight: '26px', fontWeight: 590 }}>Business</h3>
          <div style={{ display: 'flex', background: 'rgb(48,48,48)', borderRadius: 9999, padding: 4, height: 32 }}>
            {['Annual', 'Monthly'].map((t, i) => (
              <span key={t} style={{ height: 24, paddingInline: 16, display: 'grid', placeItems: 'center', borderRadius: 9999, background: i === 0 ? 'rgb(33,33,33)' : 'transparent', fontSize: 13, lineHeight: '18px', fontWeight: 510 }}>{t}</span>
            ))}
          </div>
        </div>
        <p style={{ marginTop: 22, fontSize: 24, lineHeight: '28px', fontWeight: 590 }}>For growing teams</p>
        <p style={{ marginTop: 8, fontSize: 16, lineHeight: '26px', color: 'rgba(255,255,255,0.8)' }}>A secure workspace with company context</p>
        <button type="button" onClick={onBuy} className="flex items-center justify-center gap-2" style={{ marginTop: 16, height: 44, borderRadius: 9999, background: 'rgb(2,133,255)', fontSize: 14, lineHeight: '20px', fontWeight: 510 }}>
          <Sparkle size={16} />
          Buy now
        </button>
        <div style={{ marginTop: 24, background: 'rgba(0,0,0,0.18)', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 12, padding: 16 }}>
          {[
            ['Standard seat', 'Best for everyday work', 'SAR 75'],
            ['Premium seat', 'More usage, no 5-hour limit', 'SAR 375'],
          ].map(([title, sub, price]) => (
            <div key={title} className="flex items-start justify-between" style={{ paddingBlock: 8 }}>
              <div>
                <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 510 }}>{title}</p>
                <p style={{ marginTop: 2, fontSize: 12, lineHeight: '16px', color: 'rgba(255,255,255,0.8)' }}>{sub}</p>
              </div>
              <p style={{ fontSize: 14, lineHeight: '20px', fontWeight: 590 }}>{price}<span style={{ fontWeight: 400 }}> / month</span></p>
            </div>
          ))}
        </div>
        <ul style={{ marginTop: 20, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {BUSINESS_FEATURES.map((text) => (
            <li key={text} style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <FeatureIcon text={text} color="rgba(255,255,255,0.72)" />
              <span style={{ fontSize: 14, lineHeight: '20px' }}>{text}</span>
            </li>
          ))}
        </ul>
        <p style={{ marginTop: 'auto', paddingTop: 24, fontSize: 12, lineHeight: '16px', color: 'rgba(255,255,255,0.8)' }}>
          For up to 200 employees. Unlimited subject to abuse guardrails.{' '}
          <a href="https://help.openai.com/" target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>Learn more</a>
        </p>
      </div>
    </section>
  );
}

export function UpgradePage({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState<'personal' | 'business'>('personal');
  const [checkout, setCheckout] = useState<'plus' | 'business' | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[300] overflow-y-auto" style={{ background: 'var(--c-price-bg)', color: 'var(--c-price-text)' }}>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="fixed end-7 top-[26px] grid h-9 w-9 place-items-center rounded-full hover:bg-white/10"
        style={{ color: 'var(--c-price-muted)' }}
      >
        <svg width={20} height={20} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden><path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" /></svg>
      </button>

      <div className="upgrade-inner" style={{ maxWidth: 824, margin: '0 auto', paddingTop: 72, paddingBottom: 48 }}>
        <h1 style={{ textAlign: 'center', fontSize: 28, lineHeight: '34px', fontWeight: 600 }}>
          {tab === 'personal' ? 'Try Plus free for 1 month' : 'Upgrade your plan'}
        </h1>

        <div className="mx-auto" style={{ marginTop: 36, width: 224, height: 40, borderRadius: 9999, background: 'var(--c-price-seg-bg)', padding: 2, display: 'flex' }}>
          {(['personal', 'business'] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setTab(k)}
              style={{
                width: 110,
                height: 36,
                borderRadius: 9999,
                background: tab === k ? 'var(--c-price-seg-active)' : 'transparent',
                color: tab === k ? 'var(--c-price-seg-text)' : 'var(--c-price-seg-muted)',
                fontSize: 16,
                lineHeight: '24px',
                fontWeight: 510,
                textTransform: 'capitalize',
              }}
            >
              {k}
            </button>
          ))}
        </div>

        <div style={{ marginTop: 38, display: 'flex', justifyContent: 'center', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
          <FreeCard business={tab === 'business'} />
          {tab === 'personal' ? <PlusCard onClaim={() => setCheckout('plus')} /> : <BusinessCard onBuy={() => setCheckout('business')} />}
        </div>
      </div>
      {checkout && (
        <Modal title="Checkout" width={480} onClose={() => setCheckout(null)}
          footer={<><ModalButton onClick={() => setCheckout(null)}>Cancel</ModalButton><ModalButton primary onClick={() => window.open('https://chatgpt.com/?promo_campaign=plus-1-month-free#pricing', '_blank', 'noopener')}>Open ChatGPT</ModalButton></>}>
          <p style={{ fontSize: 16, lineHeight: '24px', fontWeight: 500 }}>{checkout === 'plus' ? 'ChatGPT Plus' : 'ChatGPT Business'}</p>
          <p style={{ marginTop: 4, fontSize: 14, lineHeight: '20px', color: 'var(--c-muted)' }}>
            {checkout === 'plus' ? 'SAR 0 for the first month, then SAR 90/month.' : 'Standard seat SAR 75/month · Premium seat SAR 375/month.'}
          </p>
          <p style={{ marginTop: 16, fontSize: 12, lineHeight: '16px', color: 'var(--c-muted)' }}>
            Payments are not enabled in this UI clone. Continue on chatgpt.com to complete checkout.
          </p>
        </Modal>
      )}
    </div>
  );
}
