import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { apiRequest } from '../services/api.js'

const taskStatuses = {
  pending: { label: 'Pending', className: 'pending' },
  in_progress: { label: 'In Progress', className: 'in-progress' },
  completed: { label: 'Completed', className: 'completed' },
}

function Dashboard() {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [retryCount, setRetryCount] = useState(0)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sortOrder, setSortOrder] = useState('newest')

  useEffect(() => {
    let isActive = true
    const controller = new AbortController()

    apiRequest('/api/tasks', { signal: controller.signal })
      .then((data) => {
        if (!Array.isArray(data?.tasks)) {
          throw new Error('The server did not return a task list.')
        }

        if (isActive) {
          setTasks(data.tasks)
        }
      })
      .catch((requestError) => {
        if (isActive) {
          setError(requestError.message || 'Unable to fetch tasks. Please try again.')
        }
      })
      .finally(() => {
        if (isActive) {
          setLoading(false)
        }
      })

    return () => {
      isActive = false
      controller.abort()
    }
  }, [retryCount])

  const stats = tasks.reduce(
    (counts, task) => {
      counts.total += 1
      if (task.status === 'pending') counts.pending += 1
      if (task.status === 'in_progress') counts.inProgress += 1
      if (task.status === 'completed') counts.completed += 1
      return counts
    },
    { total: 0, pending: 0, inProgress: 0, completed: 0 },
  )

  const normalizedSearch = search.trim().toLocaleLowerCase()
  const filteredTasks = tasks
    .filter((task) => (
      (!normalizedSearch || String(task.title ?? '').toLocaleLowerCase().includes(normalizedSearch))
      && (statusFilter === 'all' || task.status === statusFilter)
    ))
    .map((task, index) => ({ task, index }))
    .sort((first, second) => {
      if (sortOrder === 'alphabetical') {
        return String(first.task.title ?? '').localeCompare(String(second.task.title ?? ''))
      }

      const firstDate = Date.parse(first.task.created_at ?? '')
      const secondDate = Date.parse(second.task.created_at ?? '')
      if (Number.isNaN(firstDate) || Number.isNaN(secondDate)) {
        return first.index - second.index
      }

      return sortOrder === 'oldest'
        ? firstDate - secondDate
        : secondDate - firstDate
    })
    .map(({ task }) => task)

  return (
    <main className="page dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="dashboard-eyebrow">Your task workspace</p>
          <h1>Welcome back</h1>
          <p>Keep track of what needs to get done and make progress on your goals.</p>
        </div>
        <Link className="dashboard-create-button" to="/tasks/new">
          <span aria-hidden="true">+</span>
          Create a task
        </Link>
      </header>

      {loading ? (
        <section className="dashboard-state" aria-live="polite">
          <span className="task-details-spinner" aria-hidden="true" />
          <p>Loading your tasks...</p>
        </section>
      ) : error ? (
        <section className="dashboard-state dashboard-error-state" aria-labelledby="dashboard-error-heading">
          <h2 id="dashboard-error-heading">Tasks couldn't be loaded</h2>
          <p role="alert">{error}</p>
          <button
            className="dashboard-primary-button"
            type="button"
            onClick={() => {
              setLoading(true)
              setError('')
              setRetryCount((count) => count + 1)
            }}
          >
            Try again
          </button>
        </section>
      ) : (
        <>
          <section className="dashboard-stats" aria-label="Task statistics">
            <article className="dashboard-stat dashboard-stat-total">
              <div><p>Total Tasks</p><strong>{stats.total}</strong></div>
            </article>
            <article className="dashboard-stat dashboard-stat-pending">
              <div><p>Pending</p><strong>{stats.pending}</strong></div>
            </article>
            <article className="dashboard-stat dashboard-stat-progress">
              <div><p>In Progress</p><strong>{stats.inProgress}</strong></div>
            </article>
            <article className="dashboard-stat dashboard-stat-completed">
              <div><p>Completed</p><strong>{stats.completed}</strong></div>
            </article>
          </section>

          <section className="dashboard-tasks-section" aria-labelledby="dashboard-tasks-heading">
            <div className="dashboard-section-heading">
              <div>
                <h2 id="dashboard-tasks-heading">Your tasks</h2>
                <p>Search, filter, and organize your work.</p>
              </div>
              <span className="dashboard-task-count">
                {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
              </span>
            </div>

            <div className="dashboard-controls">
              <label className="dashboard-search">
                <span className="visually-hidden">Search tasks by title</span>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search tasks..."
                />
              </label>

              <label className="dashboard-select">
                <span className="visually-hidden">Filter tasks by status</span>
                <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                  <option value="all">All Tasks</option>
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                </select>
              </label>

              <label className="dashboard-select">
                <span className="visually-hidden">Sort tasks</span>
                <select value={sortOrder} onChange={(event) => setSortOrder(event.target.value)}>
                  <option value="newest">Newest First</option>
                  <option value="oldest">Oldest First</option>
                  <option value="alphabetical">Alphabetical Order</option>
                </select>
              </label>
            </div>

            {tasks.length === 0 ? (
              <div className="dashboard-empty">
                <h3>No tasks yet</h3>
                <p>Create your first task to start organizing your work.</p>
                <Link className="dashboard-primary-button" to="/tasks/new">Create your first task</Link>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="dashboard-empty" role="status">
                <h3>No matching tasks</h3>
                <p>Try a different title or status filter.</p>
              </div>
            ) : (
              <div className="dashboard-task-grid">
                {filteredTasks.map((task) => {
                  const status = taskStatuses[task.status] || {
                    label: task.status || 'Unknown',
                    className: 'unknown',
                  }

                  return (
                    <article className="dashboard-task-card" key={task.id}>
                      <div className="dashboard-task-card-top">
                        <span className={`task-status-badge task-status-${status.className}`}>
                          {status.label}
                        </span>
                      </div>
                      <h3>{task.title}</h3>
                      <p className="dashboard-task-description">
                        {task.description?.trim() || 'No description provided.'}
                      </p>
                      <div className="dashboard-task-actions">
                        <Link className="dashboard-card-view" to={`/tasks/${task.id}`}>
                          View Details
                        </Link>
                        <Link className="dashboard-card-edit" to={`/tasks/${task.id}/edit`}>
                          Edit Task
                        </Link>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </>
      )}
    </main>
  )
}

export default Dashboard
