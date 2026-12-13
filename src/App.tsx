/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AtomFieldBackground } from './components/AtomFieldBackground';
import { ContactSection } from './components/ContactSection';
import { DarknessSpotlight } from './components/DarknessSpotlight';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { LocationSection } from './components/LocationSection';
import { MasterPlanPage } from './components/MasterPlanPage';
import { MinionCutscene } from './components/MinionCutscene';
import { MissionPage } from './components/MissionPage';
import { Navbar } from './components/Navbar';
import { PhotonWallet } from './components/PhotonWallet';
import { ServicesSection } from './components/ServicesSection';
import { TrustSection } from './components/TrustSection';
import type { ServiceOption } from './utils/business';
import {
  loadFundraisingState,
  type FundraisingState,
} from './utils/fundraising';
import {
  claimPhotonCredits,
  completeCutscene,
  createInitialWalletState,
  resetDarkness,
  triggerIllumination,
  type WalletState,
} from './utils/illumination';
import {
  isSubPageHash,
  resolvePageFromHash,
  type AppPage,
} from './utils/navigation';
import {
  buildProductOrderMessage,
  getCategoryById,
  type ProductItem,
} from './utils/products';

export type { AppPage };

export default function App() {
  const [activePage, setActivePage] = useState<AppPage>(() => {
    if (typeof window !== 'undefined') {
      return resolvePageFromHash(window.location.hash);
    }
    return 'home';
  });
  const [selectedService, setSelectedService] = useState<ServiceOption>(
    'About Emition / Say Hello',
  );
  const [prefilledMessage, setPrefilledMessage] = useState<string>('');
  const [prefilledRevision, setPrefilledRevision] = useState<number>(0);
  const [wallet, setWallet] = useState<WalletState>(() => {
    const initial = createInitialWalletState();
    if (
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('autostart') === '1'
    ) {
      return { ...initial, phase: 'illuminated' };
    }
    return initial;
  });
  const [revealUnderlyingSite, setRevealUnderlyingSite] = useState(false);
  const [fundraising] = useState<FundraisingState>(() =>
    loadFundraisingState(),
  );

  const contactNameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.body.dataset.illuminationPhase = wallet.phase;
  }, [wallet.phase]);

  useEffect(() => {
    const handleHashChange = () => {
      setActivePage(resolvePageFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const openHomeSection = (sectionId?: string) => {
    setActivePage('home');
    if (typeof window !== 'undefined' && isSubPageHash(window.location.hash)) {
      window.history.replaceState(null, '', sectionId ? `#${sectionId}` : '#top');
    }
    window.setTimeout(() => {
      if (sectionId) {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
        if (sectionId === 'contact') {
          window.setTimeout(() => {
            contactNameInputRef.current?.focus({ preventScroll: true });
          }, 350);
        }
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 30);
  };

  const openMission = () => {
    setActivePage('mission');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#mission');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openMasterPlan = () => {
    setActivePage('master-plan');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', '#master-plan');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToContact = () => {
    openHomeSection('contact');
  };

  const handleSelectProduct = (product: ProductItem) => {
    const category = getCategoryById(product.categoryId);
    setSelectedService(category.serviceOption);
    setPrefilledMessage(buildProductOrderMessage(product));
    setPrefilledRevision((prev) => prev + 1);
    scrollToContact();
  };

  const handleContactWithIntent = (service: ServiceOption, message: string) => {
    setSelectedService(service);
    setPrefilledMessage(message);
    setPrefilledRevision((prev) => prev + 1);
    scrollToContact();
  };

  const handleClaimCredits = () => {
    setWallet((prev) => claimPhotonCredits(prev));
  };

  const handleTriggerIllumination = () => {
    setRevealUnderlyingSite(false);
    setWallet((prev) => triggerIllumination(prev));
  };

  const handleCutsceneWhiteout = () => {
    setRevealUnderlyingSite(true);
  };

  const handleCutsceneComplete = () => {
    setRevealUnderlyingSite(false);
    setWallet((prev) => completeCutscene(prev));
  };

  const handleResetDarkness = () => {
    setRevealUnderlyingSite(false);
    setWallet(resetDarkness());
  };

  const isDarknessActive =
    wallet.phase === 'dark' ||
    (wallet.phase === 'cutscene' && !revealUnderlyingSite);

  return (
    <div className="relative min-h-screen bg-[#06070B] text-[#F9F8F5]">
      <AtomFieldBackground paused={wallet.phase === 'cutscene'} />

      <DarknessSpotlight active={isDarknessActive} />

      <PhotonWallet
        wallet={wallet}
        onClaimCredits={handleClaimCredits}
        onIlluminate={handleTriggerIllumination}
        onResetDarkness={handleResetDarkness}
      />

      <MinionCutscene
        active={wallet.phase === 'cutscene'}
        onReachWhiteout={handleCutsceneWhiteout}
        onComplete={handleCutsceneComplete}
      />

      <div className="relative z-10">
        <Navbar
          activePage={activePage}
          fundraisingRaisedGbp={fundraising.raisedGbp}
          onNavigateHome={openHomeSection}
          onOpenMasterPlan={openMasterPlan}
          onPrimaryAction={scrollToContact}
        />
        <main>
          {activePage === 'mission' ? (
            <MissionPage
              onBackHome={() => openHomeSection()}
              onGoToProducts={() => openHomeSection('services')}
              onGoToContact={scrollToContact}
            />
          ) : activePage === 'master-plan' ? (
            <MasterPlanPage
              fundraising={fundraising}
              onBackHome={() => openHomeSection()}
              onGoToContact={scrollToContact}
            />
          ) : (
            <>
              <HeroSection
                onPrimaryAction={scrollToContact}
                onExploreProducts={() => openHomeSection('services')}
                onOpenMission={openMission}
                onSelectProduct={handleSelectProduct}
              />
              <ServicesSection
                onSelectProduct={handleSelectProduct}
                onContactWithIntent={handleContactWithIntent}
                onOpenMission={openMission}
                onOpenMasterPlan={openMasterPlan}
              />
              <AboutSection onOpenMission={openMission} />
              <TrustSection onOpenMission={openMission} />
              <LocationSection onOpenMission={openMission} />
              <ContactSection
                selectedService={selectedService}
                onServiceChange={setSelectedService}
                prefilledMessage={prefilledMessage}
                prefilledRevision={prefilledRevision}
                nameInputRef={contactNameInputRef}
              />
              <FaqSection onOpenMission={openMission} />
            </>
          )}
        </main>
        <Footer
          onNavigateHome={openHomeSection}
          onOpenMasterPlan={openMasterPlan}
        />
      </div>
    </div>
  );
}
