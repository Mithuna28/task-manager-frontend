import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api.js'

const taskStatuses = {
  pending: { label: 'Pending', className: 'pending' },
  in_progress: { label: 'In Progress', className: 'in-progress' },
  completed: { label: 'Completed', className: 'completed' },
}

function formatDate(value) {
  if (!value) {
    return null
  }

  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? null : date.toLocaleString()
}

function TaskDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isValidTaskId = /^[1-9]\d*$/.test(id ?? '')
  const isDeletingRef = useRef(false)
  const [retryCount, setRetryCount] = useState(0)
  const [result, setResult] = useState({ requestKey: '', task: null, error: '' })
  const [isDeleting, setIsDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState('')
  const requestKey = `${id}:${retryCount}`

  useEffect(() => {
    if (!isValidTaskId) {
      return undefined
    }

    let isActive = true
    const controller = new AbortController()

    apiRequest(`/api/tasks/${id}`, { signal: controller.signal })
      .then((data) => {
        if (!data?.task) {
          throw new Error('The server did not return task details.')
        }

        if (isActive) {
          setResult({ requestKey, task: data.task, error: '' })
        }
      })
      .catch((requestError) => {
        if (isActive) {
          setResult({
            requestKey,
            task: null,
            error: requestError.message || 'Unable to load this task. Please try again.',
          })
        }
      })

    return () => {
      isActive = false
      controller.abort()
    }
  }, [id, isValidTaskId, requestKey])

  const isLoading = isValidTaskId && result.requestKey !== requestKey
  const task = isLoading ? null : result.task
  const error = isValidTaskId
    ? isLoading
      ? ''
      : result.error
    : 'This task URL does not contain a valid task ID.'

  if (isLoading) {
    return (
      <main className="page task-details-page">
        <section className="task-details-card task-details-state" aria-live="polite">
          <span className="task-details-spinner" aria-hidden="true" />
          <p>Loading task details...</p>
        </section>
      </main>
    )
  }

  if (error || !task) {
    return (
      <main className="page task-details-page">
        <section className="task-details-card task-details-state" aria-labelledby="task-details-error">
          <h1 id="task-details-error">Unable to load task</h1>
          <p className="task-details-error" role="alert">
            {error || 'No task details were returned.'}
          </p>
          <div className="task-details-actions">
            {isValidTaskId && (
              <button
                className="task-details-button task-details-edit"
                type="button"
                onClick={() => setRetryCount((count) => count + 1)}
              >
                Retry
              </button>
            )}
            <Link className="task-details-button task-details-back" to="/tasks">
              Back to Tasks
            </Link>
          </div>
        </section>
      </main>
    )
  }

  const status = taskStatuses[task.status] || {
    label: task.status || 'Unknown',
    className: 'unknown',
  }
  const createdAt = formatDate(task.created_at)
  const updatedAt = formatDate(task.updated_at)

  async function handleDelete() {
    if (isDeletingRef.current) {
      return
    }

    const confirmed = window.confirm(`Are you sure you want to delete "${task.title}"? This action cannot be undone.`)
    if (!confirmed) {
      return
    }

    isDeletingRef.current = true
    setIsDeleting(true)
    setDeleteError('')

    try {
      await apiRequest(`/api/tasks/${id}`, { method: 'DELETE' })
      navigate('/tasks')
    } catch (requestError) {
      setDeleteError(requestError.message || 'Unable to delete this task. Please try again.')
    } finally {
      isDeletingRef.current = false
      setIsDeleting(false)
    }
  }

  return (
    <main className="page task-details-page">
      <article className="task-details-card" aria-labelledby="task-details-title">
        <header className="task-details-header">
          <span className="task-details-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M7 3.75h7l4 4v12.5H7a2 2 0 0 1-2-2v-12.5a2 2 0 0 1 2-2Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
              />
              <path d="M14 4v4h4M8.5 13h7M8.5 16.5h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </span>
          <div>
            <p className="create-task-eyebrow">Task details</p>
            <h1 id="task-details-title">{task.title}</h1>
            <span className={`task-status-badge task-status-${status.className}`}>
              {status.label}
            </span>
          </div>
        </header>

        <section className="task-details-description" aria-labelledby="task-description-heading">
          <h2 id="task-description-heading">Description</h2>
          <p>{task.description?.trim() || 'No description provided.'}</p>
        </section>

        <dl className="task-details-meta">
          <div>
            <dt>Task ID</dt>
            <dd>{task.id ?? id}</dd>
          </div>
          {createdAt && (
            <div>
              <dt>Created</dt>
              <dd>{createdAt}</dd>
            </div>
          )}
          {updatedAt && (
            <div>
              <dt>Last updated</dt>
              <dd>{updatedAt}</dd>
            </div>
          )}
        </dl>

        {deleteError && (
          <p className="create-task-error" role="alert">
            {deleteError}
          </p>
        )}

        <div className="task-details-actions">
          <Link className="task-details-button task-details-back" to="/tasks">
            Back to Tasks
          </Link>
          <Link className="task-details-button task-details-edit" to={`/tasks/${id}/edit`}>
            Edit Task
          </Link>
          <button
            className="task-details-button task-details-delete"
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting ? (
              <>
                <span className="task-details-delete-spinner" aria-hidden="true" />
                Deleting...
              </>
            ) : (
              'Delete Task'
            )}
          </button>
        </div>
      </article>
    </main>
  )
}

export default TaskDetails
