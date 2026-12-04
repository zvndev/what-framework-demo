import { signal, computed } from 'what-framework';

export function Forms() {
  const name = signal('');
  const email = signal('');
  const emailMismatch = signal(false);
  const role = signal('developer');
  const agree = signal(false);
  const attempted = signal(false);
  const submitted = signal(null);
  const minNameLength = 2;

  const errors = computed(() => {
    const e = {};
    if ((attempted() || name()) && name().trim().length < minNameLength) {
      e.name = `Name must be at least ${minNameLength} characters`;
    }
    if ((attempted() && !email()) || emailMismatch()) e.email = 'Enter a valid email';
    if (!agree() && (attempted() || name() || email())) e.agree = 'You must agree to the terms';
    return e;
  });

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    attempted(true);
    const firstInvalid = Object.keys(errors())[0];
    if (firstInvalid) {
      requestAnimationFrame(() => form.elements.namedItem(firstInvalid)?.focus());
      return;
    }
    submitted({ name: name(), email: email(), role: role() });
    attempted(false);
    name('');
    email('');
    emailMismatch(false);
    role('developer');
    agree(false);
    form.reset();
  }

  // Dynamic fields demo
  const fields = signal([{ id: 1, value: '' }]);
  let fieldId = 2;

  function focusField(id) {
    requestAnimationFrame(() => document.getElementById(`dynamic-field-${id}`)?.focus());
  }

  function addField() {
    const field = { id: fieldId++, value: '' };
    fields([...fields(), field]);
    focusField(field.id);
  }

  function removeField(id, event) {
    const row = event.currentTarget.closest('.field-row');
    const recoverFocus = row.contains(document.activeElement);
    const previous = fields();
    const index = previous.findIndex(field => field.id === id);
    const remaining = previous.filter(field => field.id !== id);
    if (!remaining.length) remaining.push({ id: fieldId++, value: '' });
    fields(remaining);
    if (recoverFocus) focusField(remaining[Math.min(index, remaining.length - 1)].id);
  }

  function updateField(id, value) {
    fields(fields().map(f => f.id === id ? { ...f, value } : f));
  }

  return (
    <div class="page">
      <h1>Forms</h1>
      <p class="subtitle">Controlled inputs, validation, dynamic fields — all signal-driven</p>

      <div class="card">
        <h2>Registration Form</h2>
        <p>Real-time validation with computed signals. No form library needed.</p>

        <form onsubmit={handleSubmit} oninput={() => submitted(null)} class="form" novalidate>
          <div class="form-group">
            <label for="registration-name">Name</label>
            <input
              id="registration-name"
              name="name"
              type="text"
              class="input"
              placeholder="Your name"
              required
              aria-invalid={errors().name ? 'true' : undefined}
              aria-describedby={errors().name ? 'registration-name-error' : undefined}
              oninput={(e) => name(e.target.value)}
            />
            {errors().name ? <span id="registration-name-error" class="field-error">{errors().name}</span> : null}
          </div>

          <div class="form-group">
            <label for="registration-email">Email</label>
            <input
              id="registration-email"
              name="email"
              type="email"
              class="input"
              placeholder="you@example.com"
              required
              aria-invalid={errors().email ? 'true' : undefined}
              aria-describedby={errors().email ? 'registration-email-error' : undefined}
              oninput={(e) => {
                email(e.target.value);
                emailMismatch(e.target.validity.typeMismatch);
              }}
            />
            {errors().email ? <span id="registration-email-error" class="field-error">{errors().email}</span> : null}
          </div>

          <div class="form-group">
            <label for="registration-role">Role</label>
            <select id="registration-role" class="input" onchange={(e) => role(e.target.value)}>
              <option value="developer">Developer</option>
              <option value="designer">Designer</option>
              <option value="manager">Manager</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div class="form-group">
            <label class="checkbox-label">
              <input
                type="checkbox"
                name="agree"
                required
                aria-invalid={errors().agree ? 'true' : undefined}
                aria-describedby={errors().agree ? 'registration-agree-error' : undefined}
                onchange={(e) => agree(e.target.checked)}
              />
              I agree to the terms
            </label>
            {errors().agree ? <span id="registration-agree-error" class="field-error">{errors().agree}</span> : null}
          </div>

          <button type="submit" class="btn btn-primary">Submit</button>
        </form>

        <div class="visually-hidden" role="status" aria-atomic="true">
          {submitted() ? 'Registration submitted successfully.' : ''}
        </div>
        {submitted() ? (
          <div class="success-message">
            {`Submitted: ${JSON.stringify(submitted())}`}
          </div>
        ) : null}
      </div>

      <div class="card">
        <h2>Dynamic Fields</h2>
        <p>Add and remove form fields dynamically. Each field is tracked by signal.</p>

        <div class="dynamic-fields">
          {fields().map(field => (
            <div class="field-row" key={field.id}>
              <input
                id={`dynamic-field-${field.id}`}
                type="text"
                class="input"
                placeholder={`Field #${field.id}`}
                aria-label={`Field #${field.id}`}
                oninput={(e) => updateField(field.id, e.target.value)}
              />
              <button
                type="button"
                class="btn-icon"
                onclick={(e) => removeField(field.id, e)}
                title={`Remove field #${field.id}`}
                aria-label={`Remove field #${field.id}`}
              >
                x
              </button>
            </div>
          ))}
        </div>

        <button class="btn" onclick={addField}>+ Add Field</button>

        <pre class="code-output">
          {JSON.stringify(fields().map(f => f.value).filter(Boolean), null, 2)}
        </pre>
      </div>
    </div>
  );
}
