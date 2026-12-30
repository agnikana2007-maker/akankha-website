export class ApprovalRequiredError extends Error {
  constructor(action: string) {
    super(`Explicit customer approval is required before: ${action}`);
  }
}

// Call before any paid reservation, charge, non-refundable purchase, vendor data sharing or change to a confirmed booking.
export function assertApproved(booking: { userApprovedAt: Date | null }, action: string): void {
  if (!booking.userApprovedAt) throw new ApprovalRequiredError(action);
}
