const form = document.getElementById("restart-form");
const formSection = document.getElementById("request-section");
const confirmation = document.getElementById("confirmation");
const feedback = document.getElementById("feedback");
const resetBtn = document.getElementById("reset-btn");
const categoryField = document.getElementById("category");
const goalField = document.getElementById("goal");
const nameField = document.getElementById("fullname");
const emailField = document.getElementById("email");
const dateField = document.getElementById("startdate");
const commitmentGroup = form.querySelector(".commitment");
const commitmentRadios = form.querySelectorAll('input[name="commitment"]');

const trackedFields = [categoryField, goalField, nameField, emailField, dateField];

const MIN_GOAL_LENGTH = 10;
const EMPTY_MESSAGE = "Fill this in before you submit.";

function getTodayString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(dateString) {
  const [year, month, day] = dateString.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });
}

function removeFieldError(field) {
  field.classList.remove("invalid");
  field.removeAttribute("aria-invalid");
  const existing = document.getElementById(`${field.id}-error`);
  if (existing) {
    existing.remove();
  }
}

function clearFeedback() {
  feedback.className = "feedback";
  feedback.textContent = "";
  trackedFields.forEach(removeFieldError);
  const commitmentError = document.getElementById("commitment-error");
  if (commitmentError) {
    commitmentError.remove();
  }
}

function addFieldError(error) {
  const message = document.createElement("p");
  message.className = "field-error";
  message.textContent = error.message;

  if (error.isGroup) {
    message.id = "commitment-error";
    commitmentGroup.appendChild(message);
    return;
  }

  message.id = `${error.field.id}-error`;
  error.field.classList.add("invalid");
  error.field.setAttribute("aria-invalid", "true");
  error.field.closest(".field").appendChild(message);
}

function showErrors(errors) {
  errors.forEach(addFieldError);

  feedback.className = "feedback error";
  feedback.textContent = errors.length === 1
    ? "Please fix the highlighted field before you submit."
    : `Please fix the ${errors.length} highlighted fields before you submit.`;

  const first = errors[0].field;
  first.focus({ preventScroll: true });
  first.scrollIntoView({ behavior: "smooth", block: "center" });
}

function validate(values) {
  const errors = [];
  const today = getTodayString();
  const firstRadio = commitmentRadios[0];

  if (!values.category) {
    errors.push({ field: categoryField, message: EMPTY_MESSAGE });
  }

  if (!values.goal) {
    errors.push({ field: goalField, message: EMPTY_MESSAGE });
  } else if (values.goal.length < MIN_GOAL_LENGTH) {
    errors.push({
      field: goalField,
      message: `Your main goal needs at least ${MIN_GOAL_LENGTH} characters. You have ${values.goal.length} so far, so add a little more detail.`
    });
  }

  if (!values.name) {
    errors.push({ field: nameField, message: EMPTY_MESSAGE });
  }

  if (!values.email) {
    errors.push({ field: emailField, message: EMPTY_MESSAGE });
  } else if (!emailField.checkValidity()) {
    errors.push({ field: emailField, message: "Enter a valid email address, like juan@example.com." });
  }

  if (!values.date) {
    errors.push({ field: dateField, message: EMPTY_MESSAGE });
  } else if (values.date < today) {
    errors.push({
      field: dateField,
      message: "Your starting date can't be in the past. Pick today or a later date."
    });
  }

  if (!values.commitment) {
    errors.push({ field: firstRadio, isGroup: true, message: "Pick a commitment level before you submit." });
  }

  return errors;
}

function showConfirmation(values) {
  document.getElementById("confirm-name").textContent = values.name;
  document.getElementById("confirm-category").textContent = values.category;
  document.getElementById("confirm-goal").textContent = values.goal;
  document.getElementById("confirm-date").textContent = formatDate(values.date);
  document.getElementById("confirm-commitment").textContent = values.commitment;

  formSection.hidden = true;
  confirmation.hidden = false;
  confirmation.scrollIntoView({ behavior: "smooth", block: "start" });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const checkedCommitment = form.querySelector('input[name="commitment"]:checked');

  const values = {
    category: categoryField.value,
    goal: goalField.value.trim(),
    name: nameField.value.trim(),
    email: emailField.value.trim(),
    date: dateField.value,
    commitment: checkedCommitment ? checkedCommitment.value : ""
  };

  clearFeedback();

  const errors = validate(values);

  if (errors.length > 0) {
    showErrors(errors);
    return;
  }

  showConfirmation(values);
});

trackedFields.forEach((field) => {
  field.addEventListener("input", () => removeFieldError(field));
  field.addEventListener("change", () => removeFieldError(field));
});

commitmentRadios.forEach((radio) => {
  radio.addEventListener("change", () => {
    const commitmentError = document.getElementById("commitment-error");
    if (commitmentError) {
      commitmentError.remove();
    }
  });
});

resetBtn.addEventListener("click", () => {
  form.reset();
  clearFeedback();
  confirmation.hidden = true;
  formSection.hidden = false;
  formSection.scrollIntoView({ behavior: "smooth", block: "start" });
  categoryField.focus({ preventScroll: true });
});