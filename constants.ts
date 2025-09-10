
import { UserRole, LeaveType, LeaveStatus } from './types';
import type { User, LeaveRequest } from './types';

export const USERS: User[] = [
  { id: 1, name: 'Adam Admin', role: UserRole.Admin, email: 'adam.admin@example.com', leaveBalances: { normal: 0, sick: 0, emergency: 0 } },
  { id: 2, name: 'Hannah HR', role: UserRole.HR, email: 'hannah.hr@example.com', managerId: 1, leaveBalances: { normal: 18, sick: 8, emergency: 4 } },
  { id: 3, name: 'Mike Manager', role: UserRole.Manager, email: 'mike.manager@example.com', managerId: 2, leaveBalances: { normal: 15, sick: 10, emergency: 5 } },
  { id: 4, name: 'Emi Lee', role: UserRole.Employee, email: 'emi.lee@example.com', managerId: 3, leaveBalances: { normal: 12, sick: 7, emergency: 3 } },
  { id: 5, name: 'Sam Jones', role: UserRole.Employee, email: 'sam.jones@example.com', managerId: 3, leaveBalances: { normal: 20, sick: 5, emergency: 5 } },
  { id: 6, name: 'Ivy Intern', role: UserRole.Employee, email: 'ivy.intern@example.com', managerId: 3, leaveBalances: { normal: 5, sick: 3, emergency: 1 } },
];

export const LEAVE_REQUESTS: LeaveRequest[] = [
  { id: 1, userId: 4, leaveType: LeaveType.Normal, startDate: '2024-08-15', endDate: '2024-08-16', reason: 'Family vacation', status: LeaveStatus.PendingManager, submittedAt: '2024-07-20' },
  { id: 2, userId: 5, leaveType: LeaveType.Sick, startDate: '2024-07-28', endDate: '2024-07-28', reason: 'Flu', status: LeaveStatus.PendingHR, submittedAt: '2024-07-28' },
  { id: 3, userId: 3, leaveType: LeaveType.Normal, startDate: '2024-09-01', endDate: '2024-09-05', reason: 'Conference', status: LeaveStatus.PendingHR, submittedAt: '2024-07-15' },
  { id: 4, userId: 6, leaveType: LeaveType.Emergency, startDate: '2024-07-29', endDate: '2024-07-30', reason: 'Family emergency', status: LeaveStatus.PendingHR, submittedAt: '2024-07-29' },
  { id: 5, userId: 2, leaveType: LeaveType.Normal, startDate: '2024-08-20', endDate: '2024-08-22', reason: 'Personal time', status: LeaveStatus.PendingAdmin, submittedAt: '2024-07-18' },
  { id: 6, userId: 4, leaveType: LeaveType.Normal, startDate: '2024-06-10', endDate: '2024-06-12', reason: 'Previous vacation', status: LeaveStatus.Approved, submittedAt: '2024-05-10' },
  { id: 7, userId: 5, leaveType: LeaveType.Normal, startDate: '2024-05-01', endDate: '2024-05-02', reason: 'Was sick', status: LeaveStatus.Rejected, submittedAt: '2024-04-20' },
  { id: 8, userId: 4, leaveType: LeaveType.Sick, startDate: '2024-07-01', endDate: '2024-07-01', reason: 'Doctor appointment', status: LeaveStatus.Approved, submittedAt: '2024-07-01' },
];
