// ---------- Pegando os elementos da página ----------
const form = document.getElementById('form-senha-email');
const inputEmail = document.getElementById('email');
const erroEmail = document.getElementById('erro-email');
const btnEnviar = document.getElementById('btn-enviar');

// Chave usada para guardar os dados da recuperação entre as 3 páginas.
// sessionStorage apaga sozinho quando a aba é fechada.
const CHAVE = 'cinesia_recuperacao';

// ---------- Funções de erro ----------
function mostrarErro(input, elementoErro, mensagem) {
  const campo = input.closest('.campo');

  // Reinicia a animação caso o erro apareça duas vezes seguidas
  campo.classList.remove('campo--erro');
  void campo.offsetWidth;

  campo.classList.add('campo--erro');
  elementoErro.textContent = mensagem;
}

function limparErro(input, elementoErro) {
  input.closest('.campo').classList.remove('campo--erro');
  elementoErro.textContent = '';
}

// Limpa o erro assim que a pessoa volta a digitar
inputEmail.addEventListener('input', function () {
  limparErro(inputEmail, erroEmail);
});

// ---------- Validação ----------
function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function validarFormulario() {
  const email = inputEmail.value.trim();

  if (email === '') {
    mostrarErro(inputEmail, erroEmail, 'Digite seu e-mail.');
    return false;
  }

  if (!emailValido(email)) {
    mostrarErro(inputEmail, erroEmail, 'Digite um e-mail válido (ex: nome@email.com).');
    return false;
  }

  return true;
}

// ---------- Envio do formulário ----------
form.addEventListener('submit', function (evento) {
  evento.preventDefault();

  if (!validarFormulario()) {
    inputEmail.focus();
    return;
  }

  const email = inputEmail.value.trim();

  btnEnviar.disabled = true;
  btnEnviar.textContent = 'ENVIANDO...';

  // Simulação do envio (aqui entrará a conexão com o back-end depois:
  // o servidor é quem deve gerar e enviar o código por e-mail)
  setTimeout(function () {
    const codigo = String(Math.floor(100000 + Math.random() * 900000));

    sessionStorage.setItem(CHAVE, JSON.stringify({
      email: email,
      codigo: codigo,
      verificado: false
    }));

    // Como ainda não existe e-mail de verdade, mostramos o código na tela.
    // Quando o back-end existir, apague este alert.
    alert('SIMULAÇÃO: enviamos o código ' + codigo + ' para ' + email + '.');

    window.location.href = '../senha-codigo/senha_codigo.html';
  }, 1200);
});
