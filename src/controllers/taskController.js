// Implements FR-06 (Care Tasks Assignment & Tracking Controller)
/**
 * TASK CONTROLLER
 * Coordinates family care tasks, delegation, and completion workflows.
 */

import { storageService } from '../services/storageService.js';
import { CareTask } from '../models/CareTask.js';
import { canPerform, PERMISSIONS } from './authController.js';

export const taskController = {
  /**
   * Retrieves all care tasks enriched with assignee details
   */
  getTasks: (filter = {}) => {
    const tasks = storageService.getCareTasks();
    const users = storageService.getUsers();

    let enriched = tasks.map((task) => {
      const assignee = users.find((u) => u.id === task.assignee_id) || {};
      const creator = users.find((u) => u.id === task.created_by) || {};
      return {
        ...task,
        // Normalize older/partially persisted records so views never receive
        // an undefined status. This is especially important because status
        // is used by multiple views for filtering and display.
        status: task.status || 'pending',
        priority: task.priority || 'medium',
        title: task.title || 'Untitled task',
        due_date: task.due_date || '',
        assignee_name: assignee.name || 'Unassigned',
        assignee_role: assignee.role || '',
        assignee_avatar: assignee.avatar || '',
        creator_name: creator.name || 'Family Member'
      };
    });

    if (filter.status && filter.status !== 'all') {
      enriched = enriched.filter((t) => t.status === filter.status);
    }
    if (filter.assignee_id) {
      enriched = enriched.filter((t) => t.assignee_id === filter.assignee_id);
    }
    if (filter.priority && filter.priority !== 'all') {
      enriched = enriched.filter((t) => t.priority === filter.priority);
    }

    return enriched;
  },

  /**
   * Creates a new care task
   */
  createTask: (actorUser, taskData) => {
    if (!canPerform(actorUser, PERMISSIONS.CREATE_TASK)) {
      throw new Error('Unauthorized: Only admins and caregivers can assign care tasks.');
    }

    const newTask = new CareTask({
      ...taskData,
      created_by: actorUser.id
    });

    return storageService.saveCareTask(newTask.toJSON());
  },

  /**
   * Updates an existing care task
   */
  updateTask: (actorUser, taskId, updates) => {
    if (!canPerform(actorUser, PERMISSIONS.EDIT_TASK)) {
      throw new Error('Unauthorized: You do not have permission to update tasks.');
    }

    // If changing to completed, auto-stamp completed_at
    if (updates.status === 'completed' && !updates.completed_at) {
      updates.completed_at = new Date().toISOString();
    }

    return storageService.updateCareTask(taskId, updates);
  },

  /**
   * Cycles task through status states: pending -> in_progress -> completed -> pending
   */
  cycleTaskStatus: (actorUser, taskId) => {
    if (!canPerform(actorUser, PERMISSIONS.EDIT_TASK)) {
      throw new Error('Unauthorized: You do not have permission to update tasks.');
    }

    const task = storageService.getById('ps_care_tasks', taskId);
    if (!task) return null;

    let nextStatus = 'in_progress';
    let completedAt = null;

    if (task.status === 'pending') {
      nextStatus = 'in_progress';
    } else if (task.status === 'in_progress') {
      nextStatus = 'completed';
      completedAt = new Date().toISOString();
    } else {
      nextStatus = 'pending';
    }

    return storageService.updateCareTask(taskId, {
      status: nextStatus,
      completed_at: completedAt
    });
  },

  /**
   * Deletes a care task
   */
  deleteTask: (actorUser, taskId) => {
    if (!canPerform(actorUser, PERMISSIONS.DELETE_TASK)) {
      throw new Error('Unauthorized: Only admins and caregivers can delete tasks.');
    }

    return storageService.deleteCareTask(taskId);
  }
};

export default taskController;
