'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { 
  ZODIAC_SYMBOLS, 
  SIGN_DESCRIPTIONS, 
  getCurrentTransits,
  ZodiacSign,
  Planet,
  NatalChartData
} from '@/lib/astro';
import { getUserProfile, UserProfile } from '@/lib/user-profile';
import { getMoonPhase, MoonPhaseInfo } from '@/lib/lunar-calendar';
import { getDayForecast, DayForecast } from '@/lib/favorable-days';

// Helper pour convertir NatalChartData vers Record<Planet, ZodiacSign>
function chartToPositions(chart: NatalChartData): Record<Planet, ZodiacSign> {
  return {
    Sun: chart.sun.sign,
    Moon: chart.moon.sign,
    Mercury: chart.planets.Mercury.sign,
    Venus: chart.planets.Venus.sign,
    Mars: chart.planets.Mars.sign,
    Jupiter: chart.planets.Jupiter.sign,
    Saturn: chart.planets.Saturn.sign,
    Uranus: chart.planets.Uranus.sign,
    Neptune: chart.planets.Neptune.sign,
    Pluto: chart.planets.Pluto.sign,
  };
}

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
// TYPES
// ============================================

interface DayData {
  date: Date;
  dayName: string;
  dayNumber: number;
  isToday: boolean;
  moonPhase: MoonPhaseInfo;
  forecast: DayForecast;
  focus: string;
  advice: string;
}

// ============================================
// UTILITAIRES
// ============================================

const DAYS_FR = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
const DAYS_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

function getWeekDays(): Date[] {
  const today = new Date();
  const dayOfWeek = today.getDay();
  const monday = new Date(today);
  monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  
  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);
    days.push(day);
  }
  return days;
}

function getDayFocus(forecast: DayForecast, moonPhase: MoonPhaseInfo): string {
  const level = forecast.overall.level;
  const phase = moonPhase.phase;
  
  if (phase === 'new_moon') return 'Intentions & nouveaux départs';
  if (phase === 'full_moon') return 'Accomplissement & libération';
  if (level === 'excellent') return 'Jour parfait pour agir';
  if (level === 'good') return 'Énergies favorables';
  if (level === 'challenging') return 'Patience recommandée';
  if (level === 'difficult') return 'Introspection conseillée';
  return 'Journée équilibrée';
}

function getDayAdvice(forecast: DayForecast, moonPhase: MoonPhaseInfo, sunSign: ZodiacSign): string {
  const level = forecast.overall.level;
  const moonSign = moonPhase.sign;
  
  const advices: Record<string, string> = {
    excellent: `Journée exceptionnelle ! La Lune en ${SIGN_DESCRIPTIONS[moonSign].nameFr} amplifie tes capacités naturelles de ${SIGN_DESCRIPTIONS[sunSign].nameFr}.`,
    good: `Bonne énergie aujourd'hui. Profite de cette harmonie entre la Lune en ${SIGN_DESCRIPTIONS[moonSign].nameFr} et ton essence.`,
    neutral: `Journée stable. La Lune en ${SIGN_DESCRIPTIONS[moonSign].nameFr} t'invite à maintenir le cap.`,
    challenging: `Journée demandante. La Lune en ${SIGN_DESCRIPTIONS[moonSign].nameFr} peut créer des tensions — reste centré.`,
    difficult: `Énergie complexe. Prends soin de toi, évite les grandes décisions.`
  };
  
  return advices[level] || advices.neutral;
}

// ============================================
// COMPOSANTS
// ============================================

function WeekOverview({ days, selectedDay, onSelectDay }: { 
  days: DayData[]; 
  selectedDay: number;
  onSelectDay: (index: number) => void;
}) {
  return (
    <div className="px-4 py-6">
      <div className="flex justify-between gap-1">
        {days.map((day, index) => {
          const levelColors: Record<string, string> = {
            excellent: 'bg-[var(--aurea-sage)]',
            good: 'bg-[var(--aurea-sage-soft)]',
            neutral: 'bg-[var(--aurea-gray-light)]',
            challenging: 'bg-[var(--aurea-terracotta-soft)]',
            difficult: 'bg-[var(--aurea-terracotta)]'
          };
          
          return (
            <button
              key={index}
              onClick={() => onSelectDay(index)}
              className={`flex-1 py-3 px-1 rounded-lg transition-all ${
                selectedDay === index 
                  ? 'bg-[var(--aurea-black)] text-[var(--aurea-cream)]' 
                  : 'bg-[var(--aurea-cream-dark)]'
              }`}
            >
              <p className="text-[10px] uppercase tracking-wider opacity-60">
                {DAYS_SHORT[day.date.getDay()]}
              </p>
              <p className={`text-lg font-medium ${day.isToday && selectedDay !== index ? 'text-[var(--aurea-terracotta)]' : ''}`}>
                {day.dayNumber}
              </p>
              <div className={`w-2 h-2 rounded-full mx-auto mt-1 ${levelColors[day.forecast.overall.level]}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}

function DayDetail({ day, sunSign }: { day: DayData; sunSign: ZodiacSign }) {
  const levelLabels: Record<string, { label: string; color: string }> = {
    excellent: { label: 'Excellent', color: 'text-[var(--aurea-sage)]' },
    good: { label: 'Favorable', color: 'text-[var(--aurea-sage)]' },
    neutral: { label: 'Neutre', color: 'text-[var(--aurea-gray)]' },
    challenging: { label: 'Délicat', color: 'text-[var(--aurea-terracotta)]' },
    difficult: { label: 'Difficile', color: 'text-[var(--aurea-terracotta)]' }
  };

  const levelInfo = levelLabels[day.forecast.overall.level] || levelLabels.neutral;

  return (
    <div className="px-6 space-y-6">
      {/* Header du jour */}
      <div className="text-center py-4">
        <p className="text-[10px] uppercase tracking-widest text-[var(--aurea-gray)]">
          {day.isToday ? "Aujourd'hui" : DAYS_FR[day.date.getDay()]}
        </p>
        <h2 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.5rem' }}>
          {day.date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
        </h2>
        <p className={`text-sm mt-1 ${levelInfo.color}`}>
          {levelInfo.label} • Score {day.forecast.overall.score}/100
        </p>
      </div>

      {/* Lune du jour */}
      <div className="bg-[var(--aurea-cream-dark)] p-4 rounded-lg">
        <div className="flex items-center gap-4">
          <span className="text-3xl">{day.moonPhase.emoji}</span>
          <div>
            <p className="text-sm font-medium">{day.moonPhase.phaseFr}</p>
            <p className="text-xs text-[var(--aurea-gray)]">
              {ZODIAC_SYMBOLS[day.moonPhase.sign]} Lune en {SIGN_DESCRIPTIONS[day.moonPhase.sign].nameFr}
            </p>
            <p className="text-xs text-[var(--aurea-gray)]">
              Illumination: {day.moonPhase.illumination}%
            </p>
          </div>
        </div>
      </div>

      {/* Focus du jour */}
      <div className="bg-[var(--aurea-terracotta)] text-[var(--aurea-cream)] p-4 text-center rounded-lg">
        <p className="text-[10px] uppercase tracking-widest mb-2">✦ Focus du jour</p>
        <p className="text-sm">{day.focus}</p>
      </div>

      {/* Conseil personnalisé */}
      <div className="border-l-4 border-[var(--aurea-sage)] pl-4">
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-sage)] mb-2">
          Conseil pour {SIGN_DESCRIPTIONS[sunSign].nameFr}
        </p>
        <p className="text-sm text-[var(--aurea-gray)]">{day.advice}</p>
      </div>

      {/* Énergie par domaine */}
      <div>
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)] mb-4">
          Énergies du jour
        </p>
        <div className="space-y-3">
          {Object.entries(day.forecast.areas).slice(0, 5).map(([area, rating]) => {
            const areaLabels: Record<string, string> = {
              love: '💕 Amour',
              career: '💼 Carrière',
              finance: '💰 Finances',
              health: '🌿 Santé',
              creativity: '✨ Créativité',
              communication: '💬 Communication',
              spirituality: '🔮 Spiritualité'
            };
            
            return (
              <div key={area} className="flex items-center gap-3">
                <span className="text-xs w-28">{areaLabels[area] || area}</span>
                <div className="flex-1 h-2 bg-[var(--aurea-cream-dark)] rounded-full overflow-hidden">
                  <div 
                    className={`h-full rounded-full ${
                      rating.score >= 70 ? 'bg-[var(--aurea-sage)]' :
                      rating.score >= 50 ? 'bg-[var(--aurea-gray-light)]' :
                      'bg-[var(--aurea-terracotta)]'
                    }`}
                    style={{ width: `${rating.score}%` }}
                  />
                </div>
                <span className="text-xs text-[var(--aurea-gray)] w-8">{rating.score}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Conseil du jour */}
      <div className="bg-[var(--aurea-cream-darker)] p-4 rounded-lg">
        <p className="text-[10px] uppercase tracking-wider text-[var(--aurea-gray)] mb-2">
          💡 Conseil astrologique
        </p>
        <p className="text-sm">{day.forecast.overall.advice}</p>
      </div>
    </div>
  );
}

function WeekSummary({ days }: { days: DayData[] }) {
  const avgScore = Math.round(days.reduce((acc, d) => acc + d.forecast.overall.score, 0) / 7);
  const bestDay = days.reduce((best, d) => d.forecast.overall.score > best.forecast.overall.score ? d : best);
  const challengingDays = days.filter(d => d.forecast.overall.level === 'challenging' || d.forecast.overall.level === 'difficult');

  return (
    <div className="px-6 mb-6">
      <div className="bg-[var(--aurea-black)] text-[var(--aurea-cream)] p-5 rounded-lg">
        <p className="text-[10px] uppercase tracking-widest mb-3">Résumé de la semaine</p>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <p className="text-2xl font-light">{avgScore}</p>
            <p className="text-[10px] opacity-60">Score moyen /100</p>
          </div>
          <div>
            <p className="text-2xl font-light">{DAYS_SHORT[bestDay.date.getDay()]}</p>
            <p className="text-[10px] opacity-60">Meilleur jour</p>
          </div>
        </div>

        {challengingDays.length > 0 && (
          <p className="text-xs opacity-80">
            ⚠️ {challengingDays.length} jour{challengingDays.length > 1 ? 's' : ''} demandant plus d&apos;attention
          </p>
        )}
      </div>
    </div>
  );
}

// ============================================
// PAGE PRINCIPALE
// ============================================

export default function WeeklyPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDay, setSelectedDay] = useState(0);
  const [weekData, setWeekData] = useState<DayData[]>([]);

  useEffect(() => {
    const userProfile = getUserProfile();
    
    if (!userProfile) {
      router.push('/onboarding');
      return;
    }
    
    setProfile(userProfile);
    
    // Générer les données de la semaine
    const weekDays = getWeekDays();
    const today = new Date();
    const natalPositions = chartToPositions(userProfile.natalChart);
    
    const data: DayData[] = weekDays.map((date, index) => {
      const moonPhase = getMoonPhase(date);
      const forecast = getDayForecast(date, natalPositions);
      
      const isToday = date.toDateString() === today.toDateString();
      
      return {
        date,
        dayName: DAYS_FR[date.getDay()],
        dayNumber: date.getDate(),
        isToday,
        moonPhase,
        forecast,
        focus: getDayFocus(forecast, moonPhase),
        advice: getDayAdvice(forecast, moonPhase, userProfile.natalChart.sun.sign)
      };
    });
    
    setWeekData(data);
    
    // Sélectionner aujourd'hui par défaut
    const todayIndex = data.findIndex(d => d.isToday);
    if (todayIndex !== -1) setSelectedDay(todayIndex);
    
    setIsLoading(false);
  }, [router]);

  if (isLoading || !profile || weekData.length === 0) {
    return (
      <div className="min-h-screen bg-[var(--aurea-cream)] flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border border-[var(--aurea-black)] rounded-full mx-auto mb-4 animate-pulse" />
          <p className="text-sm text-[var(--aurea-gray)]">Calcul de ta semaine...</p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--aurea-cream)] pb-28">
      {/* Header */}
      <header className="pt-16 px-8 pb-2 text-center">
        <p className="text-[10px] uppercase tracking-widest text-[var(--aurea-gray)] mb-2">
          Suivi personnalisé
        </p>
        <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.75rem', fontWeight: 400 }}>
          Ta Semaine
        </h1>
        <p className="text-xs text-[var(--aurea-gray)] mt-1">
          Semaine du {weekData[0].date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}
        </p>
      </header>

      {/* Résumé */}
      <WeekSummary days={weekData} />

      {/* Sélecteur de jours */}
      <WeekOverview 
        days={weekData} 
        selectedDay={selectedDay} 
        onSelectDay={setSelectedDay} 
      />

      {/* Détail du jour sélectionné */}
      <DayDetail 
        day={weekData[selectedDay]} 
        sunSign={profile.natalChart.sun.sign} 
      />

      {/* Liens */}
      <div className="px-6 mt-8 space-y-3">
        <Link 
          href="/journal"
          className="block w-full p-4 bg-[var(--aurea-sage)] text-[var(--aurea-cream)] text-center transition-opacity hover:opacity-90 rounded-lg"
        >
          <span className="text-[11px] uppercase tracking-wider">📝 Écrire dans ton journal →</span>
        </Link>
        <Link 
          href="/lunar"
          className="block w-full p-4 border border-[var(--aurea-cream-dark)] text-center transition-colors hover:bg-[var(--aurea-cream-dark)] rounded-lg"
        >
          <span className="text-[11px] uppercase tracking-wider">🌙 Méditations lunaires →</span>
        </Link>
      </div>

      <BottomNav active="weekly" />
    </main>
  );
}
