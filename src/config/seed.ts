import type { Snippet } from '../types/zap';

export const DEFAULT_FOLDERS = ['Client Ops', 'Scheduling', 'Support'];

export function createInitialSnippets(): Snippet[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'sn-a1',
      trigger: 'a1',
      title: 'Professional Email Introduction',
      folder: 'Client Ops',
      body: 'Hi there,\n\nThank you for reaching out on {date}. My name is Alex, and I will be supporting your team with day-to-day coordination and project follow-ups. Please let me know the best way to share updates.\n\nBest regards,\nAlex',
      usageCount: 14,
      updatedAt: now,
    },
    {
      id: 'sn-a2',
      trigger: 'a2',
      title: 'Meeting Booking Link Reply',
      folder: 'Scheduling',
      body: 'Happy to schedule a quick call. You can pick any open slot that works for you here: https://cal.com/alex-ops/30min\n\nOnce booked, a calendar invite will be sent automatically.',
      usageCount: 22,
      updatedAt: now,
    },
    {
      id: 'sn-a3',
      trigger: 'a3',
      title: 'Polite Invoice or Task Follow-Up',
      folder: 'Client Ops',
      body: 'Hi team,\n\nChecking in gently on the pending item from our last thread as of {date}. Please let me know if you need any additional details or would like to adjust the timeline.',
      usageCount: 18,
      updatedAt: now,
    },
    {
      id: 'sn-a4',
      trigger: 'a4',
      title: 'Out-of-Office Auto-Reply',
      folder: 'Support',
      body: 'Thank you for your message. I am currently away from the desk and will return on the next business day. For urgent requests, please mark the subject line with URGENT and our support desk will follow up.',
      usageCount: 6,
      updatedAt: now,
    },
    {
      id: 'sn-a5',
      trigger: 'a5',
      title: 'Call Link and Agenda Reminder',
      folder: 'Scheduling',
      body: 'Reminder for our call scheduled today ({date}) at {time}:\n\nJoin link: https://zoom.us/j/1234567890\nAgenda:\n1. Status updates\n2. Open blockers\n3. Next week priorities',
      usageCount: 11,
      updatedAt: now,
    },
    {
      id: 'sn-a6',
      trigger: 'a6',
      title: 'Client Thank-You Note',
      folder: 'Support',
      body: 'Thank you for the prompt update and confirmation. We appreciate your partnership and will keep everything moving smoothly on our end.',
      usageCount: 27,
      updatedAt: now,
    },
    {
      id: 'sn-a7',
      trigger: 'a7',
      title: 'Formatted Business Address',
      folder: 'Client Ops',
      body: 'Northbridge Business Services\nUnit 402, Corrales Avenue\nCagayan de Oro City, 9000\nPhilippines',
      usageCount: 9,
      updatedAt: now,
    },
    {
      id: 'sn-a8',
      trigger: 'a8',
      title: 'Clean Email Signature',
      folder: 'Support',
      body: 'Best regards,\nAlex Rivera\nOperations & Client Support\nalex@northbridgeops.com | +63 917 000 0148',
      usageCount: 31,
      updatedAt: now,
    },
  ];
}
