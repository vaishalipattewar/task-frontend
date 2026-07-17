import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import TaskCard from '../components/TaskCard';

const Dashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_BASE_URL}/api/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(res.data.data);
    } catch (err) {
      console.error('Failed fetching tasks database resource');
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const summaryCards = [
    { label: 'Total Tasks', value: tasks.length, classes: 'bg-light' },
    { label: 'Pending', value: tasks.filter((task) => task.status === 'Pending').length, classes: 'bg-primary-subtle' },
    { label: 'Completed', value: tasks.filter((task) => task.status === 'Completed').length, classes: 'bg-success-subtle' }
  ];

  const filteredTasks = tasks.filter((task) => {
    if (filterStatus === 'All') return true;
    return task.status === filterStatus;
  });

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to drop this task?')) {
      try {
        await axios.delete(`${API_BASE_URL}/api/tasks/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchTasks();
      } catch (err) {
        alert('Action unauthorized or error caught');
      }
    }
  };

  return (
    <div className="container py-4" style={{ maxWidth: '900px' }}>
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center mb-4 gap-2">
        <div>
          <h2 className="fw-bold mb-1">Task Control Center Dashboard</h2>
          <p className="text-muted mb-0">Monitor progress, balance workload, and review task health at a glance.</p>
        </div>
        <button onClick={() => navigate('/task/new')} className="btn btn-success" style={{ minWidth: '140px' }}>
          + Add Task
        </button>
      </div>

      <div className="row g-3 mb-4">
        {summaryCards.map((card) => (
          <div key={card.label} className="col-12 col-md-6 col-lg-4">
            <div className={`card shadow-sm rounded-3 border-0 ${card.classes}`}>
              <div className="card-body">
                <p className="text-muted mb-1">{card.label}</p>
                <h3 className="fw-bold mb-0">{card.value}</h3>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-4 p-3 border rounded-3 bg-white shadow-sm">
        <div>
          <h5 className="mb-1">Task status focus</h5>
          <p className="text-muted mb-0">Switch between workstreams to inspect the current queue.</p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {['All', 'Pending', 'In Progress', 'Completed'].map((status) => (
            <button
              key={status}
              type="button"
              className={`btn btn-sm ${filterStatus === status ? 'btn-primary' : 'btn-outline-secondary'}`}
              onClick={() => setFilterStatus(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div>
        {filteredTasks.length === 0 ? (
          <p className="text-muted">No active workspace records matched.</p>
        ) : (
          filteredTasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onDelete={handleDelete}
              onEdit={(t) => navigate(`/task/edit/${t._id}`, { state: { task: t } })}
            />
          ))
        )}
      </div>
    </div>
  );
};
export default Dashboard;
