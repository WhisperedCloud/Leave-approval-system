import React, { useState, useEffect, useMemo, useCallback } from 'react';
import type { User, LeaveRequest } from '../types';
import { UserRole, LeaveStatus } from '../types';
import { USERS } from '../constants';
import { getAllLeaveRequests } from '../services/api';
import StatCard from './dashboard/StatCard';
import LeaveRequestsTable from './dashboard/LeaveRequestsTable';
import ApplyLeaveModal from './dashboard/ApplyLeaveModal';

interface DashboardProps {
  currentUser: User;
  onDataChange: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ currentUser, onDataChange }) => {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const requests = await getAllLeaveRequests();
      setLeaveRequests(requests);
    } catch (error) {
      console.error("Failed to fetch leave requests:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);
  
  const handleSuccess = () => {
      setIsModalOpen(false);
      // Refresh both requests and user data (for balances)
      fetchRequests();
      onDataChange();
  }

  const { 
    myRequests, 
    actionableRequests, 
    allTeamRequests 
  } = useMemo(() => {
    const myRequests = leaveRequests.filter(r => r.userId === currentUser.id);
    
    let actionableRequests: LeaveRequest[] = [];
    if (currentUser.role === UserRole.Manager) {
        const teamMemberIds = USERS.filter(u => u.managerId === currentUser.id).map(u => u.id);
        actionableRequests = leaveRequests.filter(r => teamMemberIds.includes(r.userId) && r.status === LeaveStatus.PendingManager);
    } else if (currentUser.role === UserRole.HR) {
        actionableRequests = leaveRequests.filter(r => r.status === LeaveStatus.PendingHR || r.status === LeaveStatus.PendingManager);
    } else if (currentUser.role === UserRole.Admin) {
        actionableRequests = leaveRequests.filter(r => r.status === LeaveStatus.PendingAdmin || r.status === LeaveStatus.PendingHR);
    }

    const allTeamRequests = (currentUser.role === UserRole.Manager)
        ? leaveRequests.filter(r => USERS.find(u => u.id === r.userId)?.managerId === currentUser.id)
        : [];

    return { myRequests, actionableRequests, allTeamRequests };
  }, [leaveRequests, currentUser]);

  const leaveBalances = currentUser.leaveBalances;
  
  if (isLoading) {
    return (
        <div className="flex justify-center items-center h-full">
            <p className="text-slate-500 animate-pulse">Loading dashboard data...</p>
        </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <StatCard title="Normal Leave Available" value={`${leaveBalances.normal} days`} />
        <StatCard title="Sick Leave Available" value={`${leaveBalances.sick} days`} />
        <StatCard title="Emergency Leave Available" value={`${leaveBalances.emergency} days`} />
      </div>

      {/* Actionable Requests for Managers/HR/Admins */}
      {currentUser.role !== UserRole.Employee && actionableRequests.length > 0 && (
        <LeaveRequestsTable
          title="Action Required"
          requests={actionableRequests}
          users={USERS}
          currentUser={currentUser}
          onRefreshData={handleSuccess}
          isActionableView={true}
        />
      )}

      {/* My Leave Requests for all users */}
      <LeaveRequestsTable
        title="My Leave History"
        requests={myRequests}
        users={USERS}
        currentUser={currentUser}
        onRefreshData={handleSuccess}
        onApplyLeaveClick={() => setIsModalOpen(true)}
        groupByMonth={true}
      />
      
      {/* Team Requests for Managers */}
      {currentUser.role === UserRole.Manager && (
        <LeaveRequestsTable
          title="My Team's Leave History"
          requests={allTeamRequests}
          users={USERS}
          currentUser={currentUser}
          onRefreshData={handleSuccess}
        />
      )}

      {isModalOpen && (
        <ApplyLeaveModal 
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            onSuccess={handleSuccess}
            currentUser={currentUser}
        />
      )}
    </div>
  );
};

export default Dashboard;
