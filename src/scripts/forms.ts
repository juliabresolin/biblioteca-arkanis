/*
  Behaviour of the /contribuir and /reportar forms (markup in src/components/forms/):
  - validation on submit, then live: required fields, "one of" groups (text or prints),
    an error summary with links to the fields;
  - screenshot list (PNG/JPG; the limits come from FileDrop's data-max-files and
    data-max-mb), with drag and drop and remove buttons;
  - sending state, then the success panel, or the failure alert keeping everything typed.
  The form posts multipart data to its action (the Cloudflare Worker, worker/index.ts).
*/

declare global {
  interface Window {
    /** Cloudflare Turnstile, loaded by FormArea.astro. */
    turnstile?: { reset: (widget?: string) => void };
  }
}

const FILE_TYPES = ['image/png', 'image/jpeg'];
/** The sending state stays at least this long, so it doesn't just flash. */
const MIN_SENDING_MS = 600;

interface FieldError {
  label: string;
  message: string;
  target: string;
}

const formatSize = (bytes: number) =>
  bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1).replace('.', ',')} MB`
    : `${Math.max(1, Math.round(bytes / 1024))} KB`;

function setupFiles(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input[type="file"]')!;
  const list = container.querySelector<HTMLUListElement>('[data-file-list]')!;
  const drop = container.querySelector<HTMLElement>('[data-drop]')!;
  const error = container.querySelector<HTMLElement>('[data-field-error]')!;
  const maxFiles = Number(container.dataset.maxFiles ?? 5);
  const maxMb = Number(container.dataset.maxMb ?? 10);
  let files: File[] = [];

  function sync() {
    const transfer = new DataTransfer();
    for (const file of files) transfer.items.add(file);
    input.files = transfer.files;

    list.replaceChildren(
      ...files.map((file, i) => {
        const item = document.createElement('li');
        item.className = 'file';
        item.innerHTML =
          '<svg width="20" height="18" viewBox="0 0 10 9" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h10v9H0z" fill="#3B3150"/><path d="M1 1h8v7H1z" fill="#4FA3E0"/><path d="M6 2h2v2H6z" fill="#F2D04B"/><path d="M1 5h3v3H1zM4 6h5v2H4z" fill="#3FD6A8"/></svg>';
        const name = document.createElement('span');
        name.className = 'file-name';
        name.textContent = file.name;
        const size = document.createElement('span');
        size.className = 'file-size';
        size.textContent = formatSize(file.size);
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'file-remove';
        remove.setAttribute('aria-label', `Remover ${file.name}`);
        remove.innerHTML =
          '<svg width="12" height="12" viewBox="0 0 5 5" shape-rendering="crispEdges" aria-hidden="true"><path d="M0 0h1v1H0zM1 1h1v1H1zM2 2h1v1H2zM3 3h1v1H3zM4 4h1v1H4zM4 0h1v1H4zM3 1h1v1H3zM1 3h1v1H1zM0 4h1v1H0z" fill="currentColor"/></svg>';
        remove.addEventListener('click', () => {
          files.splice(i, 1);
          sync();
          input.focus();
          input.dispatchEvent(new Event('change', { bubbles: true }));
        });
        item.append(name, size, remove);
        return item;
      }),
    );
    list.hidden = files.length === 0;
  }

  function add(incoming: File[]) {
    const rejected: string[] = [];
    for (const file of incoming) {
      if (!FILE_TYPES.includes(file.type)) rejected.push(`${file.name} não é PNG nem JPG`);
      else if (file.size > maxMb * 1024 * 1024)
        rejected.push(`${file.name} tem mais de ${maxMb} MB`);
      else if (files.length >= maxFiles)
        rejected.push(`${file.name} passou do limite de ${maxFiles} imagens`);
      else files.push(file);
    }
    error.textContent = rejected.length ? `Não entrou: ${rejected.join('; ')}.` : '';
    error.hidden = rejected.length === 0;
    delete error.dataset.required;
    sync();
  }

  input.addEventListener('change', (event) => {
    // Our own "change" after removing a file has nothing new to add.
    if (!event.isTrusted) return;
    const chosen = Array.from(input.files ?? []).filter((file) => !files.includes(file));
    add(chosen);
  });
  drop.addEventListener('dragover', (event) => {
    event.preventDefault();
    drop.classList.add('is-over');
  });
  drop.addEventListener('dragleave', () => drop.classList.remove('is-over'));
  drop.addEventListener('drop', (event) => {
    event.preventDefault();
    drop.classList.remove('is-over');
    add(Array.from(event.dataTransfer?.files ?? []));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  return {
    count: () => files.length,
    clear: () => {
      files = [];
      error.hidden = true;
      sync();
    },
  };
}

function setupForm(form: HTMLFormElement) {
  const area = form.closest<HTMLElement>('[data-form-area]')!;
  const summary = form.querySelector<HTMLElement>('[data-error-summary]')!;
  const summaryTitle = form.querySelector<HTMLElement>('[data-error-summary-title]')!;
  const summaryList = form.querySelector<HTMLElement>('[data-error-summary-list]')!;
  const failure = form.querySelector<HTMLElement>('[data-form-failure]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const success = area.querySelector<HTMLElement>('[data-form-success]')!;

  const fields = Array.from(form.querySelectorAll<HTMLElement>('[data-field]'));
  const groups = Array.from(form.querySelectorAll<HTMLElement>('[data-one-of]'));
  const fileFields = new Map(
    Array.from(form.querySelectorAll<HTMLElement>('[data-files]')).map((el) => [
      el.dataset.field!,
      setupFiles(el),
    ]),
  );

  let tried = false;
  let sending = false;

  const valueOf = (name: string) => {
    if (fileFields.has(name)) return fileFields.get(name)!.count() > 0 ? 'files' : '';
    const element = form.elements.namedItem(name);
    if (element instanceof RadioNodeList) return element.value;
    if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
      return element.value.trim();
    }
    return '';
  };

  function setFieldError(field: HTMLElement, message: string) {
    field.classList.toggle('has-error', message !== '');
    const error = field.querySelector<HTMLElement>(':scope > [data-field-error]');
    if (error && !field.hasAttribute('data-files')) {
      error.textContent = message;
      error.hidden = message === '';
    } else if (error) {
      // The file field also uses its error line for rejected files: only touch the
      // "required" message.
      if (message) {
        error.textContent = message;
        error.hidden = false;
        error.dataset.required = '';
      } else if (error.hasAttribute('data-required')) {
        error.textContent = '';
        error.hidden = true;
        delete error.dataset.required;
      }
    }
    for (const control of field.querySelectorAll('input:not([type="hidden"]), textarea')) {
      if (control.getAttribute('type') === 'radio' || control.getAttribute('type') === 'file')
        continue;
      control.setAttribute('aria-invalid', String(message !== ''));
    }
  }

  function validate(show: boolean): FieldError[] {
    const errors: FieldError[] = [];
    for (const field of fields) {
      const name = field.dataset.field!;
      const missing = field.hasAttribute('data-required') && valueOf(name) === '';
      const message = missing ? (field.dataset.message ?? 'Preencha este campo.') : '';
      if (show) setFieldError(field, message);
      if (missing) errors.push({ label: field.dataset.label ?? name, message, target: field.id });
    }
    for (const group of groups) {
      const names = (group.dataset.oneOf ?? '').split(' ');
      const missing = names.every((name) => valueOf(name) === '');
      if (show) {
        group.textContent = missing ? (group.dataset.message ?? '') : '';
        group.hidden = !missing;
        for (const name of names) {
          form
            .querySelector(`[data-field="${name}"]`)
            ?.classList.toggle('has-group-error', missing);
        }
      }
      if (missing) {
        errors.push({
          label: group.dataset.label ?? '',
          message: group.dataset.message ?? '',
          target: group.dataset.target ?? '',
        });
      }
    }
    return errors;
  }

  function showSummary(errors: FieldError[]) {
    summary.hidden = errors.length === 0;
    if (errors.length === 0) return;
    summaryTitle.textContent =
      errors.length === 1
        ? 'Falta 1 informação para enviar:'
        : `Faltam ${errors.length} informações para enviar:`;
    summaryList.replaceChildren(
      ...errors.map((error) => {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = `#${error.target}`;
        link.textContent = error.label;
        link.addEventListener('click', (event) => {
          event.preventDefault();
          const target = document.getElementById(error.target);
          target?.scrollIntoView({ block: 'center' });
          target
            ?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea')
            ?.focus({ preventScroll: true });
        });
        item.append(link);
        return item;
      }),
    );
  }

  // After the first attempt, errors update as the reader fixes them.
  const revalidate = () => {
    if (!tried) return;
    const errors = validate(true);
    if (errors.length === 0) summary.hidden = true;
    else if (!summary.hidden) showSummary(errors);
  };
  form.addEventListener('input', revalidate);
  form.addEventListener('change', revalidate);

  function setSending(on: boolean) {
    sending = on;
    submit.setAttribute('aria-busy', String(on));
    submit.setAttribute('aria-disabled', String(on));
  }

  function showSuccess() {
    for (const echo of success.querySelectorAll<HTMLElement>('[data-echo]')) {
      echo.textContent = valueOf(echo.dataset.echo!) || echo.dataset.echoFallback || '';
    }
    for (const part of success.querySelectorAll<HTMLElement>('[data-show-if]')) {
      part.hidden = valueOf(part.dataset.showIf!) === '';
    }
    for (const part of success.querySelectorAll<HTMLElement>('[data-show-if-empty]')) {
      part.hidden = valueOf(part.dataset.showIfEmpty!) !== '';
    }
    form.hidden = true;
    success.hidden = false;
    success.focus();
    success.scrollIntoView({ block: 'nearest' });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (sending) return;
    tried = true;
    failure.hidden = true;
    const errors = validate(true);
    showSummary(errors);
    if (errors.length > 0) {
      summary.focus();
      return;
    }

    setSending(true);
    const started = Date.now();
    let ok = false;
    let reason = 'network';
    try {
      const response = await fetch(form.action, { method: 'POST', body: new FormData(form) });
      ok = response.ok;
      if (response.status === 403) reason = 'turnstile';
      // The answer says why (e.g. {"error":"turnstile","reason":"missing-token"}): keep it for debugging.
      if (!ok) console.warn('Envio recusado:', response.status, await response.text());
    } catch {
      ok = false;
    }
    // A Turnstile token is good for one request only: get a fresh one.
    window.turnstile?.reset();
    const wait = MIN_SENDING_MS - (Date.now() - started);
    if (wait > 0) await new Promise((resolve) => setTimeout(resolve, wait));
    setSending(false);

    if (ok) showSuccess();
    else {
      for (const text of failure.querySelectorAll<HTMLElement>('[data-failure-text]')) {
        text.hidden = text.dataset.failureText !== reason;
      }
      failure.hidden = false;
      failure.scrollIntoView({ block: 'nearest' });
    }
  });

  area.querySelector('[data-form-reset]')?.addEventListener('click', () => {
    form.reset();
    for (const files of fileFields.values()) files.clear();
    tried = false;
    for (const field of fields) setFieldError(field, '');
    for (const group of groups) group.hidden = true;
    form
      .querySelectorAll('.has-group-error')
      .forEach((el) => el.classList.remove('has-group-error'));
    summary.hidden = true;
    failure.hidden = true;
    success.hidden = true;
    form.hidden = false;
    form.querySelector<HTMLElement>('input:not([type="hidden"]), textarea')?.focus();
  });
}

for (const form of document.querySelectorAll<HTMLFormElement>('[data-form]')) setupForm(form);

export {};
