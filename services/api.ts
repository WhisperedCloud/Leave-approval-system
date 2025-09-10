import { LEAVE_REQUESTS, USERS } from '../constants';
import type { LeaveRequest, User } from '../types';
import { LeaveStatus, UserRole, LeaveType } from '../types';

// Simulate a mutable database by creating copies of the constant data.
let mockLeaveRequests: LeaveRequest[] = JSON.parse(JSON.stringify(LEAVE_REQUESTS));
let mockUsers: User[] = JSON.parse(JSON.stringify(USERS));

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

/**
 * Fetches a single user by their ID from the mutable data store.
 * @param userId - The ID of the user to fetch.
 * @returns A promise that resolves to the user object or undefined if not found.
 */
export const getUser = async (userId: number): Promise<User | undefined> => {
  await delay(100); // Simulate network delay
  const user = mockUsers.find(u => u.id === userId);
  return user ? JSON.parse(JSON.stringify(user)) : undefined;
}

/**
 * Fetches all leave requests.
 * @returns A promise that resolves to an array of all leave requests.
 */
export const getAllLeaveRequests = async (): Promise<LeaveRequest[]> => {
  await delay(500); // Simulate network delay
  // Return a deep copy to prevent direct mutation of the mock database
  return JSON.parse(JSON.stringify(mockLeaveRequests));
};

/**
 * Payload for creating a new leave request.
 */
type ApplyLeavePayload = Omit<LeaveRequest, 'id' | 'status' | 'submittedAt' | 'documentUrl'>;

/**
 * Submits a new leave request.
 * @param payload - The leave request data.
 * @returns A promise that resolves to the newly created leave request.
 */
export const applyForLeave = async (payload: ApplyLeavePayload): Promise<LeaveRequest> => {
  await delay(1000); // Simulate network delay

  const applicant = mockUsers.find(u => u.id === payload.userId);
  if (!applicant) {
    throw new Error("User not found.");
  }

  // Validate leave balance before creating the request
  const startDate = new Date(`${payload.startDate}T00:00:00Z`);
  const endDate = new Date(`${payload.endDate}T00:00:00Z`);
  const requestedDays = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24) + 1;
  
  const balanceKey = payload.leaveType.toLowerCase() as keyof typeof applicant.leaveBalances;
  const availableBalance = applicant.leaveBalances[balanceKey];

  if (requestedDays > availableBalance) {
    throw new Error(`Insufficient leave balance for ${payload.leaveType}. Available: ${availableBalance} days.`);
  }
  
  const manager = mockUsers.find(u => u.id === applicant.managerId);

  let initialStatus: LeaveStatus;
  
  // Determine initial status based on workflow rules
  if (applicant.role === UserRole.Manager) {
      initialStatus = LeaveStatus.PendingHR;
  } else if (applicant.role === UserRole.HR) {
      initialStatus = LeaveStatus.PendingAdmin;
  } else { // Employee or Intern
      if (payload.leaveType === LeaveType.Normal) {
        initialStatus = manager ? LeaveStatus.PendingManager : LeaveStatus.PendingHR;
      } else { // Sick or Emergency leave for Employee goes to HR
        initialStatus = LeaveStatus.PendingHR;
      }
  }

  const newRequest: LeaveRequest = {
    ...payload,
    id: Math.max(0, ...mockLeaveRequests.map(r => r.id)) + 1,
    status: initialStatus,
    submittedAt: new Date().toISOString().split('T')[0],
  };

  mockLeaveRequests.push(newRequest);
  return JSON.parse(JSON.stringify(newRequest));
};

/**
 * Payload for updating the status of a leave request.
 */
interface UpdateStatusPayload {
  requestId: number;
  newStatus: LeaveStatus;
  actor: User;
}

/**
 * Updates the status of an existing leave request.
 * @param payload - The data for the status update.
 * @returns A promise that resolves to the updated leave request.
 */
export const updateLeaveStatus = async ({ requestId, newStatus, actor }: UpdateStatusPayload): Promise<LeaveRequest> => {
    await delay(700);
    
    const requestIndex = mockLeaveRequests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) {
        throw new Error("Leave request not found.");
    }

    const request = mockLeaveRequests[requestIndex];
    let finalStatus = newStatus;
    
    // --- WORKFLOW LOGIC ---
    // Note: This simplified logic advances status. A real app would have more complex state transitions.
    if (newStatus === LeaveStatus.Approved) {
        let isFinalApproval = false;
        
        // Employee/Manager Normal Leave Flow (Manager approves, moves to HR)
        if (request.status === LeaveStatus.PendingManager && actor.role === UserRole.Manager) {
            finalStatus = LeaveStatus.PendingHR;
        } 
        // HR approval step
        else if (request.status === LeaveStatus.PendingHR && actor.role === UserRole.HR) {
            const applicant = mockUsers.find(u => u.id === request.userId);
             // If HR applies for themselves, it must go to Admin
            if(applicant?.role === UserRole.HR){
                 finalStatus = LeaveStatus.PendingAdmin;
            } else {
                 // HR gives final approval for Employees, Managers, etc.
                 finalStatus = LeaveStatus.Approved;
                 isFinalApproval = true;
            }
        } 
        // Admin final approval step
        else if (request.status === LeaveStatus.PendingAdmin && actor.role === UserRole.Admin) {
            finalStatus = LeaveStatus.Approved;
            isFinalApproval = true;
        } 
        // Allow Admin to override and approve anything
        else if (actor.role === UserRole.Admin) {
             finalStatus = LeaveStatus.Approved;
             isFinalApproval = true;
        }
        
        // --- BALANCE DEDUCTION LOGIC ---
        // Deduct from balance ONLY on the final 'Approved' status.
        if (isFinalApproval) {
            const userIndex = mockUsers.findIndex(u => u.id === request.userId);
            if (userIndex === -1) {
                console.error("User not found for balance update!");
            } else {
                const user = mockUsers[userIndex];
                const startDate = new Date(`${request.startDate}T00:00:00Z`);
                const endDate = new Date(`${request.endDate}T00:00:00Z`);
                const leaveDays = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24) + 1;
                
                const balanceKey = request.leaveType.toLowerCase() as keyof typeof user.leaveBalances;
                
                // Ensure balance doesn't go negative
                if (user.leaveBalances[balanceKey] >= leaveDays) {
                    user.leaveBalances[balanceKey] -= leaveDays;
                } else {
                    console.warn(`User ${user.name} has insufficient balance for ${request.leaveType}, but request was approved. Setting balance to 0.`);
                    user.leaveBalances[balanceKey] = 0;
                }
                console.log(`Updated ${user.name}'s ${balanceKey} balance. New balance: ${user.leaveBalances[balanceKey]}`);
            }
        }

    } else if (newStatus === LeaveStatus.Rejected) {
        // Rejection at any stage is final and does not affect balance.
        finalStatus = LeaveStatus.Rejected;
    }
    
    mockLeaveRequests[requestIndex] = { ...request, status: finalStatus };
    return JSON.parse(JSON.stringify(mockLeaveRequests[requestIndex]));
};