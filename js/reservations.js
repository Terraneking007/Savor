/* Local-only form foundation. Nothing is sent, logged, stored or booked.
   No external action, WhatsApp destination or real phone link is configured. */
(() => {
  "use strict";
  const ready = window.Savor?.ready;
  if (!ready) return;
  const byId = (id) => document.getElementById(id);

  function localDate() {
    // Reservation calendar follows the fictional restaurant's timezone.
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const get = (type) => parts.find((part) => part.type === type).value;
    return get("year") + "-" + get("month") + "-" + get("day");
  }

  function clearError(field) {
    field.removeAttribute("aria-invalid");
    const error = byId(field.id + "-error");
    if (error) error.remove();
    const existing = (field.getAttribute("aria-describedby") || "").split(/\s+/)
      .filter((id) => id && id !== field.id + "-error");
    if (existing.length) field.setAttribute("aria-describedby", existing.join(" "));
    else field.removeAttribute("aria-describedby");
  }

  function showError(field, message) {
    clearError(field);
    const error = document.createElement("span");
    error.id = field.id + "-error";
    error.className = "field-error";
    error.textContent = message;
    field.setAttribute("aria-invalid", "true");
    field.setAttribute("aria-describedby", [field.getAttribute("aria-describedby"), error.id].filter(Boolean).join(" "));
    field.parentElement.append(error);
  }

  function fieldMessage(field) {
    if (field.required && !field.value.trim()) return "Please complete this field.";
    if (field.validity.typeMismatch) return "Enter a valid email address.";
    if (field.type === "tel" && field.value && !/^[+()\d.\s-]{7,30}$/.test(field.value)) {
      return "Enter a phone number using digits and standard phone punctuation.";
    }
    if (field.type === "tel" && field.value.replace(/\D/g, "").length < 7) return "Enter at least seven digits.";
    if (field.validity.rangeUnderflow) return "Choose today or a future date.";
    if (!field.validity.valid) return field.validationMessage;
    return "";
  }

  function validateReservation(form, errors) {
    const date = byId("guest-date");
    const time = byId("guest-time");
    const event = byId("guest-event");
    if (!date.value || errors.has(date)) return;
    const [year, month, day] = date.value.split("-").map(Number);
    const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
    if (weekday === 1 || weekday === 2) {
      errors.set(date, "The sample restaurant is closed on Mondays and Tuesdays.");
      return;
    }
    if (time.value && !errors.has(time)) {
      const [hourString, period] = time.value.split(" ");
      let hour = Number(hourString.split(":")[0]) % 12;
      if (period === "PM") hour += 12;
      const earliest = weekday === 0 ? 12 : 17;
      const latest = weekday === 0 ? 21 : weekday === 3 ? 22 : 23;
      if (hour < earliest || hour > latest) errors.set(time, "Select a time within the sample opening hours for that day.");
    }
    const eventDays = { "Caribbean Soul Thursdays": 4, "SAVOR After Dark": 5, "Velvet & Gold Saturdays": 6 };
    if (event.value && eventDays[event.value] !== weekday) {
      errors.set(date, "Choose a date matching the selected recurring entertainment event.");
    }
  }

  function initDemoForms() {
    document.querySelectorAll("[data-demo-form]").forEach((form) => {
      const fieldset = form.querySelector("[data-form-fields]");
      const result = form.querySelector("[data-form-result]");
      if (!fieldset || !result) return;
      const fields = [...fieldset.querySelectorAll("input, select, textarea")];
      const isReservation = form.id === "reservation-form";
      const date = isReservation ? byId("guest-date") : null;
      if (date) date.min = localDate();

      form.addEventListener("submit", (event) => {
        event.preventDefault();
        result.hidden = true;
        result.textContent = "";
        if (date) date.min = localDate();
        const errors = new Map();
        fields.forEach((field) => {
          clearError(field);
          const message = fieldMessage(field);
          if (message) errors.set(field, message);
        });
        if (isReservation) validateReservation(form, errors);
        if (errors.size) {
          errors.forEach((message, field) => showError(field, message));
          fields.find((field) => errors.has(field))?.focus();
          return;
        }
        if (isReservation) {
          // Keep confirmation minimal: do not echo contact details or dietary notes.
          const eventName = byId("guest-event").value;
          result.textContent = "Demonstration only — request preview ready.\n" +
            byId("guest-party").value + " guest(s) · " + date.value + " · " +
            byId("guest-time").value + (eventName ? "\nExperience: " + eventName : "") +
            "\nNothing was sent and no booking was created. WhatsApp preview integration is planned for the reservation stage.";
        } else {
          result.textContent = "Demonstration only — " + byId("inquiry-type").value +
            " inquiry preview ready. No information was sent and no event was booked.";
        }
        result.hidden = false;
      });

      form.addEventListener("input", (event) => {
        if (fields.includes(event.target)) {
          clearError(event.target);
          result.hidden = true;
          result.textContent = "";
        }
      });
      // Install preventDefault and validation first, then enable the fieldset.
      form.noValidate = true;
      fieldset.disabled = false;
    });
  }

  function initExperienceLinks() {
    document.querySelectorAll("[data-event], [data-inquiry]").forEach((link) => {
      link.addEventListener("click", () => {
        const event = link.dataset.event;
        const type = link.dataset.inquiry;
        if (event) {
          byId("guest-event").value = event;
          byId("guest-event").dispatchEvent(new Event("input", { bubbles: true }));
        }
        if (type) {
          byId("inquiry-type").value = type;
          byId("inquiry-type").dispatchEvent(new Event("input", { bubbles: true }));
        }
      });
    });
  }

  ready(() => {
    initDemoForms();
    initExperienceLinks();
  });
})();
