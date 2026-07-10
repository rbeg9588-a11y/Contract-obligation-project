"use client";

import { useAppStore } from "@/lib/store";
import { ThreeDBackground } from "@/components/three-d-background";
import { AppShell } from "@/components/layout/app-shell";
import { LandingView } from "@/components/views/landing-view";
import { AuthView } from "@/components/views/auth-view";
import { DashboardView } from "@/components/views/dashboard-view";
import { UploadView } from "@/components/views/upload-view";
import { ContractDetailsView } from "@/components/views/contract-details-view";
import { AiAnalysisView } from "@/components/views/ai-analysis-view";
import { ObligationsView } from "@/components/views/obligations-view";
import { CalendarView } from "@/components/views/calendar-view";
import { NotificationsView } from "@/components/views/notifications-view";
import { AnalyticsView } from "@/components/views/analytics-view";
import { SettingsView } from "@/components/views/settings-view";
import { ProfileView } from "@/components/views/profile-view";
import { HelpView } from "@/components/views/help-view";
import { NotFoundView } from "@/components/views/not-found-view";

export default function Home() {
  const { isAuthenticated, currentView } = useAppStore();

  return (
    <>
      <ThreeDBackground />

      {/* Landing & Auth are full-screen views without the app shell */}
      {!isAuthenticated && currentView === "landing" && <LandingView />}
      {!isAuthenticated && (currentView === "login" || currentView === "register") && (
        <AuthView mode={currentView === "login" ? "login" : "register"} />
      )}

      {/* If user is not authenticated but trying to access app views, show landing */}
      {!isAuthenticated && !["landing", "login", "register"].includes(currentView) && <LandingView />}

      {/* Authenticated app shell with all views */}
      {isAuthenticated && (
        <AppShell>
          {currentView === "dashboard" && <DashboardView />}
          {currentView === "upload" && <UploadView />}
          {currentView === "contract-details" && <ContractDetailsView />}
          {currentView === "ai-analysis" && <AiAnalysisView />}
          {currentView === "obligations" && <ObligationsView />}
          {currentView === "calendar" && <CalendarView />}
          {currentView === "notifications" && <NotificationsView />}
          {currentView === "analytics" && <AnalyticsView />}
          {currentView === "settings" && <SettingsView />}
          {currentView === "profile" && <ProfileView />}
          {currentView === "help" && <HelpView />}
          {currentView === "404" && <NotFoundView />}
        </AppShell>
      )}

      {/* If authenticated but view is landing, redirect to dashboard */}
      {isAuthenticated && currentView === "landing" && (
        <AppShell>
          <DashboardView />
        </AppShell>
      )}
    </>
  );
}
