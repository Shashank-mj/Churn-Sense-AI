import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar, TabType } from './components/Sidebar';
import { ChurnBotModal } from './components/ChurnBotModal';
import { ExecutiveOverview } from './views/ExecutiveOverview';
import { ChurnPredictorView } from './views/ChurnPredictorView';
import { Customer360View } from './views/Customer360View';
import { RetentionHubView } from './views/RetentionHubView';
import { SegmentationView } from './views/SegmentationView';
import { ModelMetricsView } from './views/ModelMetricsView';
import { AdminView } from './views/AdminView';
import { ApiService } from './services/api';
import { AnalyticsOverview } from './types';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('overview');
  const [activeModel, setActiveModel] = useState<string>('LightGBM');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('Telecom');
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);
  const [isAssistantOpen, setIsAssistantOpen] = useState<boolean>(false);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsOverview | null>(null);

  useEffect(() => {
    checkHealth();
    loadAnalytics();
    const interval = setInterval(checkHealth, 5000);
    return () => clearInterval(interval);
  }, []);

  const checkHealth = async () => {
    const status = await ApiService.checkStatus();
    setIsBackendConnected(status);
  };

  const loadAnalytics = async () => {
    const data = await ApiService.getAnalyticsOverview();
    setAnalyticsData(data);
  };

  return (
    <div className="min-h-screen bg-[#080b11] text-slate-100 flex flex-col font-sans">
      {/* Top Header Bar */}
      <Header
        activeModel={activeModel}
        onModelChange={setActiveModel}
        selectedIndustry={selectedIndustry}
        onIndustryChange={setSelectedIndustry}
        isBackendConnected={isBackendConnected}
        onOpenAssistant={() => setIsAssistantOpen(true)}
      />

      {/* Main Content Layout */}
      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          onTabChange={setActiveTab}
          atRiskCount={analyticsData?.risk_level_breakdown.High ? analyticsData.risk_level_breakdown.High + analyticsData.risk_level_breakdown.Critical : 380}
        />

        <main className="flex-1 p-6 overflow-y-auto max-w-7xl mx-auto w-full">
          {activeTab === 'overview' && analyticsData && (
            <ExecutiveOverview
              data={analyticsData}
              onSelectCustomerRisk={() => setActiveTab('customer360')}
            />
          )}

          {activeTab === 'predictor' && <ChurnPredictorView />}

          {activeTab === 'customer360' && <Customer360View />}

          {activeTab === 'retention' && <RetentionHubView />}

          {activeTab === 'segmentation' && <SegmentationView />}

          {activeTab === 'metrics' && <ModelMetricsView />}

          {activeTab === 'admin' && <AdminView />}
        </main>
      </div>

      {/* ChurnBot AI Assistant Modal */}
      <ChurnBotModal
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
      />
    </div>
  );
};

export default App;
