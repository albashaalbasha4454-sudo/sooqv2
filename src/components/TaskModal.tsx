/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Calendar, Clock, Tag, CheckSquare } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Task, Priority, Subtask } from '../types';
import { getTodayString } from '../utils/dateUtils';

export const TaskModal: React.FC = () => {
  const {
    state,
    t,
    editingTask,
    setEditingTask,
    isQuickTaskModalOpen,
    setIsQuickTaskModalOpen,
    addTask,
    updateTask,
  } = useApp();

  const isEditing = Boolean(editingTask);
  const isOpen = isQuickTaskModalOpen || isEditing;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [categoryId, setCategoryId] = useState('work');
  const [dueDate, setDueDate] = useState(getTodayString());
  const [dueTime, setDueTime] = useState('');
  const [estimatedMinutes, setEstimatedMinutes] = useState<number | ''>('');
  const [tagsStr, setTagsStr] = useState('');
  const [recurring, setRecurring] = useState<'none' | 'daily' | 'weekly' | 'monthly'>('none');
  const [subtasks, setSubtasks] = useState<Subtask[]>([]);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setPriority(editingTask.priority);
      setCategoryId(editingTask.categoryId);
      setDueDate(editingTask.dueDate);
      setDueTime(editingTask.dueTime || '');
      setEstimatedMinutes(editingTask.estimatedMinutes || '');
      setTagsStr(editingTask.tags.join(', '));
      setRecurring(editingTask.recurring || 'none');
      setSubtasks(editingTask.subtasks || []);
    } else {
      setTitle('');
      setDescription('');
      setPriority('medium');
      setCategoryId('work');
      setDueDate(getTodayString());
      setDueTime('');
      setEstimatedMinutes('');
      setTagsStr('');
      setRecurring('none');
      setSubtasks([]);
    }
  }, [editingTask, isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    setEditingTask(null);
    setIsQuickTaskModalOpen(false);
  };

  const handleAddSubtask = () => {
    if (!newSubtaskTitle.trim()) return;
    setSubtasks([
      ...subtasks,
      {
        id: 'sub_' + Date.now() + '_' + Math.random().toString(36).substring(2, 5),
        title: newSubtaskTitle.trim(),
        completed: false,
      },
    ]);
    setNewSubtaskTitle('');
  };

  const handleRemoveSubtask = (subId: string) => {
    setSubtasks(subtasks.filter((s) => s.id !== subId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tags = tagsStr
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const taskPayload = {
      title: title.trim(),
      description: description.trim() || undefined,
      completed: editingTask ? editingTask.completed : false,
      priority,
      categoryId,
      dueDate,
      dueTime: dueTime || undefined,
      estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : undefined,
      tags,
      recurring,
      subtasks,
    };

    if (editingTask) {
      updateTask({
        ...editingTask,
        ...taskPayload,
      });
    } else {
      addTask(taskPayload);
    }

    handleClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-[var(--paper-card)] border border-[var(--paper-border)] w-full max-w-xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden text-[var(--ink)]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[var(--paper-border)] bg-[var(--paper-2)] flex items-center justify-between">
          <h2 className="text-base font-bold text-[var(--ink)]">
            {isEditing ? t.tasks.editTask : t.tasks.addTask}
          </h2>
          <button
            onClick={handleClose}
            className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--ink)] rounded-lg hover:bg-[var(--paper-border)] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              {t.tasks.taskTitle} *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثال: إنهاء مراجعة الشيفرة البرمجية واختبار النظام"
              className="w-full px-3.5 py-2.5 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--olive)]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              {t.tasks.description}
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="أضف تفاصيل أو روابط أو ملاحظات إضافية..."
              className="w-full p-3 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--olive)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                {t.tasks.priority}
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="w-full px-3.5 py-2 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--olive)]"
              >
                <option value="low">{t.tasks.priorityLow}</option>
                <option value="medium">{t.tasks.priorityMedium}</option>
                <option value="high">{t.tasks.priorityHigh}</option>
                <option value="urgent">{t.tasks.priorityUrgent}</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                {t.tasks.category}
              </label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full px-3.5 py-2 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--olive)]"
              >
                {state.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {state.settings.language === 'ar' ? c.nameAr : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                {t.tasks.dueDate}
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3.5 py-2 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--olive)]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
                {t.tasks.dueTime}
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3.5 py-2 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] focus:outline-none focus:border-[var(--olive)]"
              />
            </div>
          </div>

          {/* Subtasks Section */}
          <div className="pt-2 border-t border-[var(--paper-border)] space-y-2">
            <label className="block text-xs font-semibold text-[var(--ink)]">
              {t.tasks.subtasks}
            </label>
            <div className="space-y-1.5">
              {subtasks.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between p-2 rounded-lg bg-[var(--paper-2)] text-xs"
                >
                  <span className="text-[var(--ink)]">{sub.title}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSubtask(sub.id)}
                    className="text-[var(--ink-muted)] hover:text-rose-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newSubtaskTitle}
                onChange={(e) => setNewSubtaskTitle(e.target.value)}
                placeholder={t.tasks.addSubtask}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSubtask();
                  }
                }}
                className="flex-1 px-3 py-1.5 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--olive)]"
              />
              <button
                type="button"
                onClick={handleAddSubtask}
                className="px-3 py-1.5 bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink)] text-xs rounded-xl transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[var(--ink)] mb-1">
              {t.tasks.tags}
            </label>
            <input
              type="text"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="مثال: برمجة, مراجعة, اجتماع"
              className="w-full px-3.5 py-2 bg-[var(--paper)] border border-[var(--paper-border)] rounded-xl text-xs text-[var(--ink)] placeholder-[var(--ink-faint)] focus:outline-none focus:border-[var(--olive)]"
            />
          </div>

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-2 pt-4 border-t border-[var(--paper-border)]">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 bg-[var(--paper-2)] hover:bg-[var(--paper-border)] text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-semibold rounded-xl transition-colors"
            >
              {t.tasks.cancel}
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[var(--olive)] hover:bg-[var(--olive-dark)] text-white text-xs font-semibold rounded-xl transition-colors"
            >
              {t.tasks.saveTask}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
