import { ArrowLeft, Bot, Table2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import './MenuTable.css';

const TABLE_CONFIG = {
  support: {
    title: 'Support Desk Table',
    subtitle: 'Core support channels and escalation contacts.',
    columns: ['Channel', 'Availability', 'Use Case', 'SLA'],
    rows: [
      ['HydroAlert Hotline', '24/7', 'Emergency no-water outages', '10 minutes'],
      ['Municipal Desk', '06:00 - 22:00', 'Billing and valve checks', '1 hour'],
      ['Provincial Escalation', 'Always On', 'Escalated outages (2+ days)', '4 hours'],
      ['Platform Help', '08:00 - 20:00', 'Account and dashboard help', '30 minutes'],
    ],
  },
  contact: {
    title: 'Contact Directory Table',
    subtitle: 'Official contact points by service team.',
    columns: ['Team', 'Phone', 'Email', 'Notes'],
    rows: [
      ['Support', '0800 123 456', 'support@hydroalert.co.za', 'Primary customer support'],
      ['Escalations', '0800 555 201', 'escalations@hydroalert.co.za', 'Use for 2+ day outages'],
      ['Community Ops', '0800 456 332', 'community@hydroalert.co.za', 'Community submissions'],
      ['Technical', '0800 663 117', 'tech@hydroalert.co.za', 'Platform access and bugs'],
    ],
  },
  community: {
    title: 'Community Reports Table',
    subtitle: 'Latest community submissions and follow-up state.',
    columns: ['Report ID', 'Area', 'Issue Type', 'Status'],
    rows: [
      ['CR-811', 'Soweto East', 'No Supply', 'Escalated'],
      ['CR-809', 'Durban North', 'Low Pressure', 'Municipality Assigned'],
      ['CR-807', 'Mthatha Central', 'Leak', 'In Review'],
      ['CR-804', 'Cape Town Metro', 'No Supply', 'Resolved'],
    ],
  },
  outages: {
    title: 'Water Outage Reports Table',
    subtitle: 'Planned and active outage windows.',
    columns: ['Area', 'Province', 'Outage Window', 'Current Status'],
    rows: [
      ['Pretoria Central', 'Gauteng', '14 Apr 2026, 08:00 - 18:30', 'Scheduled'],
      ['Soweto East', 'Gauteng', '13 Apr 2026, 16:40 - 16 Apr 2026, 11:00', 'In Progress'],
      ['Durban North', 'KwaZulu-Natal', '15 Apr 2026, 09:00 - 17:00', 'Planned Maintenance'],
      ['Polokwane CBD', 'Limpopo', '14 Apr 2026, 06:10 - 14:30', 'Repair Underway'],
    ],
  },
  faq: {
    title: 'FAQ Table',
    subtitle: 'Frequent questions and quick answers.',
    columns: ['Question', 'Answer', 'Section', 'Updated'],
    rows: [
      ['How do I report an outage?', 'Use Community Reports and submit issue details.', 'Reporting', '15 Apr 2026'],
      ['Do you cover all provinces?', 'Yes. HydroAlert supports all 9 provinces.', 'Coverage', '15 Apr 2026'],
      ['How do I contact support?', 'Use hotline 0800 123 456 or Contact Directory.', 'Support', '15 Apr 2026'],
      ['Where is the mobile app?', 'App links are disabled while app build is in progress.', 'Downloads', '15 Apr 2026'],
    ],
  },
};

export default function MenuTable() {
  const navigate = useNavigate();
  const { topic } = useParams();
  const table = TABLE_CONFIG[topic] ?? TABLE_CONFIG.support;

  return (
    <div className="menu-table-page">
      <button type="button" className="page-back-btn" onClick={() => navigate(-1)}>
        <ArrowLeft size={16} />
        Back
      </button>

      <main className="menu-table-shell">
        <section className="menu-table-head">
          <p className="menu-table-kicker">Home Menu Table View</p>
          <h1>{table.title}</h1>
          <p>{table.subtitle}</p>
        </section>

        <section className="menu-table-card" aria-label={table.title}>
          <div className="menu-table-card-title">
            <Table2 size={18} />
            <span>Structured Data</span>
          </div>
          <div className="menu-table-wrap">
            <table>
              <thead>
                <tr>
                  {table.columns.map((column) => (
                    <th key={column} scope="col">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row, rowIndex) => (
                  <tr key={`${row[0]}-${rowIndex}`}>
                    {row.map((cell, cellIndex) => (
                      <td key={`${rowIndex}-${cellIndex}`}>{cell}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <button type="button" className="menu-table-ai-btn" onClick={() => navigate('/support#ai-agent')}>
          <Bot size={18} />
          Ask AI Agent
        </button>
      </main>
    </div>
  );
}
