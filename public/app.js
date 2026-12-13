(function () {
  "use strict";

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  var form = document.getElementById("velora-form");
  if (!form) return;

  // Use our own accessible messages instead of the browser's native bubbles.
  form.setAttribute("novalidate", "");

  var MAX_BYTES = 7.5 * 1024 * 1024; // Netlify Forms caps the whole request at 8 MB.
  var HANDLE_RE = /^[A-Za-z0-9._-]{1,60}$/;
  var PHONE_RE = /^\+?[0-9 ()-]{7,20}$/;
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var $ = function (id) { return document.getElementById(id); };
  var mediaInput = $("media");
  var mediaConsentWrap = $("media-consent-wrap");
  var mediaConsent = $("media_consent");
  var preview = $("media-preview");
  var status = $("form-status");
  var submitBtn = $("submit-btn");

  function setError(id, msg) {
    var input = $(id);
    var el = $(id + "-error");
    if (el) el.textContent = msg || "";
    if (input) {
      if (msg) input.setAttribute("aria-invalid", "true");
      else input.removeAttribute("aria-invalid");
    }
    return !msg;
  }

  function formatSize(bytes) {
    return bytes > 1024 * 1024 ? (bytes / 1024 / 1024).toFixed(1) + " MB" : Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  // Strip a leading "@" and surrounding spaces from handles as the user leaves the field.
  Array.prototype.forEach.call(form.querySelectorAll("[data-handle]"), function (input) {
    input.addEventListener("blur", function () {
      input.value = input.value.trim().replace(/^@+/, "");
    });
  });

  mediaInput.addEventListener("change", function () {
    var file = mediaInput.files && mediaInput.files[0];
    setError("media", "");
    if (file) {
      preview.textContent = "Selected: " + file.name + " (" + formatSize(file.size) + ")";
      mediaConsentWrap.hidden = false;
      mediaConsent.required = true;
    } else {
      preview.textContent = "";
      mediaConsentWrap.hidden = true;
      mediaConsent.required = false;
      mediaConsent.checked = false;
      setError("media_consent", "");
    }
  });

  function validate() {
    var ok = true;
    var name = $("display_name").value.trim();
    if (name.length < 2) ok = setError("display_name", "Please enter a display name of at least 2 characters.") && ok;
    else setError("display_name", "");

    var email = $("email").value.trim();
    if (email && !EMAIL_RE.test(email)) ok = setError("email", "That email doesn't look quite right — or leave it blank.") && ok;
    else setError("email", "");

    var anyContact = false;
    ["instagram", "facebook", "tiktok", "snapchat"].forEach(function (id) {
      var input = $(id);
      input.value = input.value.trim().replace(/^@+/, "");
      if (!input.value) { setError(id, ""); return; }
      anyContact = true;
      if (!HANDLE_RE.test(input.value)) ok = setError(id, "Use letters, numbers, dots, dashes or underscores only — just the username.") && ok;
      else setError(id, "");
    });

    var phone = $("whatsapp").value.trim();
    if (phone) {
      anyContact = true;
      if (!PHONE_RE.test(phone) || phone.replace(/\D/g, "").length < 7) ok = setError("whatsapp", "Please enter a phone number with country code, e.g. +1 555 123 4567.") && ok;
      else setError("whatsapp", "");
    } else setError("whatsapp", "");

    $("handles-error").textContent = anyContact ? "" : "Please share at least one social handle or a WhatsApp number.";
    if (!anyContact) ok = false;

    var file = mediaInput.files && mediaInput.files[0];
    if (file) {
      var type = file.type || "";
      var looksMedia = type.indexOf("image/") === 0 || type.indexOf("video/") === 0 || /\.(heic|heif|mov|mp4|m4v|webm|jpe?g|png|webp|gif)$/i.test(file.name);
      if (!looksMedia) ok = setError("media", "Please choose a photo or video file.") && ok;
      else if (file.size > MAX_BYTES) ok = setError("media", "That file is " + formatSize(file.size) + ". Please choose one under 7.5 MB.") && ok;
      else setError("media", "");

      if (!mediaConsent.checked) ok = setError("media_consent", "Please confirm the media statement, or remove the file.") && ok;
      else setError("media_consent", "");
    }

    if (!$("consent").checked) ok = setError("consent", "Please confirm you agree to share this with the site owner.") && ok;
    else setError("consent", "");

    if (!$("no_credentials").checked) ok = setError("no_credentials", "Please confirm you haven't included any passwords or codes.") && ok;
    else setError("no_credentials", "");

    return ok;
  }

  function focusFirstError() {
    var first = form.querySelector('[aria-invalid="true"]');
    if (!first && $("handles-error").textContent) first = $("instagram");
    if (first) first.focus();
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    status.classList.remove("is-error");

    if (!validate()) {
      status.textContent = "Please review the highlighted fields.";
      status.classList.add("is-error");
      focusFirstError();
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    status.textContent = "Sending your submission securely…";

    // Multipart body so the optional upload is included. No Content-Type header: the browser sets the boundary.
    fetch("/", { method: "POST", body: new FormData(form) })
      .then(function (res) {
        if (!res.ok) throw new Error("Status " + res.status);
        window.location.assign("/success");
      })
      .catch(function () {
        submitBtn.disabled = false;
        submitBtn.textContent = "Send my submission";
        status.textContent = "Something went wrong sending your submission. Please check your connection and try again.";
        status.classList.add("is-error");
      });
  });
})();
