import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api.js'

const validStatuses = ['pending', 'in_progress', 'completed']

function EditTask() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isValidTaskId = /^[1-9]\d*$/.test(id ?? '')
  const isSubmittingRef = useRef(false)
  const [retryCount, setRetryCount] = useState(0)
  const [result, setResult] = useState({ requestKey: '', task: null, error: '' })
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('pending')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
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
          setTitle(data.task.title ?? '')
          setDescription(data.task.description ?? '')
          setStatus(validStatuses.includes(data.task.status) ? data.task.status : 'pending')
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
  const loadError = isValidTaskId
    ? isLoading
      ? ''
      : result.error
    : 'This task URL does not contain a valid task ID.'

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmittingRef.current) {
      return
    }

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setSubmitError('Please enter a task title.')
      return
    }

    isSubmittingRef.current = true
    setIsSubmitting(true)
    setSubmitError('')

    try {
      await apiRequest(`/api/tasks/${id}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: trimmedTitle,
          description: description.trim(),
          status,
        }),
      })

      navigate(`/tasks/${id}`)
    } catch (requestError) {
      setSubmitError(requestError.message || 'Unable to update the task. Please try again.')
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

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

  if (loadError || !task) {
    return (
      <main className="page task-details-page">
        <section className="task-details-card task-details-state" aria-labelledby="edit-task-error">
          <h1 id="edit-task-error">Unable to load task</h1>
          <p className="task-details-error" role="alert">
            {loadError || 'No task details were returned.'}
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

  return (
    <main className="page create-task-page">
      <section className="create-task-card" aria-labelledby="edit-task-heading">
        <header className="create-task-header">
          <span className="create-task-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="m14.5 5.5 4 4M4 20l4.2-.8L19 8.4a2.1 2.1 0 0 0-3-3L5.2 16.2 4 20Z"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <div>
            <p className="create-task-eyebrow">Task workspace</p>
            <h1 id="edit-task-heading">Edit Task</h1>
            <p className="create-task-description">
              Update the details and status for this task.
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
                setSubmitError('')
              }}
              placeholder="e.g. Prepare project proposal"
              autoComplete="off"
              aria-invalid={Boolean(submitError && !title.trim())}
              aria-describedby="task-title-hint"
              required
            />
            <span className="create-task-hint" id="task-title-hint">
              Give your task a short, descriptive name.
            </span>
          </div>

          <div className="create-task-field">
            <label htmlFor="task-description">Task description <span>(optional)</span></label>
            <textarea
              id="task-description"
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                setSubmitError('')
              }}
              placeholder="Add notes, details, or the next steps..."
              rows={5}
            />
          </div>

          <div className="create-task-field">
            <label htmlFor="task-status">Status</label>
            <select
              id="task-status"
              value={status}
              onChange={(event) => {
                setStatus(event.target.value)
                setSubmitError('')
              }}
            >
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
          </div>

          {submitError && <p className="create-task-error" role="alert">{submitError}</p>}

          <div className="create-task-actions">
            <button
              className="create-task-cancel"
              type="button"
              onClick={() => navigate(`/tasks/${id}`)}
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
                  Saving changes...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </form>
      </section>
    </main>
  )
}

export default EditTask
