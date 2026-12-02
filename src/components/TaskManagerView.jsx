'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { 
  GraduationCap, 
  Plus, 
  BookOpen, 
  Calendar as CalendarIcon, 
  Clock, 
  Check, 
  CheckCircle2, 
  Edit3, 
  Trash2, 
  Filter, 
  FolderPlus, 
  Layers, 
  ChevronRight,
  ChevronDown,
  X,
  FileText,
  User,
  Sparkles,
  LayoutGrid,
  List,
  Lock
} from 'lucide-react';
import { ConfirmModal } from './ConfirmModal';
import { LOCAL_PROFILES } from '../lib/supabaseClient';

const extractTaskTypeAndNotes = (rawNotes = '') => {
  if (!rawNotes) return { taskType: 'individu', cleanNotes: '' };
  if (rawNotes.startsWith('[Kelompok]')) {
    return { taskType: 'kelompok', cleanNotes: rawNotes.replace(/^\[Kelompok\]\s*/, '') };
  }
  if (rawNotes.startsWith('[Individu]')) {
    return { taskType: 'individu', cleanNotes: rawNotes.replace(/^\[Individu\]\s*/, '') };
  }
  return { taskType: 'individu', cleanNotes: rawNotes };
};

const encodeNotesWithTaskType = (taskType, notes = '') => {
  const clean = (notes || '').replace(/^\[(Kelompok|Individu)\]\s*/, '').trim();
  const tag = taskType === 'kelompok' ? '[Kelompok]' : '[Individu]';
  return clean ? `${tag} ${clean}` : tag;
};

const STORAGE_ACADEMIC_KEY = 'ruang_bersama_academic_hierarchy';
const STORAGE_ACADEMIC_V2_KEY = 'ruang_bersama_academic_hierarchy_v2';
const STORAGE_SELECTED_SEMESTER_KEY = 'ruang_bersama_selected_semester_v1';
const STORAGE_VIEW_MODE_KEY = 'ruang_bersama_task_view_mode';

// Default starter data if user hasn't created any yet
const DEFAULT_ACADEMIC_STRUCTURE = {
  semesters: [
    {
      id: 'sem-1',
      name: 'Semester 5 (Ganjil 2026/2027)',
      isActive: true,
      courses: [
        { id: 'c-1', name: 'Pemrograman Web Lanjut', code: 'IF301', sks: 3 },
        { id: 'c-2', name: 'Kecerdasan Buatan', code: 'IF302', sks: 3 },
        { id: 'c-3', name: 'Basis Data Terdistribusi', code: 'IF303', sks: 3 },
        { id: 'c-4', name: 'Metodologi Penelitian', code: 'IF304', sks: 2 },
      ]
    }
  ]
};

// Helper: Format Date object to local YYYY-MM-DD string
const toLocalDateString = (d) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const parseLocalDateString = (str) => {
  if (!str) return new Date();
  const [year, month, day] = str.split('-').map(Number);
  return new Date(year, month - 1, day);
};

export const TaskManagerView = ({
  assignments = [],
  onAddAssignment,
  onEditAssignment,
  onToggleAssignment,
  onDeleteAssignment,
  currentUser,
  profiles,
}) => {
  const todayStr = toLocalDateString(new Date());

  // Profiles resolution
  const userEmail = currentUser?.email?.toLowerCase() || '';
  const myId = currentUser?.id || null;
  const isKhanif = userEmail.includes('khanif');
  const isUser1 = (myId && profiles?.user1?.id === myId) || 
                  (userEmail && profiles?.user1?.email?.toLowerCase() === userEmail) ||
                  isKhanif;
  const myOwnerKey = isUser1 ? 'user1' : 'user2';

  const user1Name = profiles?.user1?.name || 'Khanif';
  const user2Name = profiles?.user2?.name || 'Arum';

  // ─── Per-User Academic Structure State (Semesters & Courses) ───
  const [academicDataByOwner, setAcademicDataByOwner] = useState(() => {
    const fallback = {
      user1: JSON.parse(JSON.stringify(DEFAULT_ACADEMIC_STRUCTURE)),
      user2: JSON.parse(JSON.stringify(DEFAULT_ACADEMIC_STRUCTURE)),
    };
    if (typeof window !== 'undefined') {
      try {
        const storedV2 = localStorage.getItem(STORAGE_ACADEMIC_V2_KEY);
        if (storedV2) {
          const parsed = JSON.parse(storedV2);
          return {
            user1: parsed.user1 || fallback.user1,
            user2: parsed.user2 || fallback.user2,
          };
        }
        const legacy = localStorage.getItem(STORAGE_ACADEMIC_KEY);
        if (legacy) {
          const parsedLegacy = JSON.parse(legacy);
          return {
            ...fallback,
            [myOwnerKey]: parsedLegacy,
          };
        }
      } catch (e) {
        console.warn('Failed to parse academic structure:', e);
      }
    }
    return fallback;
  });

  // Save per-user academic structure to localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_ACADEMIC_V2_KEY, JSON.stringify(academicDataByOwner));
      } catch (e) {
        console.warn('Failed to save academic structure:', e);
      }
    }
  }, [academicDataByOwner]);

  // Active Owner Filter ('user1' | 'user2')
  const [ownerFilter, setOwnerFilter] = useState(() => myOwnerKey);
  const isViewingMine = ownerFilter === myOwnerKey;

  // Academic data for the currently viewed owner (and helper to update own data)
  const academicData = academicDataByOwner[ownerFilter] || DEFAULT_ACADEMIC_STRUCTURE;
  const myAcademicData = academicDataByOwner[myOwnerKey] || DEFAULT_ACADEMIC_STRUCTURE;
  const setAcademicData = (updater) => {
    setAcademicDataByOwner((prev) => {
      const targetKey = myOwnerKey;
      const currentVal = prev[targetKey] || DEFAULT_ACADEMIC_STRUCTURE;
      const nextVal = typeof updater === 'function' ? updater(currentVal) : updater;
      return { ...prev, [targetKey]: nextVal };
    });
  };

  // Selected Semester per owner (persisted in localStorage so refresh keeps active semester)
  const [selectedSemesterByOwner, setSelectedSemesterByOwner] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_SELECTED_SEMESTER_KEY);
        if (stored) return JSON.parse(stored);
      } catch (e) {
        console.warn('Failed to parse selected semester:', e);
      }
    }
    return { user1: null, user2: null };
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_SELECTED_SEMESTER_KEY, JSON.stringify(selectedSemesterByOwner));
      } catch (e) {
        console.warn('Failed to save selected semester:', e);
      }
    }
  }, [selectedSemesterByOwner]);

  const selectedSemesterId = selectedSemesterByOwner[ownerFilter] || null;
  const setSelectedSemesterId = (semId, targetOwner = ownerFilter) => {
    setSelectedSemesterByOwner((prev) => ({
      ...prev,
      [targetOwner]: semId,
    }));
  };

  const currentSemester = useMemo(() => {
    if (!selectedSemesterId) return null;
    return academicData.semesters.find((s) => s.id === selectedSemesterId) || null;
  }, [academicData, selectedSemesterId]);

  const myCurrentSemester = useMemo(() => {
    const mySemId = selectedSemesterByOwner[myOwnerKey];
    if (!mySemId) return myAcademicData.semesters[0] || null;
    return myAcademicData.semesters.find((s) => s.id === mySemId) || myAcademicData.semesters[0] || null;
  }, [myAcademicData, selectedSemesterByOwner, myOwnerKey]);

  // Selected Course Filter & Persisted View Mode
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'active' | 'completed'
  const [viewMode, setViewMode] = useState(() => {
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem(STORAGE_VIEW_MODE_KEY);
        if (stored === 'card' || stored === 'list') return stored;
      } catch (e) {
        console.warn('Failed to parse view mode:', e);
      }
    }
    return 'card';
  });

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_VIEW_MODE_KEY, viewMode);
      } catch (e) {
        console.warn('Failed to save view mode:', e);
      }
    }
  }, [viewMode]);

  // Modals state
  const [isSemesterModalOpen, setIsSemesterModalOpen] = useState(false);
  const [editingSemester, setEditingSemester] = useState(null);
  const [semesterNameInput, setSemesterNameInput] = useState('');
  const [deletingSemester, setDeletingSemester] = useState(null);

  const [isCourseModalOpen, setIsCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [courseFormData, setCourseFormData] = useState({ name: '', code: '', sks: 3 });

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [taskFormData, setTaskFormData] = useState({
    title: '',
    course: '',
    task_type: 'individu',
    due_date: todayStr,
    due_time: '23:59',
    notes: '',
    user_id: '',
  });

  const [deletingTask, setDeletingTask] = useState(null);
  const [deletingCourse, setDeletingCourse] = useState(null);

  // Resolve assignment owner
  const isMyAssignment = (item) => {
    const uid = String(item.user_id || '');
    return (myId && uid === String(myId)) ||
           (isKhanif && (uid === 'e258766b-78f3-43e0-8901-0ae225c75cc3' || uid.includes('khanif') || uid.startsWith('1111'))) ||
           (!isKhanif && (uid === 'afc77284-caab-413b-be18-38f14ca07fc2' || uid.includes('arum') || uid.startsWith('2222')));
  };

  const getOwnerName = (item) => {
    const uid = String(item.user_id || '');
    if (uid.includes('khanif') || uid.startsWith('1111') || (profiles?.user1?.id && uid === String(profiles.user1.id))) {
      return user1Name;
    }
    return user2Name;
  };

  // Helper for deadline status (Clean neutral/sky palette)
  const getDeadlineBadge = (dueDateStr, dueTimeStr, isCompleted) => {
    if (isCompleted) {
      return {
        label: 'Selesai',
        color: 'bg-sky-100/80 text-sky-800 border-sky-200',
        isPast: false,
      };
    }
    if (!dueDateStr) return { label: 'Tanpa deadline', color: 'bg-slate-100 text-slate-600 border-slate-200', isPast: false };

    const today = parseLocalDateString(todayStr);
    const dueDate = parseLocalDateString(dueDateStr);
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 3600 * 24));
    const timeLabel = dueTimeStr ? ` • ${dueTimeStr}` : '';

    if (diffDays < 0) {
      return {
        label: `Terlewat ${Math.abs(diffDays)} hari${timeLabel}`,
        color: 'bg-red-50 text-red-700 border-red-200 font-medium',
        isPast: true,
      };
    }
    if (diffDays === 0) {
      return {
        label: `Hari ini${timeLabel}`,
        color: 'bg-sky-50 text-sky-700 border-sky-200 font-medium',
        isPast: false,
      };
    }
    if (diffDays === 1) {
      return {
        label: `Besok${timeLabel}`,
        color: 'bg-sky-50/70 text-sky-700 border-sky-200 font-medium',
        isPast: false,
      };
    }
    return {
      label: `${diffDays} hari lagi${timeLabel}`,
      color: 'bg-slate-100 text-slate-600 border-slate-200',
      isPast: false,
    };
  };

  // Filter assignments
  const filteredAssignments = useMemo(() => {
    let list = [...(assignments || [])];

    // Status filter
    if (statusFilter === 'active') {
      list = list.filter((a) => !a.is_completed);
    } else if (statusFilter === 'completed') {
      list = list.filter((a) => a.is_completed);
    }

    // Course filter
    if (selectedCourseFilter !== 'all') {
      list = list.filter((a) => (a.course || '').toLowerCase() === selectedCourseFilter.toLowerCase());
    }

    // Owner filter
    if (ownerFilter === 'user1') {
      list = list.filter((a) => getOwnerName(a) === user1Name);
    } else if (ownerFilter === 'user2') {
      list = list.filter((a) => getOwnerName(a) === user2Name);
    }

    // Sort: uncompleted first, then nearest deadline
    list.sort((a, b) => {
      if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;
      const dateA = `${a.due_date || '9999-99-99'} ${a.due_time || '23:59'}`;
      const dateB = `${b.due_date || '9999-99-99'} ${b.due_time || '23:59'}`;
      return dateA.localeCompare(dateB);
    });

    return list;
  }, [assignments, statusFilter, selectedCourseFilter, ownerFilter, user1Name, user2Name]);

  // Assignments for the currently selected owner filter (so KPI & Deadline Terdekat match the account)
  const ownerAssignments = useMemo(() => {
    const targetName = ownerFilter === 'user1' ? user1Name : user2Name;
    return (assignments || []).filter((a) => getOwnerName(a) === targetName);
  }, [assignments, ownerFilter, user1Name, user2Name]);

  // Nearest Deadlines (within next 3 days: 0 <= diffDays <= 3 and not completed)
  const upcomingDeadlines = useMemo(() => {
    const today = parseLocalDateString(todayStr);
    return ownerAssignments
      .filter((a) => !a.is_completed && a.due_date)
      .map((a) => {
        const dueDate = parseLocalDateString(a.due_date);
        const diffDays = Math.round((dueDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
        return { ...a, diffDays };
      })
      .filter((a) => a.diffDays >= 0 && a.diffDays <= 3)
      .sort((a, b) => {
        if (a.diffDays !== b.diffDays) return a.diffDays - b.diffDays;
        return (a.due_time || '23:59').localeCompare(b.due_time || '23:59');
      });
  }, [ownerAssignments, todayStr]);

  // Statistics (per selected account)
  const activeCount = ownerAssignments.filter((a) => !a.is_completed).length;
  const completedCount = ownerAssignments.filter((a) => a.is_completed).length;
  const totalCount = ownerAssignments.length;
  const progressRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  // ─── Actions ──────────────────────────────────────────────────
  const handleOpenAddSemester = () => {
    setEditingSemester(null);
    setSemesterNameInput('');
    setIsSemesterModalOpen(true);
  };

  const handleOpenEditSemester = (sem) => {
    if (!sem) return;
    setEditingSemester(sem);
    setSemesterNameInput(sem.name || '');
    setIsSemesterModalOpen(true);
  };

  const handleSaveSemester = (e) => {
    e.preventDefault();
    if (!semesterNameInput.trim()) return;
    if (editingSemester) {
      setAcademicData((prev) => ({
        ...prev,
        semesters: prev.semesters.map((s) =>
          s.id === editingSemester.id ? { ...s, name: semesterNameInput.trim() } : s
        ),
      }));
    } else {
      const newSem = {
        id: `sem-${Date.now()}`,
        name: semesterNameInput.trim(),
        isActive: true,
        courses: []
      };
      setAcademicData((prev) => ({
        ...prev,
        semesters: [...prev.semesters, newSem]
      }));
      setSelectedSemesterId(newSem.id, myOwnerKey);
      setSelectedCourseFilter('all');
    }
    setSemesterNameInput('');
    setEditingSemester(null);
    setIsSemesterModalOpen(false);
  };

  const handleDeleteSemester = (semesterId) => {
    if (myAcademicData.semesters.length <= 1) return;
    const remaining = myAcademicData.semesters.filter((s) => s.id !== semesterId);
    setAcademicData((prev) => ({
      ...prev,
      semesters: remaining,
    }));
    if (selectedSemesterByOwner[myOwnerKey] === semesterId && remaining[0]) {
      setSelectedSemesterId(remaining[0].id, myOwnerKey);
      setSelectedCourseFilter('all');
    }
    setDeletingSemester(null);
  };

  const handleOpenAddCourse = () => {
    setEditingCourse(null);
    setCourseFormData({ name: '', code: '', sks: 3 });
    setIsCourseModalOpen(true);
  };

  const handleOpenEditCourse = (course) => {
    setEditingCourse(course);
    setCourseFormData({
      name: course.name || '',
      code: course.code || '',
      sks: course.sks || 3,
    });
    setIsCourseModalOpen(true);
  };

  const handleSaveCourse = (e) => {
    e.preventDefault();
    if (!courseFormData.name.trim() || !currentSemester) return;
    if (editingCourse) {
      const trimmedName = courseFormData.name.trim();
      setAcademicData((prev) => ({
        ...prev,
        semesters: prev.semesters.map((s) =>
          s.id === currentSemester.id
            ? {
                ...s,
                courses: (s.courses || []).map((c) =>
                  c.id === editingCourse.id
                    ? {
                        ...c,
                        name: trimmedName,
                        code: courseFormData.code.trim() || '',
                        sks: Number(courseFormData.sks) || 3,
                      }
                    : c
                ),
              }
            : s
        ),
      }));
      if (selectedCourseFilter.toLowerCase() === (editingCourse.name || '').toLowerCase()) {
        setSelectedCourseFilter(trimmedName);
      }
    } else {
      const newCourse = {
        id: `c-${Date.now()}`,
        name: courseFormData.name.trim(),
        code: courseFormData.code.trim() || '',
        sks: Number(courseFormData.sks) || 3,
      };
      setAcademicData((prev) => ({
        ...prev,
        semesters: prev.semesters.map((s) => 
          s.id === currentSemester.id
            ? { ...s, courses: [...(s.courses || []), newCourse] }
            : s
        )
      }));
    }
    setCourseFormData({ name: '', code: '', sks: 3 });
    setEditingCourse(null);
    setIsCourseModalOpen(false);
  };

  const handleDeleteCourse = (courseId) => {
    if (!currentSemester) return;
    setAcademicData((prev) => ({
      ...prev,
      semesters: prev.semesters.map((s) => 
        s.id === currentSemester.id
          ? { ...s, courses: (s.courses || []).filter((c) => c.id !== courseId) }
          : s
      )
    }));
    if (selectedCourseFilter === deletingCourse?.name) {
      setSelectedCourseFilter('all');
    }
    setDeletingCourse(null);
  };

  const handleOpenAddTask = (defaultCourse = '') => {
    setEditingTask(null);
    setTaskFormData({
      title: '',
      course: defaultCourse || (myCurrentSemester?.courses?.[0]?.name || ''),
      due_date: todayStr,
      due_time: '23:59',
      notes: '',
      task_type: 'individu',
      user_id: myId || '',
    });
    setIsTaskModalOpen(true);
  };

  const handleOpenEditTask = (task) => {
    setEditingTask(task);
    const { taskType, cleanNotes } = extractTaskTypeAndNotes(task.notes);
    setTaskFormData({
      title: task.title || '',
      course: task.course || (myCurrentSemester?.courses?.[0]?.name || ''),
      due_date: task.due_date || todayStr,
      due_time: task.due_time || '23:59',
      notes: cleanNotes,
      task_type: taskType,
      user_id: task.user_id || myId || '',
    });
    setIsTaskModalOpen(true);
  };

  const handleSaveTask = (e) => {
    e.preventDefault();
    if (!taskFormData.title.trim()) return;
    const encodedNotes = encodeNotesWithTaskType(taskFormData.task_type, taskFormData.notes);

    if (editingTask) {
      onEditAssignment(editingTask.id, {
        title: taskFormData.title.trim(),
        course: taskFormData.course.trim(),
        due_date: taskFormData.due_date,
        due_time: taskFormData.due_time,
        notes: encodedNotes,
      });
    } else {
      onAddAssignment({
        title: taskFormData.title.trim(),
        course: taskFormData.course.trim(),
        due_date: taskFormData.due_date,
        due_time: taskFormData.due_time,
        notes: encodedNotes,
        user_id: myId,
      });
    }
    setIsTaskModalOpen(false);
  };

  return (
    <div className="w-full space-y-5 font-sans">
      
      {/* ── CLEAN HEADER (Matches Habit & Kegiatan Harian) ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 tracking-tight">
            Tugas Kuliah
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Kelola semester, mata kuliah, dan tenggat waktu tugas secara rapi dan terstruktur
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
          {/* Owner Switcher (Khanif & Arum) */}
          <div className="inline-flex p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setOwnerFilter('user1');
                setSelectedCourseFilter('all');
              }}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                ownerFilter === 'user1'
                  ? 'glossy-blue'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {user1Name}
            </button>
            <button
              type="button"
              onClick={() => {
                setOwnerFilter('user2');
                setSelectedCourseFilter('all');
              }}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                ownerFilter === 'user2'
                  ? 'glossy-blue'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {user2Name}
            </button>
          </div>

          <button
            onClick={() => handleOpenAddTask()}
            className="flex items-center gap-2 px-4 py-2 rounded-xl glossy-blue font-medium text-xs transition-all duration-150 active:translate-y-[1px] whitespace-nowrap"
          >
            <Plus className="w-4 h-4 stroke-[2]" />
            <span>Tambah tugas</span>
          </button>
        </div>
      </div>

      {/* ── TOP BENTO KPI ROW (4 Unified Cards) ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl glossy-sky-soft flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-sky-800 truncate">
              Progres tugas
            </span>
            <span className="text-[11px] font-medium px-2.5 py-0.5 rounded-xl glossy-blue tabular-nums shrink-0">
              {completedCount}/{totalCount}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{progressRate}%</span>
              <span className="text-xs text-slate-600">tugas selesai</span>
            </div>
            <div className="w-full h-2 bg-white/85 border border-sky-200/80 rounded-full overflow-hidden mt-2.5 p-[1px]">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${progressRate}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Belum selesai
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              Aktif
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{activeCount}</span>
              <span className="text-xs text-slate-500">tugas berjalan</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${totalCount > 0 ? Math.round((activeCount / totalCount) * 100) : 0}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Tugas tuntas
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 tabular-nums shrink-0">
              Selesai
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{completedCount}</span>
              <span className="text-xs text-slate-500">tugas diselesaikan</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full transition-[width] duration-300" style={{ width: `${progressRate}%` }} />
            </div>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-600 truncate">
              Mata kuliah
            </span>
            <span className="text-[11px] font-medium px-2 py-0.5 rounded-xl bg-slate-100 text-slate-600 truncate max-w-[110px]">
              {currentSemester?.name?.split(' ')[0] || 'Semester'}
            </span>
          </div>
          <div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-semibold text-slate-900 tabular-nums">{currentSemester?.courses?.length || 0}</span>
              <span className="text-xs text-slate-500">matkul terdaftar</span>
            </div>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2.5">
              <div className="h-full bg-sky-600 rounded-full" style={{ width: `${(currentSemester?.courses?.length || 0) > 0 ? 100 : 0}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* ── MANAJEMEN SEMESTER (KIRI), MATA KULIAH (TENGAH) & DEADLINE TERDEKAT (KANAN) ── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Section Kiri: Daftar Semester */}
        <div className="lg:col-span-4 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">Daftar semester</h3>
                <p className="text-[11px] text-slate-400">
                  {isViewingMine ? 'Pilih semester aktif Anda' : `Semester milik ${ownerFilter === 'user1' ? user1Name : user2Name}`}
                </p>
              </div>
              {isViewingMine && (
                <button
                  type="button"
                  onClick={handleOpenAddSemester}
                  className="w-8 h-8 rounded-xl glossy-blue flex items-center justify-center transition-all duration-150 active:translate-y-[1px] shrink-0"
                  title="Tambah semester"
                >
                  <Plus className="w-4 h-4 stroke-[2.25]" />
                </button>
              )}
            </div>

            {academicData.semesters.length === 0 ? (
              <div className="p-5 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 text-center text-xs text-slate-500">
                Belum ada semester terdaftar
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {academicData.semesters.map((s) => {
                  const isActive = s.id === selectedSemesterId;
                  return (
                    <div
                      key={s.id}
                      className={`flex items-center justify-between gap-2 p-3 rounded-2xl border transition-all ${
                        isActive
                          ? 'glossy-blue'
                          : 'bg-slate-50/70 border-slate-200/80 hover:border-sky-300 text-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSemesterId(isActive ? null : s.id);
                          setSelectedCourseFilter('all');
                        }}
                        className="flex-1 text-left flex items-center justify-between gap-2 min-w-0"
                      >
                        <span className="text-xs font-semibold truncate">{s.name}</span>
                        <span className={`text-[11px] shrink-0 ${isActive ? 'text-sky-100' : 'text-slate-400'}`}>
                          {s.courses?.length || 0} matkul
                        </span>
                      </button>

                      {isViewingMine && (
                        <div className={`flex items-center gap-0.5 pl-1.5 border-l ${isActive ? 'border-white/25' : 'border-slate-200/80'}`}>
                          <button
                            type="button"
                            onClick={() => handleOpenEditSemester(s)}
                            className={`p-1.5 rounded-xl transition-colors ${
                              isActive ? 'text-white/85 hover:text-white hover:bg-white/15' : 'text-slate-400 hover:text-sky-600 hover:bg-white'
                            }`}
                            title="Edit nama semester"
                          >
                            <Edit3 className="w-3.5 h-3.5 stroke-[1.75]" />
                          </button>
                          {academicData.semesters.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setDeletingSemester(s)}
                              className={`p-1.5 rounded-xl transition-colors ${
                                isActive ? 'text-white/85 hover:text-white hover:bg-white/15' : 'text-slate-400 hover:text-red-500 hover:bg-white'
                              }`}
                              title="Hapus semester"
                            >
                              <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Section Tengah: Kelola Mata Kuliah (Card List Kebawah) */}
        <div className="lg:col-span-4 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900 truncate">
                  {currentSemester ? `Mata kuliah` : 'Mata kuliah'}
                </h3>
                <p className="text-[11px] text-slate-400 truncate">
                  {currentSemester
                    ? currentSemester.name
                    : 'Pilih semester di kiri terlebih dahulu'}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {currentSemester && selectedCourseFilter !== 'all' && (
                  <button
                    type="button"
                    onClick={() => setSelectedCourseFilter('all')}
                    className="h-8 px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-600 hover:text-slate-900 text-[11px] font-medium transition-colors flex items-center gap-1"
                    title="Reset filter mata kuliah"
                  >
                    <X className="w-3 h-3 stroke-[2]" />
                    <span>Reset Filter</span>
                  </button>
                )}
                {currentSemester && isViewingMine && (
                  <button
                    type="button"
                    onClick={handleOpenAddCourse}
                    className="w-8 h-8 rounded-xl glossy-blue flex items-center justify-center transition-all duration-150 active:translate-y-[1px] shrink-0"
                    title="Tambah mata kuliah"
                  >
                    <Plus className="w-4 h-4 stroke-[2.25]" />
                  </button>
                )}
              </div>
            </div>

            {!currentSemester ? (
              <div className="p-7 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 text-center space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">Belum ada semester dipilih</p>
                <p className="text-[11px] text-slate-400">
                  Klik semester di sebelah kiri untuk melihat daftar mata kuliahnya.
                </p>
              </div>
            ) : (!currentSemester.courses || currentSemester.courses.length === 0) ? (
              <div className="p-6 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 text-center space-y-2">
                <p className="text-xs text-slate-500 font-medium">Belum ada mata kuliah di semester ini</p>
                {isViewingMine && (
                  <button
                    onClick={handleOpenAddCourse}
                    className="px-4 py-2 rounded-xl glossy-blue text-xs font-medium inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5 stroke-[2]" />
                    <span>Tambah matkul pertama</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {currentSemester.courses.map((course) => {
                  const isSelected = selectedCourseFilter.toLowerCase() === course.name.toLowerCase();
                  return (
                    <div
                      key={course.id}
                      className={`flex items-center justify-between gap-2 p-2.5 rounded-2xl border transition-all ${
                        isSelected
                          ? 'glossy-blue'
                          : 'bg-slate-50/70 border-slate-200/80 hover:border-sky-300 text-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedCourseFilter(isSelected ? 'all' : course.name)}
                        className="flex-1 text-left min-w-0 px-1"
                      >
                        <div className="text-xs font-semibold truncate">{course.name}</div>
                        {(course.code || course.sks) && (
                          <div className={`text-[10px] truncate ${isSelected ? 'text-sky-100' : 'text-slate-400'}`}>
                            {course.code ? `${course.code} • ` : ''}{course.sks || 3} SKS
                          </div>
                        )}
                      </button>

                      {isViewingMine && (
                        <div className={`flex items-center gap-0.5 pl-1.5 border-l ${isSelected ? 'border-white/25' : 'border-slate-200/80'}`}>
                          <button
                            type="button"
                            onClick={() => handleOpenEditCourse(course)}
                            className={`p-1.5 rounded-xl transition-colors ${
                              isSelected ? 'text-white/85 hover:text-white hover:bg-white/15' : 'text-slate-400 hover:text-sky-600 hover:bg-white'
                            }`}
                            title="Edit mata kuliah"
                          >
                            <Edit3 className="w-3.5 h-3.5 stroke-[1.75]" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingCourse(course)}
                            className={`p-1.5 rounded-xl transition-colors ${
                              isSelected ? 'text-white/85 hover:text-white hover:bg-white/15' : 'text-slate-400 hover:text-red-500 hover:bg-white'
                            }`}
                            title="Hapus mata kuliah"
                          >
                            <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Section Kanan: Deadline Terdekat (<= 3 Hari Lagi) */}
        <div className="lg:col-span-4 p-4 sm:p-5 rounded-3xl bg-white border border-slate-200/80 shadow-xs flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-slate-900">Deadline terdekat</h3>
                <p className="text-[11px] text-slate-400 truncate">
                  Tenggat maksimal 3 hari lagi
                </p>
              </div>
              <span className="text-[11px] font-semibold px-2.5 py-1 rounded-xl bg-sky-50 text-sky-700 border border-sky-200 tabular-nums shrink-0">
                {upcomingDeadlines.length} tugas
              </span>
            </div>

            {upcomingDeadlines.length === 0 ? (
              <div className="p-7 rounded-2xl bg-slate-50/70 border border-dashed border-slate-200 text-center space-y-1.5">
                <p className="text-xs font-semibold text-slate-700">Aman terkendali</p>
                <p className="text-[11px] text-slate-400">
                  Tidak ada tugas dengan tenggat waktu dalam 3 hari ke depan.
                </p>
              </div>
            ) : (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                {upcomingDeadlines.map((task) => {
                  const deadlineLabel =
                    task.diffDays === 0
                      ? 'Hari ini'
                      : task.diffDays === 1
                      ? 'Besok'
                      : `${task.diffDays} hari lagi`;
                  return (
                    <div
                      key={task.id}
                      className="p-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 hover:border-sky-300 transition-colors flex items-center justify-between gap-2.5"
                    >
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-semibold text-slate-900 truncate">
                          {task.title}
                        </h4>
                        <p className="text-[11px] text-slate-500 truncate mt-0.5">
                          {task.course || 'Tugas kuliah'}
                        </p>
                      </div>
                      <span className={`text-[10px] font-medium px-2.5 py-1 rounded-xl border shrink-0 flex items-center gap-1 ${
                        task.diffDays === 0
                          ? 'bg-sky-50 text-sky-700 border-sky-200'
                          : 'bg-white text-slate-600 border-slate-200'
                      }`}>
                        <Clock className="w-3 h-3 stroke-[1.75]" />
                        <span>{deadlineLabel}</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── TUGAS KULIAH FILTER & LIST ── */}
      {!currentSemester ? (
        <div className="p-10 rounded-2xl bg-white border border-dashed border-slate-200 text-center space-y-2">
          <div className="w-10 h-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
            <GraduationCap className="w-5 h-5 stroke-[1.5]" />
          </div>
          <h3 className="text-sm font-semibold text-slate-800">Pilih semester terlebih dahulu</h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Klik salah satu semester pada daftar di sebelah kiri untuk menampilkan mata kuliah dan daftar tugas kuliahnya.
          </p>
        </div>
      ) : (
      <div className="space-y-4">
        
        {/* Filter Bar: Status + View Mode Toggle + Owner (Khanif & Arum only) */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Status Tabs */}
          <div className="inline-flex p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 text-xs font-medium self-start">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                statusFilter === 'all'
                  ? 'glossy-blue'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Semua
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                statusFilter === 'active'
                  ? 'glossy-blue'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Belum selesai
            </button>
            <button
              onClick={() => setStatusFilter('completed')}
              className={`px-3.5 py-1.5 rounded-xl transition-all ${
                statusFilter === 'completed'
                  ? 'glossy-blue'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Selesai
            </button>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap self-start sm:self-auto">
            {/* View Mode Toggle (Card vs List) */}
            <div className="inline-flex p-1 bg-slate-100/90 rounded-2xl border border-slate-200/80 text-xs font-medium">
              <button
                type="button"
                onClick={() => setViewMode('card')}
                className={`px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  viewMode === 'card'
                    ? 'glossy-blue'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Tampilan Card"
              >
                <LayoutGrid className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>Card</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-2.5 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                  viewMode === 'list'
                    ? 'glossy-blue'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Tampilan List"
              >
                <List className="w-3.5 h-3.5 stroke-[1.75]" />
                <span>List</span>
              </button>
            </div>
          </div>
        </div>

        {/* Task Cards / List View */}
        {filteredAssignments.length === 0 ? (
          <div className="p-12 rounded-2xl bg-white border border-dashed border-slate-200 text-center space-y-2">
            <div className="w-10 h-10 mx-auto rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
              <GraduationCap className="w-5 h-5 stroke-[1.5]" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">Tidak ada tugas pada filter ini</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              {statusFilter === 'active' 
                ? 'Semua tugas kuliah saat ini sudah tuntas' 
                : 'Pilih tombol di bawah untuk mencatat tugas baru'}
            </p>
            <button
              onClick={() => handleOpenAddTask()}
              className="px-4 py-2 rounded-xl glossy-blue font-medium text-xs inline-flex items-center gap-1.5 mt-2 transition-all duration-150 active:translate-y-[1px]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[2]" />
              <span>Tambah tugas baru</span>
            </button>
          </div>
        ) : viewMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredAssignments.map((task) => {
              const deadline = getDeadlineBadge(task.due_date, task.due_time, task.is_completed);
              const ownerName = getOwnerName(task);
              const isMine = isMyAssignment(task);
              const { taskType, cleanNotes } = extractTaskTypeAndNotes(task.notes);
              const taskTypeLabel = taskType === 'kelompok' ? 'Kelompok' : 'Individu';

              return (
                <div
                  key={task.id}
                  className={`group relative p-4 rounded-2xl border transition-colors duration-300 flex flex-col justify-between gap-3 ${
                    task.is_completed
                      ? 'bg-white border-sky-300/80 shadow-xs'
                      : deadline.isPast
                      ? 'bg-white border-red-200/80 shadow-xs'
                      : 'bg-white border-slate-200/80 hover:border-sky-300 shadow-xs'
                  }`}
                >
                  {/* Flowing Soft Glossy Sky Fill Layer */}
                  <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
                    <div
                      className={`absolute inset-0 glossy-sky-soft rounded-2xl origin-left transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        task.is_completed ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                      }`}
                    />
                  </div>

                  <div className="relative z-10 space-y-2">
                    {/* Top Row: Course Tag + Type & Owner Badges */}
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[11px] font-medium px-2.5 py-0.5 rounded-xl border truncate max-w-[155px] ${
                        task.is_completed
                          ? 'bg-white/90 text-sky-800 border-sky-200'
                          : 'bg-sky-50 text-sky-700 border-sky-200'
                      }`}>
                        {task.course || 'Tugas kuliah'}
                      </span>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-xl border ${
                          task.is_completed
                            ? 'bg-white/80 text-sky-700 border-sky-200/70'
                            : 'bg-slate-50 text-slate-600 border-slate-200/80'
                        }`}>
                          {taskTypeLabel}
                        </span>
                        <span className={`text-[11px] font-medium px-2 py-0.5 rounded-xl border ${
                          task.is_completed
                            ? 'bg-white/80 text-slate-700 border-sky-200/70'
                            : 'bg-slate-100 text-slate-600 border-slate-200/80'
                        }`}>
                          {ownerName}
                        </span>
                      </div>
                    </div>

                    {/* Task Title */}
                    <div className="flex items-start gap-2.5 pt-1">
                      <button
                        type="button"
                        disabled={!isMine}
                        onClick={() => isMine && onToggleAssignment(task.id, !task.is_completed)}
                        className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all shrink-0 mt-0.5 ${
                          !isMine
                            ? task.is_completed
                              ? 'glossy-blue opacity-60 cursor-not-allowed'
                              : 'border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                            : task.is_completed
                            ? 'glossy-blue'
                            : 'border border-slate-300 bg-white hover:border-sky-400'
                        }`}
                        title={
                          !isMine
                            ? `Hanya ${ownerName} yang dapat mengubah status tugas ini`
                            : task.is_completed
                            ? 'Tandai belum selesai'
                            : 'Tandai selesai'
                        }
                      >
                        {task.is_completed ? (
                          <Check className="w-3 h-3 text-white stroke-[2.5]" />
                        ) : !isMine ? (
                          <Lock className="w-2.5 h-2.5 text-slate-400 stroke-[2]" />
                        ) : null}
                      </button>

                      <div className="min-w-0 flex-1">
                        <h4 className="text-sm font-semibold leading-snug break-words text-slate-900">
                          {task.title}
                        </h4>
                      </div>
                    </div>

                    {/* Notes if any */}
                    {cleanNotes && (
                      <p className="text-xs text-slate-500 pl-7 leading-relaxed line-clamp-2">
                        {cleanNotes}
                      </p>
                    )}
                  </div>

                  {/* Bottom Row: Deadline & Actions */}
                  <div className="relative z-10 pt-2.5 border-t border-slate-200/60 flex items-center justify-between gap-2 text-xs">
                    <span className={`text-[11px] px-2.5 py-0.5 rounded-xl border flex items-center gap-1 ${deadline.color}`}>
                      <Clock className="w-3 h-3 stroke-[1.75]" />
                      <span>{deadline.label}</span>
                    </span>

                    {isMine ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditTask(task)}
                          className={`p-1.5 rounded-xl transition-colors ${
                            task.is_completed
                              ? 'text-sky-700/70 hover:text-sky-800 hover:bg-white/60'
                              : 'text-slate-400 hover:text-sky-600 hover:bg-sky-50'
                          }`}
                          title="Edit tugas"
                        >
                          <Edit3 className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                        <button
                          onClick={() => setDeletingTask(task)}
                          className={`p-1.5 rounded-xl transition-colors ${
                            task.is_completed
                              ? 'text-sky-700/70 hover:text-red-600 hover:bg-white/60'
                              : 'text-slate-400 hover:text-red-500 hover:bg-red-50'
                          }`}
                          title="Hapus tugas"
                        >
                          <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Lock className="w-3 h-3 stroke-[1.75]" />
                        <span>Milik {ownerName}</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-2.5">
            {filteredAssignments.map((task) => {
              const deadline = getDeadlineBadge(task.due_date, task.due_time, task.is_completed);
              const ownerName = getOwnerName(task);
              const isMine = isMyAssignment(task);
              const { taskType, cleanNotes } = extractTaskTypeAndNotes(task.notes);
              const taskTypeLabel = taskType === 'kelompok' ? 'Kelompok' : 'Individu';

              return (
                <div
                  key={task.id}
                  className={`group relative px-4 py-3 rounded-2xl border transition-colors duration-300 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    task.is_completed
                      ? 'bg-white border-sky-300/80 shadow-xs'
                      : deadline.isPast
                      ? 'bg-white border-red-200/80 shadow-xs'
                      : 'bg-white border-slate-200/80 hover:border-sky-300 shadow-xs'
                  }`}
                >
                  {/* Flowing Soft Glossy Sky Fill Layer */}
                  <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
                    <div
                      className={`absolute inset-0 glossy-sky-soft rounded-2xl origin-left transition-[transform,opacity] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        task.is_completed ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                      }`}
                    />
                  </div>

                  <div className="relative z-10 flex items-start sm:items-center gap-3 min-w-0 flex-1">
                    <button
                      type="button"
                      disabled={!isMine}
                      onClick={() => isMine && onToggleAssignment(task.id, !task.is_completed)}
                      className={`w-5 h-5 rounded-lg flex items-center justify-center transition-all shrink-0 mt-0.5 sm:mt-0 ${
                        !isMine
                          ? task.is_completed
                            ? 'glossy-blue opacity-60 cursor-not-allowed'
                            : 'border border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed'
                          : task.is_completed
                          ? 'glossy-blue'
                          : 'border border-slate-300 bg-white hover:border-sky-400'
                      }`}
                      title={
                        !isMine
                          ? `Hanya ${ownerName} yang dapat mengubah status tugas ini`
                          : task.is_completed
                          ? 'Tandai belum selesai'
                          : 'Tandai selesai'
                      }
                    >
                      {task.is_completed ? (
                        <Check className="w-3 h-3 text-white stroke-[2.5]" />
                      ) : !isMine ? (
                        <Lock className="w-2.5 h-2.5 text-slate-400 stroke-[2]" />
                      ) : null}
                    </button>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-slate-900 truncate">
                          {task.title}
                        </h4>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-xl border ${
                          task.is_completed
                            ? 'bg-white/90 text-sky-800 border-sky-200'
                            : 'bg-sky-50 text-sky-700 border-sky-200'
                        }`}>
                          {task.course || 'Tugas kuliah'}
                        </span>
                        <span className={`text-[10px] font-medium px-2 py-0.5 rounded-xl border ${
                          task.is_completed
                            ? 'bg-white/80 text-sky-700 border-sky-200/70'
                            : 'bg-slate-50 text-slate-600 border-slate-200/80'
                        }`}>
                          {taskTypeLabel}
                        </span>
                      </div>
                      {cleanNotes && (
                        <p className="text-xs text-slate-500 truncate">{cleanNotes}</p>
                      )}
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between sm:justify-end gap-2.5 shrink-0 pl-8 sm:pl-0">
                    <span className={`text-[11px] font-medium px-2 py-0.5 rounded-xl border ${
                      task.is_completed
                        ? 'bg-white/80 text-slate-700 border-sky-200/70'
                        : 'bg-slate-100 text-slate-600 border-slate-200/80'
                    }`}>
                      {ownerName}
                    </span>

                    <span className={`text-[11px] px-2.5 py-0.5 rounded-xl border flex items-center gap-1 ${deadline.color}`}>
                      <Clock className="w-3 h-3 stroke-[1.75]" />
                      <span>{deadline.label}</span>
                    </span>

                    {isMine ? (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEditTask(task)}
                          className={`p-1.5 rounded-xl transition-colors ${
                            task.is_completed
                              ? 'text-sky-700/70 hover:text-sky-800 hover:bg-white/60'
                              : 'text-slate-400 hover:text-sky-600 hover:bg-sky-50'
                          }`}
                          title="Edit tugas"
                        >
                          <Edit3 className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                        <button
                          onClick={() => setDeletingTask(task)}
                          className={`p-1.5 rounded-xl transition-colors ${
                            task.is_completed
                              ? 'text-sky-700/70 hover:text-red-600 hover:bg-white/60'
                              : 'text-slate-400 hover:text-red-500 hover:bg-red-50'
                          }`}
                          title="Hapus tugas"
                        >
                          <Trash2 className="w-3.5 h-3.5 stroke-[1.75]" />
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Lock className="w-3 h-3 stroke-[1.75]" />
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      {/* ── MODAL: BUAT / EDIT SEMESTER ── */}
      {isSemesterModalOpen && (
        <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in font-sans">
          <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-semibold text-slate-900">
                {editingSemester ? 'Edit Semester' : 'Buat Semester Baru'}
              </h3>
              <button onClick={() => setIsSemesterModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveSemester} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">Nama Semester</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Semester 6 (Genap 2026/2027)"
                  value={semesterNameInput}
                  onChange={(e) => setSemesterNameInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  autoFocus
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsSemesterModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl glossy-blue font-medium text-xs transition-all duration-150 active:translate-y-[1px]"
                >
                  {editingSemester ? 'Simpan perubahan' : 'Simpan semester'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: TAMBAH / EDIT MATA KULIAH ── */}
      {isCourseModalOpen && (
        <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in font-sans">
          <div className="w-full max-w-sm bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-semibold text-slate-900">
                {editingCourse ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}
              </h3>
              <button onClick={() => setIsCourseModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveCourse} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">Nama Mata Kuliah</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Sistem Informasi Manajemen"
                  value={courseFormData.name}
                  onChange={(e) => setCourseFormData({ ...courseFormData, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  autoFocus
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">Kode (Opsional)</label>
                  <input
                    type="text"
                    placeholder="Contoh: IF401"
                    value={courseFormData.code}
                    onChange={(e) => setCourseFormData({ ...courseFormData, code: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">Bobot SKS</label>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    value={courseFormData.sks}
                    onChange={(e) => setCourseFormData({ ...courseFormData, sks: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCourseModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl glossy-blue font-medium text-xs transition-all duration-150 active:translate-y-[1px]"
                >
                  {editingCourse ? 'Simpan perubahan' : 'Simpan matkul'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL: TAMBAH / EDIT TUGAS ── */}
      {isTaskModalOpen && (
        <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in font-sans">
          <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-semibold text-slate-900">
                {editingTask ? 'Edit Tugas Kuliah' : 'Tambah Tugas Baru'}
              </h3>
              <button onClick={() => setIsTaskModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveTask} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">Judul Tugas</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Makalah Bab 3 Studi Kasus API"
                  value={taskFormData.title}
                  onChange={(e) => setTaskFormData({ ...taskFormData, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400"
                  autoFocus
                />
              </div>

              {/* Mata Kuliah & Jenis Tugas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">Mata Kuliah</label>
                  {myCurrentSemester?.courses && myCurrentSemester.courses.length > 0 ? (
                    <div className="relative">
                      <select
                        value={taskFormData.course}
                        onChange={(e) => setTaskFormData({ ...taskFormData, course: e.target.value })}
                        className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer appearance-none"
                      >
                        {myCurrentSemester.courses.map((c) => (
                          <option key={c.id} value={c.name}>{c.name}</option>
                        ))}
                      </select>
                      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  ) : (
                    <input
                      type="text"
                      placeholder="Nama Mata Kuliah"
                      value={taskFormData.course}
                      onChange={(e) => setTaskFormData({ ...taskFormData, course: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">Jenis Tugas</label>
                  <div className="relative">
                    <select
                      value={taskFormData.task_type}
                      onChange={(e) => setTaskFormData({ ...taskFormData, task_type: e.target.value })}
                      className="w-full pl-4 pr-10 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer appearance-none"
                    >
                      <option value="individu">Individu</option>
                      <option value="kelompok">Kelompok</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>
              </div>

              {/* Deadline (Tanggal & Jam) */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">Tenggat Waktu</label>
                  <input
                    type="date"
                    required
                    value={taskFormData.due_date}
                    onChange={(e) => setTaskFormData({ ...taskFormData, due_date: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 block">Jam</label>
                  <input
                    type="time"
                    value={taskFormData.due_time}
                    onChange={(e) => setTaskFormData({ ...taskFormData, due_time: e.target.value })}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-400 cursor-pointer"
                  />
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 block">Catatan / Link Instruksi</label>
                <textarea
                  rows={2}
                  placeholder="Format PDF, link drive, ketentuan kelompok..."
                  value={taskFormData.notes}
                  onChange={(e) => setTaskFormData({ ...taskFormData, notes: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-sky-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsTaskModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl glossy-blue font-medium text-xs transition-all duration-150 active:translate-y-[1px]"
                >
                  {editingTask ? 'Simpan perubahan' : 'Simpan tugas'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL KONFIRMASI HAPUS SEMESTER ── */}
      <ConfirmModal
        isOpen={Boolean(deletingSemester)}
        onClose={() => setDeletingSemester(null)}
        onConfirm={() => {
          if (deletingSemester) {
            handleDeleteSemester(deletingSemester.id);
          }
        }}
        title="Hapus semester"
        message={`Apakah kamu yakin ingin menghapus "${deletingSemester?.name}" beserta daftar mata kuliahnya?`}
        confirmText="Hapus semester"
        cancelText="Batal"
      />

      {/* ── MODAL KONFIRMASI HAPUS TUGAS ── */}
      <ConfirmModal
        isOpen={Boolean(deletingTask)}
        onClose={() => setDeletingTask(null)}
        onConfirm={() => {
          if (deletingTask) {
            onDeleteAssignment(deletingTask.id);
            setDeletingTask(null);
          }
        }}
        title="Hapus tugas kuliah"
        message={`Apakah kamu yakin ingin menghapus tugas "${deletingTask?.title}"?`}
        confirmText="Hapus tugas"
        cancelText="Batal"
      />

      {/* ── MODAL KONFIRMASI HAPUS MATKUL ── */}
      <ConfirmModal
        isOpen={Boolean(deletingCourse)}
        onClose={() => setDeletingCourse(null)}
        onConfirm={() => {
          if (deletingCourse) {
            handleDeleteCourse(deletingCourse.id);
          }
        }}
        title="Hapus mata kuliah"
        message={`Apakah kamu yakin ingin menghapus mata kuliah "${deletingCourse?.name}"? Tugas yang terkait tidak akan terhapus.`}
        confirmText="Hapus mata kuliah"
        cancelText="Batal"
      />

    </div>
  );
};
