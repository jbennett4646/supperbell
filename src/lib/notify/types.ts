// Everything a notifier might need to tell a guest their food is ready.
export type ReadyOrder = {
  id: string;
  orderNumber: number;
  vendorName: string;
  guestName: string;
  phone: string; // E.164, for an SMS notifier later
  statusUrl: string; // Absolute link to the guest's status page
};

// One way of reaching a guest: Web Push today, SMS (e.g. Twilio) later.
// A notifier should never throw; it logs its own failures, because one
// channel failing mustn't stop the others.
export interface Notifier {
  name: string;
  orderReady(order: ReadyOrder): Promise<void>;
}
