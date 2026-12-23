import React from 'react';
import { AppProvider } from './context/AppContext';
import { TopHelplineBar } from './components/TopHelplineBar';
import { UrgentBanner } from './components/UrgentBanner';
import { Navbar } from './components/Navbar';
import { HeroSearch } from './components/HeroSearch';
import { HowItWorks } from './components/HowItWorks';
import { UrgentRequestsSection } from './components/UrgentRequestsSection';
import { DonorDirectory } from './components/DonorDirectory';
import { FaqSection } from './components/FaqSection';
import { BloodRequestModal } from './components/BloodRequestModal';
import { DonorRegistrationModal } from './components/DonorRegistrationModal';
import { DonorDetailsModal } from './components/DonorDetailsModal';
import { PledgeModal } from './components/PledgeModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { BloodCompatibilityModal } from './components/BloodCompatibilityModal';
import { EligibilityQuizModal } from './components/EligibilityQuizModal';
import { AmbulanceModal } from './components/AmbulanceModal';
import { DocumentViewerModal } from './components/DocumentViewerModal';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { ToastBanner } from './components/ToastBanner';
import { AuthGateModal } from './components/AuthGateModal';
import { SmsInboxModal } from './components/SmsInboxModal';
import { BloodFeedSection } from './components/BloodFeedSection';
import { ReportToAdminModal } from './components/ReportToAdminModal';

export default function App() {
  return (
    <AppProvider>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-200 pb-24 md:pb-0">
        {/* Main Coordinator Top Helpline Bar */}
        <TopHelplineBar />

        {/* Urgent Alert Banner along very top */}
        <UrgentBanner />

        {/* Navigation Bar */}
        <Navbar />

        {/* Main Content */}
        <main className="flex-1">
          {/* Hero & Quick Search */}
          <HeroSearch />

          {/* How It Works — 3 simple steps */}
          <HowItWorks />

          {/* Open Live Community Blood Feed (Need Blood / Donate Offer Posts) */}
          <BloodFeedSection />

          {/* Urgent Emergency Requests Section */}
          <UrgentRequestsSection />

          {/* Blood Donors Directory */}
          <DonorDirectory />

          {/* Frequently Asked Questions */}
          <FaqSection />
        </main>

        {/* Footer */}
        <Footer />

        {/* Mobile Sticky Quick Navigation Bar */}
        <MobileBottomNav />

        {/* Mandatory Member Gate & Global Action Modals */}
        <AuthGateModal />
        <SmsInboxModal />
        <ReportToAdminModal />
        <BloodRequestModal />
        <DonorRegistrationModal />
        <DonorDetailsModal />
        <PledgeModal />
        <AdminPanelModal />
        <BloodCompatibilityModal />
        <EligibilityQuizModal />
        <AmbulanceModal />
        <DocumentViewerModal />
        <ToastBanner />
      </div>
    </AppProvider>
  );
}
