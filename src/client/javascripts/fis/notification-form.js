import { sendJson } from '../send-json.js'
import { isFisReference } from './fis-reference.js'
import {
  describeNotificationMessage,
  notificationBody
} from './notification-request.js'

// The IUU notification form. "Use next ID" asks the simulator for the reference after its largest. A
// reference not in the FIS format, GBN-FIS-YY-XXXXXX, brings up a notice, but is sent all the same, so
// error scenarios can be tested.
// Sending posts the IUU check outcome, or null for None, as JSON to the reference's URL, then opens the notification. On
// refusal it shows the simulator's message instead: a reference that exists already, say (409). The
// panel `data-preview` names shows the message the simulator will publish to BTMS, and follows every
// change to the form.
export class NotificationForm {
  constructor(form) {
    this.form = form
    this.error = document.getElementById(form.dataset.error)
    this.preview = document.getElementById(form.dataset.preview)
    this.referenceNotice = form.querySelector('[data-reference-notice]')

    form.addEventListener('input', () => this.showMessage())
    form.addEventListener('change', () => this.showMessage())
    this.showMessage()

    form
      .querySelector('[data-next-id]')
      ?.addEventListener('click', ({ currentTarget }) =>
        this.useNextId(currentTarget)
      )

    form.addEventListener('submit', (event) => {
      event.preventDefault()
      this.send()
    })
  }

  async useNextId(button) {
    button.disabled = true
    this.error.hidden = true
    try {
      const { nextId } = await sendJson(button.dataset.nextId, 'GET')
      this.form.elements.reference.value = nextId
      this.showMessage()
    } catch (failure) {
      this.showError(failure)
    } finally {
      button.disabled = false
    }
  }

  async send() {
    const button = this.form.querySelector('button[type="submit"]')
    const values = Object.fromEntries(new FormData(this.form))
    const reference = values.reference.trim()
    const path = (template) =>
      template.replace('{reference}', encodeURIComponent(reference))

    if (!reference) {
      this.showError(new Error('Enter an IUU reference, or use the next ID.'))
      return
    }

    button.disabled = true
    this.error.hidden = true
    try {
      await sendJson(
        path(this.form.dataset.action),
        this.form.dataset.method,
        notificationBody(values)
      )
      window.location.assign(path(this.form.dataset.done))
    } catch (failure) {
      this.showError(failure)
      button.disabled = false
    }
  }

  showMessage() {
    const values = Object.fromEntries(new FormData(this.form))
    this.preview.textContent = describeNotificationMessage(values)
    this.showReferenceNotice(values.reference?.trim())
  }

  // Only once something is entered: a blank reference is asked for when sending.
  showReferenceNotice(reference) {
    if (this.referenceNotice) {
      this.referenceNotice.hidden = !reference || isFisReference(reference)
    }
  }

  showError(failure) {
    this.error.querySelector('[data-notification-error-detail]').textContent =
      failure.message
    this.error.hidden = false
  }
}
