import { api } from './api';
import { WorkOrder, SlaStatus, SystemNotification } from '../types';

const NOTIFIED_SLA_KEY_PREFIX = 'iasset_kno_sla_notified_';

/**
 * Service to evaluate Work Order SLAs in the background and dispatch alerts to Supervisors.
 */
export class SlaMonitorService {
  /**
   * Helper to parse string date representations used in Work Orders.
   */
  private static parseTargetDate(dateStr: string): Date | null {
    if (!dateStr) return null;
    try {
      let formatted = dateStr.trim();
      if (formatted.length === 16 && formatted.includes(' ') && !formatted.includes('T')) {
        formatted = formatted.replace(' ', 'T') + ':00';
      } else if (formatted.length === 10) {
        formatted += 'T23:59:59';
      }
      const d = new Date(formatted);
      return isNaN(d.getTime()) ? null : d;
    } catch {
      return null;
    }
  }

  /**
   * Evaluates all open Work Orders against their target completion time and SLA warning thresholds.
   * Updates SLA statuses and dispatches background notifications to Supervisors.
   */
  public static evaluateAllWorkOrders(warningThresholdHours: number = 2): {
    updatedCount: number;
    newAlerts: { wo: WorkOrder; newSlaStatus: SlaStatus }[];
  } {
    const workOrders = api.getWorkOrders();
    const now = new Date();
    const nowMs = now.getTime();
    const warningThresholdMs = warningThresholdHours * 3600 * 1000;

    let updatedCount = 0;
    const newAlerts: { wo: WorkOrder; newSlaStatus: SlaStatus }[] = [];

    const updatedWorkOrders = workOrders.map(wo => {
      // Completed / Verified / Closed Work Orders stay as evaluated
      const isClosedOrDone = wo.status === 'COMPLETED' || wo.status === 'VERIFIED' || wo.status === 'CLOSED';
      if (isClosedOrDone) {
        return wo;
      }

      const targetDate = this.parseTargetDate(wo.targetCompletion);
      if (!targetDate) return wo;

      const targetMs = targetDate.getTime();
      const diffMs = targetMs - nowMs;

      let newSlaStatus: SlaStatus = 'ON TIME';
      if (diffMs <= 0) {
        newSlaStatus = 'OVERDUE';
      } else if (diffMs <= warningThresholdMs) {
        newSlaStatus = 'WARNING';
      } else {
        newSlaStatus = 'ON TIME';
      }

      let isChanged = wo.slaStatus !== newSlaStatus;
      const updatedWo = isChanged ? { ...wo, slaStatus: newSlaStatus } : wo;

      if (isChanged) {
        updatedCount++;
      }

      // Check if alert needs to be dispatched to supervisors for WARNING or OVERDUE
      if (newSlaStatus === 'WARNING' || newSlaStatus === 'OVERDUE') {
        const notificationKey = `${NOTIFIED_SLA_KEY_PREFIX}${wo.id}_${newSlaStatus}`;
        const alreadyNotified = localStorage.getItem(notificationKey);

        if (!alreadyNotified) {
          localStorage.setItem(notificationKey, new Date().toISOString());

          const isOverdue = newSlaStatus === 'OVERDUE';
          const title = isOverdue
            ? `🚨 WORK ORDER OVERDUE: ${wo.workOrderNumber}`
            : `⚠️ PERINGATAN SLA TARGET: ${wo.workOrderNumber}`;

          const message = isOverdue
            ? `PERHATIAN SUPERVISOR: Work Order #${wo.workOrderNumber} (${wo.assetName}) di ${wo.location} telah MELEWATI target SLA (${wo.targetCompletion})! Prioritas: ${wo.priority}. Teknisi: ${wo.technicianName || 'Belum ditugaskan'}.`
            : `PERINGATAN SLA: Work Order #${wo.workOrderNumber} (${wo.assetName}) mendekati batas SLA target (${wo.targetCompletion}). Supervisor: ${wo.supervisorName || 'Supervisi Maintenance'}.`;

          // Add to system notifications for supervisors
          api.addNotification({
            title,
            message,
            type: 'MAINTENANCE_DUE',
            severity: isOverdue ? 'CRITICAL' : 'WARNING',
            link: '/work-orders'
          });

          // Log in audit trail
          api.addAuditLog(
            'SUPERVISOR',
            'UPDATE',
            'SLA Monitoring Engine',
            wo.id,
            wo.workOrderNumber,
            wo.slaStatus,
            newSlaStatus
          );

          newAlerts.push({ wo: updatedWo, newSlaStatus });
        }
      }

      return updatedWo;
    });

    if (updatedCount > 0) {
      // Save updated work orders back to localStorage
      localStorage.setItem('iasset_kno_work_orders_v1', JSON.stringify(updatedWorkOrders));
    }

    return { updatedCount, newAlerts };
  }
}
