(function () {
  'use strict';

  var SERVICES = [
    { id: 'basic-walk', name: 'Basic Walk', duration: '30 MINUTES', description: 'A relaxed neighbourhood stroll with plenty of time for sniffing and exploring.', price: '$20', icon: '↗' },
    { id: 'extended-walk', name: 'Extended Walk', duration: '60 MINUTES', description: 'A longer adventure for curious pups with energy to burn and places to discover.', price: '$35', icon: '✳' },
    { id: 'puppy-visit', name: 'Puppy Visit', duration: '20 MINUTES', description: 'A friendly check-in for little paws, including a potty break and playtime.', price: '$15', icon: '♡' }
  ];

  var ANALYTICS_MESSAGE = '[Analytics] User interacted with Static Landing Page';
  var appState = { lastSubmission: null, services: SERVICES.slice() };

  function sanitizeInput(value) {
    if (typeof value !== 'string') return '';
    // Keep user text as text; strip markup delimiters and control characters before storing.
    return value.replace(/[<>]/g, '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
  }

  function renderServices(services, container) {
    if (!container) return;
    container.replaceChildren();

    if (!Array.isArray(services) || services.length === 0) {
      var empty = document.createElement('li');
      empty.className = 'empty-state';
      empty.textContent = 'No data found. Try another search.';
      container.appendChild(empty);
      return;
    }

    services.forEach(function (service) {
      var li = document.createElement('li');
      li.className = 'service-card';

      var top = document.createElement('div');
      top.className = 'service-card-top';
      var icon = document.createElement('span');
      icon.className = 'service-icon';
      icon.setAttribute('aria-hidden', 'true');
      icon.textContent = service.icon;
      var duration = document.createElement('span');
      duration.className = 'service-duration';
      duration.textContent = service.duration;
      top.append(icon, duration);

      var heading = document.createElement('h3');
      heading.textContent = service.name;
      var description = document.createElement('p');
      description.textContent = service.description;

      var bottom = document.createElement('div');
      bottom.className = 'service-card-bottom';
      var price = document.createElement('span');
      price.className = 'price';
      price.textContent = service.price;
      var book = document.createElement('a');
      book.className = 'service-book';
      book.href = '#booking';
      book.textContent = 'Choose this walk ↗';
      book.addEventListener('click', function () {
        var select = document.getElementById('service');
        if (select) select.value = service.id;
        console.log(ANALYTICS_MESSAGE);
      });
      bottom.append(price, book);
      li.append(top, heading, description, bottom);
      container.appendChild(li);
    });
  }

  function updateServiceSearch() {
    var search = document.getElementById('service-search');
    var list = document.querySelector('[data-testid="services-list"]');
    var count = document.getElementById('service-count');
    var term = search ? sanitizeInput(search.value).toLowerCase() : '';
    var filtered = appState.services.filter(function (service) {
      return [service.name, service.description, service.duration].join(' ').toLowerCase().includes(term);
    });
    renderServices(filtered, list);
    if (count) count.textContent = filtered.length + (filtered.length === 1 ? ' service available' : ' services available');
  }

  function showLoading() {
    var indicator = document.querySelector('[data-testid="loading-indicator"]');
    if (indicator) indicator.removeAttribute('hidden');
  }

  function hideLoading() {
    var indicator = document.querySelector('[data-testid="loading-indicator"]');
    if (indicator) indicator.setAttribute('hidden', '');
  }

  function setFieldError(field, message) {
    if (!field) return;
    field.classList.add('error');
    field.setAttribute('aria-invalid', 'true');
    var errorEl = document.getElementById(field.id + '-error');
    if (errorEl) errorEl.textContent = message;
  }

  function clearFieldError(field) {
    if (!field) return;
    field.classList.remove('error');
    field.removeAttribute('aria-invalid');
    var errorEl = document.getElementById(field.id + '-error');
    if (errorEl) errorEl.textContent = '';
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validateForm(form) {
    var nameField = form.querySelector('#name');
    var emailField = form.querySelector('#email');
    var serviceField = form.querySelector('#service');
    var dateField = form.querySelector('#date');
    [nameField, emailField, serviceField, dateField].forEach(clearFieldError);

    var valid = true;
    if (!sanitizeInput(nameField.value)) {
      setFieldError(nameField, 'Please enter your full name.');
      valid = false;
    } else if (sanitizeInput(nameField.value).length < 2) {
      setFieldError(nameField, 'Please enter at least 2 characters.');
      valid = false;
    }

    if (!sanitizeInput(emailField.value)) {
      setFieldError(emailField, 'Please enter your email address.');
      valid = false;
    } else if (!isValidEmail(sanitizeInput(emailField.value))) {
      setFieldError(emailField, 'Please enter a valid email address.');
      valid = false;
    }

    if (!serviceField.value) {
      setFieldError(serviceField, 'Please choose a walking service.');
      valid = false;
    }

    if (!dateField.value) {
      setFieldError(dateField, 'Please choose a preferred date.');
      valid = false;
    } else {
      var chosenDate = new Date(dateField.value + 'T00:00:00');
      var today = new Date();
      today.setHours(0, 0, 0, 0);
      if (Number.isNaN(chosenDate.getTime()) || chosenDate < today) {
        setFieldError(dateField, 'Please choose today or a future date.');
        valid = false;
      }
    }

    if (!valid) {
      var firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (firstInvalid) firstInvalid.focus();
    }
    return valid;
  }

  function handleSubmit(event) {
    event.preventDefault();
    var form = event.currentTarget;
    var status = document.getElementById('form-status');
    var submitButton = form.querySelector('button[type="submit"]');

    if (status) {
      status.textContent = '';
      status.classList.remove('success');
    }
    if (!validateForm(form)) return;

    var nameField = form.querySelector('#name');
    var emailField = form.querySelector('#email');
    var serviceField = form.querySelector('#service');
    var dateField = form.querySelector('#date');

    appState.lastSubmission = {
      name: sanitizeInput(nameField.value),
      email: sanitizeInput(emailField.value),
      service: sanitizeInput(serviceField.value),
      date: sanitizeInput(dateField.value)
    };

    showLoading();
    if (submitButton) submitButton.disabled = true;
    console.log(ANALYTICS_MESSAGE);

    // Simulated request: this static demo does not send data to a server.
    window.setTimeout(function () {
      hideLoading();
      if (submitButton) submitButton.disabled = false;
      if (status) {
        status.textContent = 'Thanks, ' + appState.lastSubmission.name + '! Your walk request is ready. PawPal will be in touch to confirm the details.';
        status.classList.add('success');
      }
      form.reset();
    }, 650);
  }

  function init() {
  
  
    var list = document.querySelector('[data-testid="services-list"]');
    renderServices(appState.services, list);

    var search = document.getElementById('service-search');
    if (search) search.addEventListener('input', updateServiceSearch);

    var form = document.getElementById('booking-form');
    if (form) {
      form.addEventListener('submit', handleSubmit);
      ['name', 'email', 'service', 'date'].forEach(function (id) {
        var field = document.getElementById(id);
        if (field) {
          field.addEventListener('input', function () { clearFieldError(field); });
          field.addEventListener('change', function () { clearFieldError(field); });
        }
      });
      
      
    }

    var dateField = document.getElementById('date');
    if (dateField) {
      var today = new Date();
      var localDate = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
      dateField.min = localDate;
    }
    
     var initialStatus = document.getElementById('form-status');

if (initialStatus) {
    initialStatus.textContent = '';
    initialStatus.classList.remove('success');
}

    
  }

  // Exposed for the existing acceptance tests.
  window.renderServices = renderServices;
  window.showLoading = showLoading;
  window.hideLoading = hideLoading;
  window.__appState = appState;

  init();
}());
