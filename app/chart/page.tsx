'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ZODIAC_SYMBOLS, 
  SIGN_DESCRIPTIONS, 
  PLANET_MEANINGS,
  Planet,
  ZodiacSign,
  NatalChartData
} from '@/lib/astro';
import { getUserProfile, UserProfile } from '@/lib/user-profile';
import { SUN_IN_SIGNS_DETAILED } from '@/lib/sun-interpretations';
import { MOON_IN_SIGNS_DETAILED } from '@/lib/moon-interpretations';
import { RISING_IN_SIGNS } from '@/lib/detailed-interpretations';
import { 
  VENUS_IN_SIGNS, 
  MARS_IN_SIGNS, 
  JUPITER_IN_SIGNS, 
  SATURN_IN_SIGNS 
} from '@/lib/planets-interpretations';
import { incrementCounter } from '@/lib/gamification';

// ============================================
// BOTTOM NAV
// ============================================

function BottomNav({ active }: { active: string }) {
  const items = [
    { id: 'home', label: 'Accueil', icon: '◯', href: '/home' },
    { id: 'chart', label: 'Thème', icon: '◐', href: '/chart' },
    { id: 'weekly', label: 'Semaine', icon: '◇', href: '/weekly' },
    { id: 'calendar', label: 'Calendrier', icon: '▦', href: '/calendar' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 h-20 bg-[var(--aurea-cream)] border-t border-[var(--aurea-cream-dark)] flex justify-around items-start pt-3 z-50"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 12px)' }}>
      {items.map((item) => (
        <Link key={item.id} href={item.href}
          className={`flex flex-col items-center gap-1 px-4 py-1 transition-opacity ${active === item.id ? 'opacity-100' : 'opacity-35'}`}>
          <span className="text-xl">{item.icon}</span>
          <span className="text-[9px] uppercase tracking-wide">{item.label}</span>
        </Link>
      ))}
    </nav>
  );
}

// ============================================
// COMPOSANT SECTION PLIABLE
// ============================================

function CollapsibleSection({ 
  title, 
  subtitle,
  emoji,
  color = 'terracotta',
  children,
  defaultOpen = false
}: { 
  title: string; 
  subtitle?: string;
  emoji?: string;
  color?: 'terracotta' | 'sage' | 'gray';
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  
  const colorClasses = {
    terracotta: 'border-[var(--aurea-terracotta)]',
    sage: 'border-[var(--aurea-sage)]',
    gray: 'border-[var(--aurea-gray)]'
  };

  return (
    <div className="mb-6">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full text-left p-4 bg-[var(--aurea-cream-dark)] flex justify-between items-center hover:bg-[var(--aurea-cream-darker)] transition-colors"
      >
        <div>
          {emoji && <span className="text-lg mr-2">{emoji}</span>}
          <span style={{ fontFamily: 'var(--font-serif)', fontSize: '1.1rem' }}>{title}</span>
          {subtitle && <p className="text-xs text-[var(--aurea-gray)] mt-1">{subtitle}</p>}
        </div>
        <span className="text-lg opacity-50">{isOpen ? '−' : '+'}</span>
      </button>
      
      {isOpen && (
        <div className={`p-5 border-l-2 ${colorClasses[color]} ml-4 mt-2 space-y-4`}>
          {children}
        </div>
      )}
    </div>
  );
}

// ============================================
// COMPOSANT SOLEIL DÉTAILLÉ
// ============================================

function SunSection({ sign }: { sign: ZodiacSign }) {
  const data = SUN_IN_SIGNS_DETAILED[sign];
  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center py-4 bg-[var(--aurea-terracotta-bg)] rounded">
        <span className="text-4xl">{ZODIAC_SYMBOLS[sign]}</span>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }} className="mt-2">
          Soleil en {SIGN_DESCRIPTIONS[sign].nameFr}
        </h2>
        <p className="text-sm text-[var(--aurea-terracotta)] mt-1">{data.essence}</p>
        <p className="text-xs text-[var(--aurea-gray)] mt-1">Archétype : {data.archetype}</p>
      </div>

      {/* Mantra du jour */}
      <div className="bg-[var(--aurea-black)] text-[var(--aurea-cream)] p-4 text-center">
        <p className="text-[10px] uppercase tracking-widest mb-2">✦ Ton mantra</p>
        <p className="text-sm italic">&quot;{data.dailyMantra}&quot;</p>
      </div>

      {/* Identité Fondamentale */}
      <CollapsibleSection title="Ton identité fondamentale" emoji="☀️" color="terracotta" defaultOpen={true}>
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.coreIdentity}</p>
      </CollapsibleSection>

      {/* Analyse Psychologique */}
      <CollapsibleSection title="Analyse psychologique profonde" emoji="🧠" color="terracotta">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.deepAnalysis}</p>
      </CollapsibleSection>

      {/* Profil Psychologique */}
      <CollapsibleSection title="Ton profil psychologique" emoji="💭" color="terracotta">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.psychologicalProfile}</p>
      </CollapsibleSection>

      {/* Relations */}
      <CollapsibleSection title="Tes patterns relationnels" emoji="💕" color="sage">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.relationshipPattern}</p>
      </CollapsibleSection>

      {/* Carrière */}
      <CollapsibleSection title="Ton chemin professionnel" emoji="💼" color="sage">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.careerPath}</p>
      </CollapsibleSection>

      {/* Travail de l'ombre */}
      <CollapsibleSection title="Travail sur ton ombre" emoji="🌑" color="gray">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.shadowWork}</p>
      </CollapsibleSection>

      {/* Évolution */}
      <CollapsibleSection title="Ton chemin d&apos;évolution" emoji="🦋" color="sage">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.evolutionPath}</p>
      </CollapsibleSection>

      {/* Forces et Défis */}
      <div className="grid grid-cols-1 gap-6">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-sage)] mb-3">✦ Tes forces</p>
          <ul className="space-y-2">
            {data.strengths.map((s, i) => (
              <li key={i} className="text-xs text-[var(--aurea-gray)] flex items-start gap-2">
                <span className="text-[var(--aurea-sage)]">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-terracotta)] mb-3">✦ Tes défis</p>
          <ul className="space-y-2">
            {data.challenges.map((c, i) => (
              <li key={i} className="text-xs text-[var(--aurea-gray)] flex items-start gap-2">
                <span className="text-[var(--aurea-terracotta)]">•</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Leçon de vie */}
      <div className="bg-[var(--aurea-cream-darker)] p-4 mt-4">
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)] mb-2">✦ Ta leçon de vie</p>
        <p className="text-sm leading-relaxed">{data.lifeLesson}</p>
      </div>
    </div>
  );
}

// ============================================
// COMPOSANT LUNE DÉTAILLÉ
// ============================================

function MoonSection({ sign }: { sign: ZodiacSign }) {
  const data = MOON_IN_SIGNS_DETAILED[sign];
  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center py-4 bg-[var(--aurea-sage-bg)] rounded">
        <span className="text-4xl">{ZODIAC_SYMBOLS[sign]}</span>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }} className="mt-2">
          Lune en {SIGN_DESCRIPTIONS[sign].nameFr}
        </h2>
        <p className="text-sm text-[var(--aurea-sage)] mt-1">{data.essence}</p>
      </div>

      {/* Nature Émotionnelle */}
      <div className="bg-[var(--aurea-sage)] text-[var(--aurea-cream)] p-4 text-center rounded">
        <p className="text-[10px] uppercase tracking-widest mb-2">✦ Ta signature émotionnelle</p>
        <p className="text-sm italic">{data.emotionalNature}</p>
      </div>

      {/* Analyse Profonde */}
      <CollapsibleSection title="Analyse profonde de ta Lune" emoji="🌙" color="sage" defaultOpen={true}>
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.deepAnalysis}</p>
      </CollapsibleSection>

      {/* Monde Intérieur */}
      <CollapsibleSection title="Ton monde intérieur" emoji="🔮" color="sage">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.innerWorld}</p>
      </CollapsibleSection>

      {/* Besoins Émotionnels */}
      <CollapsibleSection title="Tes besoins émotionnels profonds" emoji="💚" color="sage">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.emotionalNeeds}</p>
      </CollapsibleSection>

      {/* Mécanismes */}
      <CollapsibleSection title="Tes mécanismes de défense" emoji="🛡️" color="gray">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.copingMechanisms}</p>
      </CollapsibleSection>

      {/* Enfance */}
      <CollapsibleSection title="Patterns de ton enfance" emoji="👶" color="gray">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.childhoodPatterns}</p>
      </CollapsibleSection>

      {/* Relations */}
      <CollapsibleSection title="Tes émotions en relation" emoji="💞" color="sage">
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.relationshipEmotions}</p>
      </CollapsibleSection>

      {/* Rituels de confort */}
      <div className="bg-[var(--aurea-cream-darker)] p-4">
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-sage)] mb-2">✦ Tes rituels de confort</p>
        <p className="text-sm">{data.comfortRituals}</p>
      </div>

      {/* Archétype Maternel */}
      <div className="border-l-4 border-[var(--aurea-sage)] pl-4">
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-sage)] mb-2">✦ Ton archétype maternel</p>
        <p className="text-sm">{data.motherArchetype}</p>
      </div>

      {/* Besoins et Ombres */}
      <div className="grid grid-cols-1 gap-6 mt-4">
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-sage)] mb-3">✦ Ce dont tu as besoin</p>
          <ul className="space-y-2">
            {data.needs.map((s, i) => (
              <li key={i} className="text-xs text-[var(--aurea-gray)] flex items-start gap-2">
                <span className="text-[var(--aurea-sage)]">•</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-terracotta)] mb-3">✦ Tes zones d&apos;ombre</p>
          <ul className="space-y-2">
            {data.shadows.map((c, i) => (
              <li key={i} className="text-xs text-[var(--aurea-gray)] flex items-start gap-2">
                <span className="text-[var(--aurea-terracotta)]">•</span>
                <span>{c}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Guérison */}
      <div className="bg-[var(--aurea-black)] text-[var(--aurea-cream)] p-4 text-center mt-4">
        <p className="text-[10px] uppercase tracking-widest mb-2">✦ Ton chemin de guérison</p>
        <p className="text-sm">{data.healingPath}</p>
      </div>
    </div>
  );
}

// ============================================
// COMPOSANT ASCENDANT DÉTAILLÉ
// ============================================

function RisingSection({ sign }: { sign: ZodiacSign }) {
  const data = RISING_IN_SIGNS[sign];
  if (!data) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center py-4 bg-[var(--aurea-cream-darker)] rounded">
        <span className="text-4xl">{ZODIAC_SYMBOLS[sign]}</span>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }} className="mt-2">
          Ascendant {SIGN_DESCRIPTIONS[sign].nameFr}
        </h2>
        <p className="text-sm text-[var(--aurea-gray)] mt-1">{data.firstImpression}</p>
      </div>

      {/* Description */}
      <CollapsibleSection title="Ta façon d'apparaître au monde" emoji="↑" color="gray" defaultOpen={true}>
        <p className="text-sm leading-relaxed whitespace-pre-line">{data.detailed}</p>
      </CollapsibleSection>

      {/* Physique */}
      <div className="bg-[var(--aurea-cream-darker)] p-4">
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)] mb-2">✦ Tendances physiques</p>
        <p className="text-sm">{data.physicalTendencies}</p>
      </div>

      {/* Approche */}
      <div className="border-l-4 border-[var(--aurea-gray)] pl-4">
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)] mb-2">✦ Ton approche de la vie</p>
        <p className="text-sm">{data.approachToLife}</p>
      </div>

      {/* Évolution */}
      <div className="bg-[var(--aurea-black)] text-[var(--aurea-cream)] p-4 text-center">
        <p className="text-[10px] uppercase tracking-widest mb-2">✦ Chemin de développement</p>
        <p className="text-sm">{data.developmentPath}</p>
      </div>
    </div>
  );
}

// ============================================
// COMPOSANT AUTRES PLANÈTES
// ============================================

function PlanetSection({ planet, sign }: { planet: Planet; sign: ZodiacSign }) {
  const dataMap: Record<string, Record<ZodiacSign, { title: string; detailed: string }>> = {
    Venus: VENUS_IN_SIGNS,
    Mars: MARS_IN_SIGNS,
    Jupiter: JUPITER_IN_SIGNS,
    Saturn: SATURN_IN_SIGNS,
  };

  const data = dataMap[planet]?.[sign];
  if (!data) return null;

  const planetInfo = PLANET_MEANINGS[planet];

  return (
    <div className="py-4 border-b border-[var(--aurea-cream-dark)] last:border-0">
      <div className="flex items-start gap-4">
        <div className="text-2xl">{planetInfo.symbol}</div>
        <div className="flex-1">
          <p className="text-sm font-medium">{planetInfo.name} en {SIGN_DESCRIPTIONS[sign].nameFr}</p>
          <p className="text-xs text-[var(--aurea-terracotta)] mb-2">{data.title}</p>
          <p className="text-xs text-[var(--aurea-gray)] leading-relaxed">{data.detailed}</p>
        </div>
      </div>
    </div>
  );
}

// ============================================
// BIG THREE RÉSUMÉ
// ============================================

function BigThreeSummary({ chart }: { chart: NatalChartData }) {
  return (
    <div className="grid grid-cols-3 gap-4 px-8 py-6">
      <div className="text-center">
        <div className="w-16 h-16 mx-auto rounded-full bg-[var(--aurea-black)] text-[var(--aurea-cream)] flex items-center justify-center text-2xl mb-2">
          {ZODIAC_SYMBOLS[chart.sun.sign]}
        </div>
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)]">Soleil</p>
        <p className="text-sm">{SIGN_DESCRIPTIONS[chart.sun.sign].nameFr}</p>
      </div>
      <div className="text-center">
        <div className="w-16 h-16 mx-auto rounded-full border-2 border-[var(--aurea-sage)] flex items-center justify-center text-2xl mb-2">
          {ZODIAC_SYMBOLS[chart.moon.sign]}
        </div>
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)]">Lune</p>
        <p className="text-sm">{SIGN_DESCRIPTIONS[chart.moon.sign].nameFr}</p>
      </div>
      <div className="text-center">
        <div className="w-16 h-16 mx-auto rounded-full border-2 border-[var(--aurea-gray)] flex items-center justify-center text-2xl mb-2">
          {ZODIAC_SYMBOLS[chart.rising.sign]}
        </div>
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)]">Ascendant</p>
        <p className="text-sm">{SIGN_DESCRIPTIONS[chart.rising.sign].nameFr}</p>
      </div>
    </div>
  );
}

// ============================================
// PAGE PRINCIPALE
// ============================================

export default function ChartPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeSection, setActiveSection] = useState<'sun' | 'moon' | 'rising' | 'planets'>('sun');

  useEffect(() => {
    const userProfile = getUserProfile();
    
    if (!userProfile) {
      router.push('/onboarding');
      return;
    }
    
    setProfile(userProfile);
    incrementCounter('chartsViewed');
    setIsLoading(false);
  }, [router]);

  if (isLoading || !profile) {
    return (
      <div className="min-h-screen bg-[var(--aurea-cream)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border border-[var(--aurea-black)] rounded-full mx-auto mb-4 animate-pulse" />
          <p className="text-sm text-[var(--aurea-gray)]">Chargement de ton thème...</p>
        </div>
      </div>
    );
  }

  const chart = profile.natalChart;
  const birthDate = new Date(profile.birthData.date);

  return (
    <main className="min-h-screen bg-[var(--aurea-cream)] pb-28">
      {/* Header */}
      <header className="pt-16 px-8 pb-4 text-center">
        <p className="text-[10px] uppercase tracking-widest text-[var(--aurea-gray)] mb-2">Thème natal de</p>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400 }}>
          {profile.name}
        </h1>
        <p className="text-[12px] text-[var(--aurea-gray)] mt-1">
          {birthDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
          {profile.birthData.time && ` · ${profile.birthData.time}`}
        </p>
      </header>

      {/* Big Three Summary */}
      <BigThreeSummary chart={chart} />

      {/* Navigation Tabs */}
      <div className="flex justify-center gap-1 px-4 mb-6 overflow-x-auto">
        {[
          { id: 'sun', label: 'Soleil', emoji: '☀️' },
          { id: 'moon', label: 'Lune', emoji: '🌙' },
          { id: 'rising', label: 'Ascendant', emoji: '↑' },
          { id: 'planets', label: 'Planètes', emoji: '✧' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSection(tab.id as typeof activeSection)}
            className={`px-4 py-2 text-[11px] uppercase tracking-wider transition-colors whitespace-nowrap ${
              activeSection === tab.id 
                ? 'bg-[var(--aurea-black)] text-[var(--aurea-cream)]' 
                : 'text-[var(--aurea-gray)] hover:bg-[var(--aurea-cream-dark)]'
            }`}
          >
            {tab.emoji} {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="px-6">
        {activeSection === 'sun' && <SunSection sign={chart.sun.sign} />}
        {activeSection === 'moon' && <MoonSection sign={chart.moon.sign} />}
        {activeSection === 'rising' && <RisingSection sign={chart.rising.sign} />}
        {activeSection === 'planets' && (
          <div className="space-y-2">
            <p className="text-[10px] uppercase tracking-widest text-[var(--aurea-gray)] mb-4">
              Positions planétaires
            </p>
            <PlanetSection planet="Venus" sign={chart.planets.Venus.sign} />
            <PlanetSection planet="Mars" sign={chart.planets.Mars.sign} />
            <PlanetSection planet="Jupiter" sign={chart.planets.Jupiter.sign} />
            <PlanetSection planet="Saturn" sign={chart.planets.Saturn.sign} />
          </div>
        )}
      </div>

      {/* Links to other features */}
      <div className="px-6 mt-8 space-y-3">
        <Link 
          href="/weekly"
          className="block w-full p-4 bg-[var(--aurea-terracotta)] text-[var(--aurea-cream)] text-center transition-opacity hover:opacity-90"
        >
          <span className="text-[11px] uppercase tracking-wider">◇ Voir ton suivi hebdomadaire →</span>
        </Link>
        <Link 
          href="/solar-return"
          className="block w-full p-4 bg-[var(--aurea-cream-dark)] text-center transition-colors hover:bg-[var(--aurea-cream-darker)]"
        >
          <span className="text-[11px] uppercase tracking-wider">☀️ Ta révolution solaire (année) →</span>
        </Link>
        <Link 
          href="/transits"
          className="block w-full p-4 border border-[var(--aurea-cream-dark)] text-center transition-colors hover:bg-[var(--aurea-cream-dark)]"
        >
          <span className="text-[11px] uppercase tracking-wider">✧ Transits actuels →</span>
        </Link>
      </div>

      <BottomNav active="chart" />
    </main>
  );
}
