"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { tasksAPI, authAPI } from "../../utils/api";

type Task = {
  id?: number;
  name: string;
  time: string;
  date: string;
  place: string;
  assigned: string;
  status: string;
};

type ModalState =
  | null
  | { type: "delete" | "update"; index: number; task: Task }
  | { type: "add" };

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  
  const [updateForm, setUpdateForm] = useState<Omit<Task, "status" | "id">>({
    name: "",
    time: "",
    date: "",
    place: "",
    assigned: "",
  });
  
  const [addForm, setAddForm] = useState<Omit<Task, "status" | "id">>({
    name: "",
    time: "",
    date: "",
    place: "",
    assigned: "",
  });

  // Check authentication and load tasks
  useEffect(() => {
    const token = localStorage.getItem('access_token');
    if (!token) {
      router.push('/');
      return;
    }
    
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const data = await tasksAPI.getTasks();
      setTasks(data);
    } catch (error) {
      setError("Failed to load tasks");
      console.error("Load tasks error:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await authAPI.logout();
      router.push('/');
    } catch (error) {
      console.error("Logout error:", error);
      // Even if logout fails, clear local storage and redirect
      localStorage.removeItem('access_token');
      localStorage.removeItem('refresh_token');
      router.push('/');
    }
  };

  const handleStatusChange = async (e: React.ChangeEvent<HTMLSelectElement>, taskId: number) => {
    const newStatus = e.target.value;
    try {
      await tasksAPI.updateTaskStatus(taskId, newStatus);
      setTasks(tasks.map(task => 
        task.id === taskId ? { ...task, status: newStatus } : task
      ));
    } catch (error) {
      setError("Failed to update task status");
      console.error("Status update error:", error);
    }
  };

  const handleActionChange = (e: React.ChangeEvent<HTMLSelectElement>, task: Task, idx: number) => {
    const value = e.target.value;
    if (value === "Delete") {
      setModal({ type: "delete", index: idx, task });
    } else if (value === "Update") {
      setUpdateForm({
        name: task.name,
        time: task.time,
        date: task.date,
        place: task.place,
        assigned: task.assigned,
      });
      setModal({ type: "update", index: idx, task });
    }
    e.target.value = "";
  };

  const handleDelete = async () => {
    if (modal && modal.type === "delete" && modal.task.id) {
      try {
        await tasksAPI.deleteTask(modal.task.id);
        setTasks(tasks.filter(task => task.id !== modal.task.id));
        setModal(null);
      } catch (error) {
        setError("Failed to delete task");
        console.error("Delete error:", error);
      }
    }
  };

  const handleUpdateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUpdateForm({ ...updateForm, [e.target.name]: e.target.value });
  };

  const handleUpdateSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (modal && modal.type === "update" && modal.task.id) {
      try {
        const updatedTask = { ...updateForm, status: modal.task.status };
        await tasksAPI.updateTask(modal.task.id, updatedTask);
        setTasks(tasks.map(task => 
          task.id === modal.task.id ? { ...task, ...updatedTask } : task
        ));
        setModal(null);
      } catch (error) {
        setError("Failed to update task");
        console.error("Update error:", error);
      }
    }
  };

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAddForm({ ...addForm, [e.target.name]: e.target.value });
  };

  const handleAddSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const newTask = await tasksAPI.createTask({ ...addForm, status: "Done" });
      setTasks([newTask, ...tasks]);
      setAddForm({ name: "", time: "", date: "", place: "", assigned: "" });
      setModal(null);
    } catch (error) {
      setError("Failed to create task");
      console.error("Create error:", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f0f6fd]">
        <div className="text-xl">Loading tasks...</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen items-center p-8 bg-[#f0f6fd]">
      <div className="w-full max-w-6xl flex justify-between items-center mb-8">
        <p className="font-bold text-4xl font-serif text-black">
          Basta Task Manager Ni
        </p>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
        >
          Logout
        </button>
      </div>

      {error && (
        <div className="w-full max-w-6xl mb-4 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
          <button
            onClick={() => setError("")}
            className="float-right text-red-700 hover:text-red-900"
          >
            ×
          </button>
        </div>
      )}

      <div className="w-full max-w-6xl shadow-md rounded-md overflow-hidden">
        <table className="min-w-full">
          <thead>
            <tr className="bg-blue-900 text-white text-left font-serif text-sm uppercase">
              <th className="p-4">Task Name</th>
              <th className="p-4">Time</th>
              <th className="p-4">Date</th>
              <th className="p-4">Place</th>
              <th className="p-4">Assigned</th>
              <th className="p-4">Status</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>
          <tbody className="text-sm text-black text-left border-b-2 font-serif">
            {tasks.length === 0 ? (
              <tr>
                <td colSpan={7} className="p-8 text-center text-gray-500">
                  No tasks found. Click "Add Task +" to create your first task.
                </td>
              </tr>
            ) : (
              tasks.map((task, idx) => (
                <tr className="p-4 hover:bg-gray-50" key={task.id || idx}>
                  <td className="p-4">{task.name}</td>
                  <td className="p-4">{task.time}</td>
                  <td className="p-4">{task.date}</td>
                  <td className="p-4">{task.place}</td>
                  <td className="p-4">{task.assigned}</td>
                  <td className="p-4">
                    <select
                      className="px-2 py-1 border border-gray-300 rounded-md"
                      value={task.status}
                      onChange={(e) => task.id && handleStatusChange(e, task.id)}
                    >
                      <option value="Done">Done</option>
                      <option value="OnGoing">OnGoing</option>
                      <option value="Too Lazy">Too Lazy</option>
                    </select>
                  </td>
                  <td className="p-4">
                    <select
                      className="px-2 py-1 border border-gray-300 rounded-md"
                      onChange={(e) => handleActionChange(e, task, idx)}
                      defaultValue=""
                    >
                      <option value=""></option>
                      <option value="Delete">Delete</option>
                      <option value="Update">Update</option>
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        
        <div
          className="w-full hover:cursor-pointer font-serif hover:bg-gray-300 py-2 flex items-center text-center justify-center text-black font-semibold"
          onClick={() => setModal({ type: "add" })}
        >
          Add Task +
        </div>

        {/* Add Task Modal */}
        {modal && modal.type === "add" && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <form
              className="bg-white text-black p-8 rounded shadow-md flex flex-col gap-4 min-w-[300px]"
              onSubmit={handleAddSubmit}
            >
              <p className="text-lg font-bold mb-2">Add Task</p>
              <label className="flex flex-col">
                <span className="mb-1">Task Name</span>
                <input
                  name="name"
                  value={addForm.name}
                  onChange={handleAddChange}
                  className="border rounded px-2 py-1"
                  required
                />
              </label>
              <label className="flex flex-col">
                <span className="mb-1">Time</span>
                <input
                  name="time"
                  value={addForm.time}
                  onChange={handleAddChange}
                  className="border rounded px-2 py-1"
                  placeholder="e.g., 9:30-10:00am"
                  required
                />
              </label>
              <label className="flex flex-col">
                <span className="mb-1">Date</span>
                <input
                  name="date"
                  value={addForm.date}
                  onChange={handleAddChange}
                  className="border rounded px-2 py-1"
                  placeholder="e.g., 12/08/25"
                  required
                />
              </label>
              <label className="flex flex-col">
                <span className="mb-1">Place</span>
                <input
                  name="place"
                  value={addForm.place}
                  onChange={handleAddChange}
                  className="border rounded px-2 py-1"
                  required
                />
              </label>
              <label className="flex flex-col">
                <span className="mb-1">Assigned</span>
                <input
                  name="assigned"
                  value={addForm.assigned}
                  onChange={handleAddChange}
                  className="border rounded px-2 py-1"
                  required
                />
              </label>
              <div className="flex gap-4 mt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                >
                  Add
                </button>
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                  onClick={() => setModal(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Delete Modal */}
        {modal && modal.type === "delete" && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <div className="bg-white text-black p-8 rounded shadow-md flex flex-col items-center">
              <p className="mb-4 text-lg">
                Are you sure you want to delete "{modal.task.name}"?
              </p>
              <div className="flex gap-4">
                <button
                  className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                  onClick={handleDelete}
                >
                  Delete
                </button>
                <button
                  className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                  onClick={() => setModal(null)}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Update Modal */}
        {modal && modal.type === "update" && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
            <form
              className="bg-white text-black p-8 rounded shadow-md flex flex-col gap-4 min-w-[300px]"
              onSubmit={handleUpdateSubmit}
            >
              <p className="text-lg font-bold mb-2">Update Task</p>
              <label className="flex flex-col">
                <span className="mb-1">Task Name</span>
                <input
                  name="name"
                  value={updateForm.name}
                  onChange={handleUpdateChange}
                  className="border rounded px-2 py-1"
                  required
                />
              </label>
              <label className="flex flex-col">
                <span className="mb-1">Time</span>
                <input
                  name="time"
                  value={updateForm.time}
                  onChange={handleUpdateChange}
                  className="border rounded px-2 py-1"
                  required
                />
              </label>
              <label className="flex flex-col">
                <span className="mb-1">Date</span>
                <input
                  name="date"
                  value={updateForm.date}
                  onChange={handleUpdateChange}
                  className="border rounded px-2 py-1"
                  required
                />
              </label>
              <label className="flex flex-col">
                <span className="mb-1">Place</span>
                <input
                  name="place"
                  value={updateForm.place}
                  onChange={handleUpdateChange}
                  className="border rounded px-2 py-1"
                  required
                />
              </label>
              <label className="flex flex-col">
                <span className="mb-1">Assigned</span>
                <input
                  name="assigned"
                  value={updateForm.assigned}
                  onChange={handleUpdateChange}
                  className="border rounded px-2 py-1"
                  required
                />
              </label>
              <div className="flex gap-4 mt-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Update
                </button>
                <button
                  type="button"
                  className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
                  onClick={() => setModal(null)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}