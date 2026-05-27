import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { hydroRealtimeClient } from '../realtime/socketClient';
import {
  addOutageTrackerReport,
  addStructuredReport,
  hasStructuredReport,
  updateOutageTrackerReport,
} from '../utils/featureStore';

const RealtimeContext = createContext({
  connectionStatus: 'idle',
  clientId: '',
  publishCommunityReport: () => false,
  publishOutageReport: () => false,
});

export function RealtimeProvider({ children }) {
  const [connectionStatus, setConnectionStatus] = useState(hydroRealtimeClient.getStatus());

  useEffect(() => {
    hydroRealtimeClient.connect();

    const unsubscribeStatus = hydroRealtimeClient.subscribeToStatus(setConnectionStatus);
    const unsubscribeMessages = hydroRealtimeClient.subscribe((message) => {
      if (!message?.type) {
        return;
      }

      if (message.type === 'community-report.created') {
        const report = message.payload?.report;
        if (report && !hasStructuredReport(report.id)) {
          addStructuredReport(report);
        }
      }

      if (message.type === 'outage-report.created') {
        const trackerReport = message.payload?.trackerReport;
        const communityReport = message.payload?.communityReport;

        if (communityReport && !hasStructuredReport(communityReport.id)) {
          addStructuredReport(communityReport);
        }

        if (trackerReport) {
          addOutageTrackerReport(trackerReport);
        }
      }

      if (message.type === 'outage-report.status') {
        const reportId = message.payload?.reportId;
        const updates = message.payload?.updates;
        if (reportId && updates) {
          updateOutageTrackerReport(reportId, updates);
        }
      }
    });

    return () => {
      unsubscribeStatus();
      unsubscribeMessages();
    };
  }, []);

  const value = useMemo(
    () => ({
      connectionStatus,
      clientId: hydroRealtimeClient.getClientId(),
      publishCommunityReport: (report) =>
        hydroRealtimeClient.send('community-report.created', {
          report,
        }),
      publishOutageReport: (payload) =>
        hydroRealtimeClient.send('outage-report.created', payload),
    }),
    [connectionStatus],
  );

  return <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>;
}

export function useRealtime() {
  return useContext(RealtimeContext);
}
