import { useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../services/api.js'

function CreateTask() {
  const navigate = useNavigate()
  const isSubmittingRef = useRef(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('pending')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmittingRef.current) {
      return
    }

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setError('Please enter a task title.')
      return
    }

    isSubmittingRef.current = true
    setIsSubmitting(true)
    setError('')

    try {
      const data = await apiRequest('/api/tasks', {
        method: 'POST',
        body: JSON.stringify({
          title: trimmedTitle,
          description: description.trim(),
          status,
        }),
      })

      if (!data?.task?.id) {
        throw new Error('The task was created, but the server did not return its details.')
      }

      navigate(`/tasks/${data.task.id}`)
    } catch (requestError) {
      setError(requestError.message || 'Unable to create the task. Please try again.')
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <main className="page create-task-page">
      <section className="create-task-card" aria-labelledby="create-task-heading">
        <header className="create-task-header">
          <span className="create-task-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 5v14M5 12h14"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div>
            <p className="create-task-eyebrow">Task workspace</p>
            <h1 id="create-task-heading">Create New Task</h1>
            <p className="create-task-description">
              Add the details below to keep your next task organized.
            </p>
          </div>
        </header>

        <form className="create-task-form" onSubmit={handleSubmit} noValidate>
          <div className="create-task-field">
            <label htmlFor="task-title">Task title</label>
            <input
              id="task-title"
              type="text"
              value={title}
              onChange={(event) => {
                setTitle(event.target.value)
                setError('')
              }}
              placeholder="e.g. Prepare project proposal"
              autoComplete="off"
              aria-invalid={Boolean(error && !title.trim())}
              aria-describedby="task-title-hint"
              required
            />
            <span className="create-task-hint" id="task-title-hint">
              Give your task a short, descriptive name.
            </span>
          </div>

          <div className="create-task-field">
            <label htmlFor="task-description">Description <span>(optional)</span></label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Add notes, details, or the next steps..."
              rows={5}
            />
          </div>

          <div className="create-task-field">
            <label htmlFor="task-status">Status</label>
            <select
              id="task-status"
              value={status}
              onChange={(event) => setStatus(event.target.value)}
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {error && <p className="create-task-error" role="alert">{error}</p>}

          <div className="create-task-actions">
            <button
              className="create-task-cancel"
              type="button"
              onClick={() => navigate('/tasks')}
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              className="create-task-submit"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <>
                  <span className="create-task-spinner" aria-hidden="true" />
                  Creating task...
                </>
              ) : (
                'Create Task'
              )}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default CreateTask
