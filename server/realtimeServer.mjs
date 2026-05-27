import { WebSocketServer } from 'ws';

const port = Number(process.env.PORT || 8787);
const wss = new WebSocketServer({ port });
const clients = new Set();

function broadcast(message, sender = null) {
  const payload = JSON.stringify(message);

  for (const client of clients) {
    if (client.readyState !== 1 || client === sender) {
      continue;
    }

    client.send(payload);
  }
}

function scheduleTrackerUpdates(trackerReport) {
  if (!trackerReport?.id) {
    return;
  }

  const timeline = [
    {
      delayMs: 4000,
      updates: {
        status: 'Dispatching',
        communityTag: 'CONTROL ROOM REVIEW',
        timeInfo: 'Crew routing in progress',
      },
    },
    {
      delayMs: 9000,
      updates: {
        status: 'Awaiting Crew',
        communityTag: 'FIELD CREW ASSIGNED',
        timeInfo: 'Crew ETA: 35 minutes',
      },
    },
    {
      delayMs: 14000,
      updates: {
        status: 'Escalated',
        communityTag: 'MUNICIPAL PRIORITY',
        timeInfo: 'Municipal team notified',
      },
    },
  ];

  timeline.forEach(({ delayMs, updates }) => {
    setTimeout(() => {
      broadcast({
        type: 'outage-report.status',
        payload: {
          reportId: trackerReport.id,
          updates: {
            ...updates,
            lastUpdatedIso: new Date().toISOString(),
          },
        },
      });
    }, delayMs);
  });
}

wss.on('connection', (socket) => {
  clients.add(socket);

  socket.send(
    JSON.stringify({
      type: 'server.hello',
      payload: {
        connectedAt: new Date().toISOString(),
        clientCount: clients.size,
      },
    }),
  );

  socket.on('message', (raw) => {
    try {
      const message = JSON.parse(raw.toString());

      if (message.type === 'client.hello') {
        return;
      }

      if (message.type === 'community-report.created') {
        broadcast(
          {
            type: 'community-report.created',
            payload: {
              report: message.payload?.report,
            },
          },
          socket,
        );
      }

      if (message.type === 'outage-report.created') {
        const trackerReport = message.payload?.trackerReport;
        broadcast(
          {
            type: 'outage-report.created',
            payload: message.payload,
          },
          socket,
        );
        scheduleTrackerUpdates(trackerReport);
      }
    } catch {
      // Ignore malformed payloads from clients.
    }
  });

  socket.on('close', () => {
    clients.delete(socket);
  });

  socket.on('error', () => {
    clients.delete(socket);
  });
});

console.log(`HydroAlert WebSocket server listening on ws://localhost:${port}`);
