class PaymentModal {
  constructor(languageManager) {
    this.lang = languageManager;
    this.overlay = null;
    this.selectedPlan = null;
    this.isSuccess = false;
  }

  createModalStructure() {
    if (document.getElementById('payment-modal-overlay')) {
      this.overlay = document.getElementById('payment-modal-overlay');
      return;
    }

    const overlay = document.createElement('div');
    overlay.id = 'payment-modal-overlay';
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div class="modal-header">
          <h2 class="modal-title" id="modal-title" data-i18n="payment.title">Completar suscripción</h2>
          <button class="modal-close" id="modal-close-btn" aria-label="Close">&times;</button>
        </div>
        <div id="modal-body">
          <!-- Content injected dynamically -->
        </div>
      </div>
    `;
    document.body.appendChild(overlay);
    this.overlay = overlay;

    overlay.querySelector('#modal-close-btn').addEventListener('click', () => this.close());
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) this.close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.overlay.classList.contains('active')) {
        this.close();
      }
    });
  }

  open(planName, price) {
    this.createModalStructure();
    this.selectedPlan = { name: planName, price };
    this.isSuccess = false;
    this.renderForm();
    this.overlay.classList.add('active');
    document.body.style.overflow = 'hidden';

    if (this.lang && this.lang.ready) {
      this.lang.applyLanguage(this.lang.currentLang);
    }
  }

  renderForm() {
    const body = this.overlay.querySelector('#modal-body');
    const planLabel = this.lang ? this.lang.t('payment.plan') : 'Plan seleccionado';
    const priceText = this.selectedPlan.price;

    body.innerHTML = `
      <p style="margin-bottom: 1.25rem; color: var(--text-secondary);">
        <strong>${planLabel}:</strong> ${this.selectedPlan.name} — ${priceText}
      </p>
      <form id="payment-form">
        <div class="form-group">
          <label data-i18n="payment.name">Nombre en la tarjeta</label>
          <input type="text" name="cardname" placeholder="Inserte su nombre" required autocomplete="cc-name">
        </div>
        <div class="form-group">
          <label data-i18n="payment.card_number">Número de tarjeta</label>
          <input type="text" name="cardnumber" placeholder="4242 4242 4242 4242" maxlength="19" required autocomplete="cc-number">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label data-i18n="payment.expiry">Caducidad</label>
            <input type="text" name="expiry" placeholder="MM/YY" maxlength="5" required autocomplete="cc-exp">
          </div>
          <div class="form-group">
            <label data-i18n="payment.cvc">CVC</label>
            <input type="text" name="cvc" placeholder="123" maxlength="4" required autocomplete="cc-csc">
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-outline" id="cancel-payment" data-i18n="payment.cancel">Cancelar</button>
          <button type="submit" class="btn btn-primary" data-i18n="payment.pay">Pagar ahora</button>
        </div>
      </form>
    `;

    const form = body.querySelector('#payment-form');
    form.addEventListener('submit', (e) => this.handleSubmit(e));

    body.querySelector('#cancel-payment').addEventListener('click', () => this.close());

    const cardInput = form.querySelector('[name="cardnumber"]');
    cardInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '').substring(0, 16);
      value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
      e.target.value = value;
    });

    const expiryInput = form.querySelector('[name="expiry"]');
    expiryInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '').substring(0, 4);
      if (value.length >= 3) {
        value = value.substring(0, 2) + '/' + value.substring(2);
      }
      e.target.value = value;
    });

    if (this.lang && this.lang.ready) {
      this.lang.applyLanguage(this.lang.currentLang);
    }
  }

  handleSubmit(e) {
    e.preventDefault();
    const submitBtn = e.target.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = '...';

    setTimeout(() => {
      this.isSuccess = true;
      this.renderSuccess();
    }, 1200);
  }

  renderSuccess() {
    const body = this.overlay.querySelector('#modal-body');
    body.innerHTML = `
      <div class="success-message">
        <div class="icon">✓</div>
        <h3 data-i18n="payment.success">¡Suscripción activada con éxito!</h3>
        <p data-i18n="payment.success_msg">Bienvenido a StreamHub. Ya puedes disfrutar de todo el contenido.</p>
        <button class="btn btn-primary" id="close-success" data-i18n="payment.close">Cerrar</button>
      </div>
    `;

    body.querySelector('#close-success').addEventListener('click', () => this.close());

    if (this.lang && this.lang.ready) {
      this.lang.applyLanguage(this.lang.currentLang);
    }
  }

  close() {
    if (this.overlay) {
      this.overlay.classList.remove('active');
      document.body.style.overflow = '';
    }
  }
}

export default PaymentModal;
