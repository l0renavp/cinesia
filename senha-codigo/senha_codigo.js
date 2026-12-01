// ---------- Pegando os elementos da página ----------
const form = document.getElementById('form-senha-codigo');
const inputCodigo = document.getElementById('codigo');
const erroCodigo = document.getElementById('erro-codigo');
const btnVerificar = document.getElementById('btn-verificar');
const btnReenviar = document.getElementById('btn-reenviar');
const emailDestino = document.getElementById('email-destino');

const CHAVE = 'cinesia_recuperacao';
const SEGUNDOS_REENVIO = 30;

// ---------- Só entra aqui quem passou pela página do e-mail ----------
function lerDados() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE));
  } catch (e) {
    return null;
  }
}

let dados = lerDados();

if (!dados || !dados.email) {
  window.location.replace('../senha-email/senha_email.html');
} else {
  emailDestino.textContent = dados.email;
}

// ---------- Funções de erro ----------
function mostrarErro(input, elementoErro, mensagem) {
  const campo = input.closest('.campo');

  campo.classList.remove('campo--erro');
  void campo.offsetWidth;

  campo.classList.add('campo--erro');
  elementoErro.textContent = mensagem;
}

function limparErro(input, elementoErro) {
  input.closest('.campo').classList.remove('campo--erro');
  elementoErro.textContent = '';
}

// Aceita só números e limpa o erro ao digitar
inputCodigo.addEventListener('input', function () {
  inputCodigo.value = inputCodigo.value.replace(/\D/g, '');
  limparErro(inputCodigo, erroCodigo);
});

// ---------- Validação ----------
function validarFormulario() {
  const codigo = inputCodigo.value.trim();

  if (codigo === '') {
    mostrarErro(inputCodigo, erroCodigo, 'Digite o código que você recebeu.');
    return false;
  }

  if (codigo.length !== 6) {
    mostrarErro(inputCodigo, erroCodigo, 'O código tem 6 dígitos.');
    return false;
  }

  // Simulação: aqui o back-end é que deve conferir o código
  if (codigo !== dados.codigo) {
    mostrarErro(inputCodigo, erroCodigo, 'Código incorreto. Tente novamente.');
    return false;
  }

  return true;
}

// ---------- Envio do formulário ----------
form.addEventListener('submit', function (evento) {
  evento.preventDefault();

  if (!dados) return;

  if (!validarFormulario()) {
    inputCodigo.focus();
    return;
  }

  btnVerificar.disabled = true;
  btnVerificar.textContent = 'VERIFICANDO...';

  setTimeout(function () {
    // Marca que o código foi aceito, para liberar a página da nova senha
    dados.verificado = true;
    sessionStorage.setItem(CHAVE, JSON.stringify(dados));

    window.location.href = '../senha-nova/senha_nova.html';
  }, 800);
});

// ---------- Reenviar código (com espera de 30 segundos) ----------
let intervaloReenvio;

function iniciarEspera() {
  let restante = SEGUNDOS_REENVIO;
  btnReenviar.disabled = true;
  btnReenviar.textContent = 'Reenviar código em ' + restante + 's';

  clearInterval(intervaloReenvio);
  intervaloReenvio = setInterval(function () {
    restante--;

    if (restante <= 0) {
      clearInterval(intervaloReenvio);
      btnReenviar.disabled = false;
      btnReenviar.innerHTML = '<strong>Reenviar</strong> código';
      return;
    }

    btnReenviar.textContent = 'Reenviar código em ' + restante + 's';
  }, 1000);
}

btnReenviar.addEventListener('click', function () {
  if (!dados) return;

  dados.codigo = String(Math.floor(100000 + Math.random() * 900000));
  sessionStorage.setItem(CHAVE, JSON.stringify(dados));

  inputCodigo.value = '';
  limparErro(inputCodigo, erroCodigo);

  // Simulação (apague este alert quando existir o back-end)
  alert('SIMULAÇÃO: enviamos um novo código ' + dados.codigo + ' para ' + dados.email + '.');

  iniciarEspera();
  inputCodigo.focus();
});
