// ---------- Pegando os elementos da página ----------
const form = document.getElementById('form-cadastro');
const inputUsuario = document.getElementById('usuario');
const inputEmail = document.getElementById('email');
const inputSenha = document.getElementById('senha');
const inputConfirmarSenha = document.getElementById('confirmar-senha');

const erroUsuario = document.getElementById('erro-usuario');
const erroEmail = document.getElementById('erro-email');
const erroSenha = document.getElementById('erro-senha');
const erroConfirmarSenha = document.getElementById('erro-confirmar-senha');

const btnOlhoSenha = document.getElementById('btn-olho-senha');
const olhoCorteSenha = document.getElementById('olho-corte-senha');
const btnOlhoConfirmar = document.getElementById('btn-olho-confirmar');
const olhoCorteConfirmar = document.getElementById('olho-corte-confirmar');
const btnCadastro = document.getElementById('btn-cadastro');

// ---------- Mostrar / ocultar senha ----------
function configurarOlho(botao, input, corte, labelMostrar, labelOcultar) {
  if (!botao || !input) return;

  botao.addEventListener('click', function () {
    const estaOculta = input.type === 'password';
    input.type = estaOculta ? 'text' : 'password';
    if (corte) corte.style.display = estaOculta ? 'block' : 'none';
    botao.setAttribute('aria-label', estaOculta ? labelOcultar : labelMostrar);
  });
}

configurarOlho(btnOlhoSenha, inputSenha, olhoCorteSenha, 'Mostrar senha', 'Ocultar senha');
configurarOlho(btnOlhoConfirmar, inputConfirmarSenha, olhoCorteConfirmar, 'Mostrar confirmação de senha', 'Ocultar confirmação de senha');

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

inputUsuario.addEventListener('input', () => limparErro(inputUsuario, erroUsuario));
inputEmail.addEventListener('input', () => limparErro(inputEmail, erroEmail));
inputSenha.addEventListener('input', () => limparErro(inputSenha, erroSenha));
inputConfirmarSenha.addEventListener('input', () => limparErro(inputConfirmarSenha, erroConfirmarSenha));

// ---------- Validação ----------
function validarFormulario() {
  let valido = true;

  const usuario = inputUsuario.value.trim();
  const email = inputEmail.value.trim();
  const senha = inputSenha.value;
  const confirmarSenha = inputConfirmarSenha.value;
  const regexEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (usuario === '') {
    mostrarErro(inputUsuario, erroUsuario, 'Digite seu nome de usuário.');
    valido = false;
  } else if (usuario.length < 3) {
    mostrarErro(inputUsuario, erroUsuario, 'O usuário precisa ter pelo menos 3 caracteres.');
    valido = false;
  }

  if (email === '') {
    mostrarErro(inputEmail, erroEmail, 'Digite seu e-mail.');
    valido = false;
  } else if (!regexEmail.test(email)) {
    mostrarErro(inputEmail, erroEmail, 'Digite um e-mail válido.');
    valido = false;
  }

  if (senha === '') {
    mostrarErro(inputSenha, erroSenha, 'Crie uma senha.');
    valido = false;
  } else if (senha.length < 6) {
    mostrarErro(inputSenha, erroSenha, 'A senha precisa ter pelo menos 6 caracteres.');
    valido = false;
  }

  if (confirmarSenha === '') {
    mostrarErro(inputConfirmarSenha, erroConfirmarSenha, 'Confirme sua senha.');
    valido = false;
  } else if (confirmarSenha !== senha) {
    mostrarErro(inputConfirmarSenha, erroConfirmarSenha, 'As senhas não coincidem.');
    valido = false;
  }

  return valido;
}

// ---------- Envio do formulário ----------
form.addEventListener('submit', function (evento) {
  evento.preventDefault();

  if (!validarFormulario()) {
    if (erroUsuario.textContent !== '') inputUsuario.focus();
    else if (erroEmail.textContent !== '') inputEmail.focus();
    else if (erroSenha.textContent !== '') inputSenha.focus();
    else inputConfirmarSenha.focus();
    return;
  }

  window.location.href = btnCadastro.getAttribute('href');
});