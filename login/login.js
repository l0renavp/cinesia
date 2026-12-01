// ---------- Pegando os elementos da página ----------
const form = document.getElementById('form-login');
const inputUsuario = document.getElementById('usuario');
const inputSenha = document.getElementById('senha');
const erroUsuario = document.getElementById('erro-usuario');
const erroSenha = document.getElementById('erro-senha');
const btnOlho = document.getElementById('btn-olho');
const olhoCorte = document.getElementById('olho-corte');
const btnLogin = document.getElementById('btn-login');

// ---------- Mostrar / ocultar senha ----------
btnOlho.addEventListener('click', function () {
  const estaOculta = inputSenha.type === 'password';

  // Troca o tipo do input entre "password" e "text"
  inputSenha.type = estaOculta ? 'text' : 'password';

  // Mostra ou esconde o risco em cima do olho
  olhoCorte.style.display = estaOculta ? 'block' : 'none';

  // Atualiza o texto para leitores de tela
  btnOlho.setAttribute('aria-label', estaOculta ? 'Ocultar senha' : 'Mostrar senha');
});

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
inputUsuario.addEventListener('input', function () {
  limparErro(inputUsuario, erroUsuario);
});

inputSenha.addEventListener('input', function () {
  limparErro(inputSenha, erroSenha);
});

// ---------- Validação ----------
function validarFormulario() {
  let valido = true;

  const usuario = inputUsuario.value.trim();
  const senha = inputSenha.value;

  if (usuario === '') {
    mostrarErro(inputUsuario, erroUsuario, 'Digite seu usuário.');
    valido = false;
  } else if (usuario.length < 3) {
    mostrarErro(inputUsuario, erroUsuario, 'O usuário precisa ter pelo menos 3 caracteres.');
    valido = false;
  }

  if (senha === '') {
    mostrarErro(inputSenha, erroSenha, 'Digite sua senha.');
    valido = false;
  } else if (senha.length < 6) {
    mostrarErro(inputSenha, erroSenha, 'A senha precisa ter pelo menos 6 caracteres.');
    valido = false;
  }

  return valido;
}

// ---------- Envio do formulário ----------
form.addEventListener('submit', function (evento) {
  // Impede a página de recarregar
  evento.preventDefault();

  if (!validarFormulario()) {
    // Coloca o foco no primeiro campo com erro
    if (erroUsuario.textContent !== '') {
      inputUsuario.focus();
    } else {
      inputSenha.focus();
    }
    return;
  }

  // Simulação de login (aqui entrará a conexão com o back-end depois)
  btnLogin.disabled = true;
  btnLogin.textContent = 'ENTRANDO...';

  setTimeout(function () {
    btnLogin.disabled = false;
    btnLogin.textContent = 'LOGIN';

    // Quando as outras páginas existirem, troque o alert por:
    // window.location.href = 'home/index.html';
    alert('Login realizado com sucesso! Bem-vindo(a), ' + inputUsuario.value.trim() + '.');
  }, 1200);
});