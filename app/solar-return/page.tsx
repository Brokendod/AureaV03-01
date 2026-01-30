'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ZODIAC_SYMBOLS, 
  SIGN_DESCRIPTIONS,
  ZodiacSign
} from '@/lib/astro';
import { getUserProfile, UserProfile } from '@/lib/user-profile';
import { calculateSolarReturn, getSolarReturnSummary, SolarReturnTheme } from '@/lib/revolution-solaire';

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
// COMPOSANTS
// ============================================

function YearHeader({ solarReturn, name }: { solarReturn: SolarReturnTheme; name: string }) {
  const summary = getSolarReturnSummary(solarReturn);
  
  return (
    <div className="px-6 py-8 text-center">
      <p className="text-[10px] uppercase tracking-widest text-[var(--aurea-gray)] mb-2">
        Révolution Solaire {solarReturn.year}
      </p>
      <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400 }}>
        L&apos;Année de {name}
      </h1>
      <p className="text-xs text-[var(--aurea-gray)] mt-2">
        Du {solarReturn.returnDate.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
      </p>
      
      {/* Ascendant de l'année */}
      <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-[var(--aurea-terracotta)] text-[var(--aurea-cream)] rounded-full">
        <span className="text-lg">{ZODIAC_SYMBOLS[solarReturn.positions.rising.sign]}</span>
        <span className="text-sm">Ascendant {SIGN_DESCRIPTIONS[solarReturn.positions.rising.sign].nameFr}</span>
      </div>
      
      <p className="text-sm text-[var(--aurea-gray)] mt-4 max-w-xs mx-auto">
        {summary.mainTheme}
      </p>
    </div>
  );
}

function YearThemes({ solarReturn }: { solarReturn: SolarReturnTheme }) {
  const areaLabels: Record<string, { label: string; emoji: string }> = {
    career: { label: 'Carrière', emoji: '💼' },
    love: { label: 'Amour', emoji: '💕' },
    health: { label: 'Santé', emoji: '🌿' },
    finances: { label: 'Finances', emoji: '💰' },
    growth: { label: 'Croissance', emoji: '🌱' },
    relationships: { label: 'Relations', emoji: '👥' },
    creativity: { label: 'Créativité', emoji: '✨' },
    spirituality: { label: 'Spiritualité', emoji: '🔮' }
  };

  return (
    <div className="px-6 mb-8">
      <p className="text-[10px] uppercase tracking-widest text-[var(--aurea-gray)] mb-4">
        Thèmes de ton année
      </p>
      
      <div className="space-y-4">
        {solarReturn.themes.map((theme, index) => {
          const area = areaLabels[theme.area] || { label: theme.area, emoji: '✦' };
          
          return (
            <div 
              key={index}
              className="bg-[var(--aurea-cream-dark)] p-4 rounded-lg"
            >
              <div className="flex items-start gap-3">
                <span className="text-xl">{area.emoji}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-sm font-medium">{theme.title}</p>
                    <div className="flex gap-0.5">
                      {[1, 2, 3, 4, 5].map((i) => (
                        <div 
                          key={i}
                          className={`w-1.5 h-1.5 rounded-full ${
                            i <= theme.intensity ? 'bg-[var(--aurea-terracotta)]' : 'bg-[var(--aurea-cream-darker)]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-[var(--aurea-gray)] mb-2">{theme.description}</p>
                  <p className="text-xs text-[var(--aurea-sage)]">💡 {theme.advice}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MonthlyForecast({ solarReturn }: { solarReturn: SolarReturnTheme }) {
  const [expandedMonth, setExpandedMonth] = useState<number | null>(null);
  
  const energyColors: Record<string, string> = {
    expansion: 'bg-[var(--aurea-sage)]',
    consolidation: 'bg-[var(--aurea-gray-light)]',
    transition: 'bg-[#D4A043]',
    challenge: 'bg-[var(--aurea-terracotta)]',
    opportunity: 'bg-[var(--aurea-sage)]'
  };

  const energyLabels: Record<string, string> = {
    expansion: 'Expansion',
    consolidation: 'Consolidation',
    transition: 'Transition',
    challenge: 'Défi',
    opportunity: 'Opportunité'
  };

  return (
    <div className="px-6 mb-8">
      <p className="text-[10px] uppercase tracking-widest text-[var(--aurea-gray)] mb-4">
        Mois par mois
      </p>
      
      <div className="space-y-2">
        {solarReturn.monthlyFocus.map((month) => (
          <div key={month.month}>
            <button
              onClick={() => setExpandedMonth(expandedMonth === month.month ? null : month.month)}
              className="w-full flex items-center justify-between p-4 bg-[var(--aurea-cream-dark)] hover:bg-[var(--aurea-cream-darker)] transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`w-2 h-2 rounded-full ${energyColors[month.energy]}`} />
                <span className="text-sm font-medium">{month.monthName}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-[var(--aurea-gray)]">{energyLabels[month.energy]}</span>
                <span className="opacity-50">{expandedMonth === month.month ? '−' : '+'}</span>
              </div>
            </button>
            
            {expandedMonth === month.month && (
              <div className="p-4 border-l-2 border-[var(--aurea-terracotta)] ml-4 bg-[var(--aurea-cream-darker)]">
                <p className="text-sm font-medium mb-2">{month.theme}</p>
                <p className="text-xs text-[var(--aurea-gray)] mb-3">{month.description}</p>
                
                <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)] mb-2">Focus</p>
                <div className="flex flex-wrap gap-2">
                  {month.focusAreas.map((area, i) => (
                    <span 
                      key={i}
                      className="text-[10px] px-2 py-1 bg-[var(--aurea-cream)] rounded"
                    >
                      {area}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function KeyDates({ solarReturn }: { solarReturn: SolarReturnTheme }) {
  const typeColors: Record<string, { bg: string; text: string }> = {
    opportunity: { bg: 'bg-[var(--aurea-sage-bg)]', text: 'text-[var(--aurea-sage)]' },
    challenge: { bg: 'bg-[var(--aurea-terracotta-bg)]', text: 'text-[var(--aurea-terracotta)]' },
    turning_point: { bg: 'bg-[var(--aurea-cream-darker)]', text: 'text-[var(--aurea-black)]' },
    completion: { bg: 'bg-[var(--aurea-sage-bg)]', text: 'text-[var(--aurea-sage)]' }
  };

  const typeLabels: Record<string, string> = {
    opportunity: '✨ Opportunité',
    challenge: '⚠️ Défi',
    turning_point: '🔄 Tournant',
    completion: '✓ Accomplissement'
  };

  return (
    <div className="px-6 mb-8">
      <p className="text-[10px] uppercase tracking-widest text-[var(--aurea-gray)] mb-4">
        Dates clés à surveiller
      </p>
      
      <div className="space-y-3">
        {solarReturn.keyDates.slice(0, 6).map((keyDate, index) => {
          const colors = typeColors[keyDate.type] || typeColors.turning_point;
          
          return (
            <div 
              key={index}
              className={`p-4 rounded-lg ${colors.bg}`}
            >
              <div className="flex items-start justify-between mb-2">
                <p className="text-sm font-medium">{keyDate.event}</p>
                <p className={`text-xs ${colors.text}`}>{typeLabels[keyDate.type]}</p>
              </div>
              <p className="text-xs text-[var(--aurea-gray)] mb-1">
                {keyDate.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
              <p className="text-xs text-[var(--aurea-gray)]">{keyDate.description}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================
// PAGE PRINCIPALE
// ============================================

export default function SolarReturnPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [solarReturn, setSolarReturn] = useState<SolarReturnTheme | null>(null);

  useEffect(() => {
    const userProfile = getUserProfile();
    
    if (!userProfile) {
      router.push('/onboarding');
      return;
    }
    
    setProfile(userProfile);
    
    // Calculer la révolution solaire
    const birthDate = new Date(userProfile.birthData.date);
    const currentYear = new Date().getFullYear();
    
    try {
      const sr = calculateSolarReturn(
        birthDate,
        userProfile.birthData.time,
        userProfile.birthData.location.latitude,
        userProfile.birthData.location.longitude,
        currentYear
      );
      setSolarReturn(sr);
    } catch (error) {
      console.error('Erreur calcul révolution solaire:', error);
    }
    
    setIsLoading(false);
  }, [router]);

  if (isLoading || !profile) {
    return (
      <div className="min-h-screen bg-[var(--aurea-cream)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border border-[var(--aurea-black)] rounded-full mx-auto mb-4 animate-pulse" />
          <p className="text-sm text-[var(--aurea-gray)]">Calcul de ton année...</p>
        </div>
      </div>
    );
  }

  if (!solarReturn) {
    return (
      <div className="min-h-screen bg-[var(--aurea-cream)] flex items-center justify-center">
        <div className="text-center px-8">
          <p className="text-sm text-[var(--aurea-gray)]">
            Impossible de calculer ta révolution solaire pour le moment.
          </p>
          <Link href="/chart" className="text-[var(--aurea-terracotta)] text-sm mt-4 inline-block">
            ← Retour au thème
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--aurea-cream)] pb-28">
      {/* Header */}
      <header className="pt-12 px-8">
        <Link href="/chart" className="text-xs text-[var(--aurea-gray)]">
          ← Retour au thème
        </Link>
      </header>

      {/* Year Header */}
      <YearHeader solarReturn={solarReturn} name={profile.name} />

      {/* Thèmes */}
      <YearThemes solarReturn={solarReturn} />

      {/* Prévisions mensuelles */}
      <MonthlyForecast solarReturn={solarReturn} />

      {/* Dates clés */}
      <KeyDates solarReturn={solarReturn} />

      {/* Note */}
      <div className="px-6 mb-8">
        <div className="bg-[var(--aurea-black)] text-[var(--aurea-cream)] p-4 rounded-lg text-center">
          <p className="text-[10px] uppercase tracking-widest mb-2">✦</p>
          <p className="text-xs">
            Ta révolution solaire commence à ton anniversaire et influence ton année entière.
            C&apos;est ton thème astrologique personnel pour {solarReturn.year}.
          </p>
        </div>
      </div>

      <BottomNav active="chart" />
    </main>
  );
}
