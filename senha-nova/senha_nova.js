// ---------- Pegando os elementos da página ----------
const form = document.getElementById('form-senha-nova');
const inputSenha = document.getElementById('senha-nova');
const inputConfirma = document.getElementById('senha-confirma');
const erroSenha = document.getElementById('erro-senha-nova');
const erroConfirma = document.getElementById('erro-senha-confirma');
const btnSalvar = document.getElementById('btn-salvar');
const mensagemSucesso = document.getElementById('mensagem-sucesso');

const CHAVE = 'cinesia_recuperacao';

// ---------- Só entra aqui quem confirmou o código ----------
function lerDados() {
  try {
    return JSON.parse(sessionStorage.getItem(CHAVE));
  } catch (e) {
    return null;
  }
}

const dados = lerDados();

if (!dados || !dados.email) {
  window.location.replace('../senha-email/senha_email.html');
} else if (!dados.verificado) {
  window.location.replace('../senha-codigo/senha_codigo.html');
}

// ---------- Mostrar / ocultar senha (um olho para cada campo) ----------
function ligarOlho(idBotao, input) {
  const botao = document.getElementById(idBotao);
  const corte = botao.querySelector('.olho-corte');

  botao.addEventListener('click', function () {
    const estaOculta = input.type === 'password';

    input.type = estaOculta ? 'text' : 'password';
    corte.style.display = estaOculta ? 'block' : 'none';
    botao.setAttribute('aria-label', estaOculta ? 'Ocultar senha' : 'Mostrar senha');
  });
}

ligarOlho('btn-olho-nova', inputSenha);
ligarOlho('btn-olho-confirma', inputConfirma);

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

inputSenha.addEventListener('input', function () {
  limparErro(inputSenha, erroSenha);
});

inputConfirma.addEventListener('input', function () {
  limparErro(inputConfirma, erroConfirma);
});

// ---------- Validação ----------
function validarFormulario() {
  let valido = true;

  const senha = inputSenha.value;
  const confirma = inputConfirma.value;

  if (senha === '') {
    mostrarErro(inputSenha, erroSenha, 'Digite sua nova senha.');
    valido = false;
  } else if (senha.length < 6) {
    mostrarErro(inputSenha, erroSenha, 'A senha precisa ter pelo menos 6 caracteres.');
    valido = false;
  }

  if (confirma === '') {
    mostrarErro(inputConfirma, erroConfirma, 'Confirme sua nova senha.');
    valido = false;
  } else if (senha !== confirma) {
    mostrarErro(inputConfirma, erroConfirma, 'As senhas não são iguais.');
    valido = false;
  }

  return valido;
}

// ---------- Envio do formulário ----------
form.addEventListener('submit', function (evento) {
  evento.preventDefault();

  if (!validarFormulario()) {
    if (erroSenha.textContent !== '') {
      inputSenha.focus();
    } else {
      inputConfirma.focus();
    }
    return;
  }

  btnSalvar.disabled = true;
  btnSalvar.textContent = 'SALVANDO...';

  // Simulação (aqui entrará a conexão com o back-end depois:
  // o servidor é quem deve trocar a senha da conta)
  setTimeout(function () {
    // Apaga os dados da recuperação: o processo terminou
    sessionStorage.removeItem(CHAVE);

    mensagemSucesso.textContent = 'Senha alterada com sucesso! Voltando para o login...';

    // Depois de 1,8 segundo volta para a página de login
    setTimeout(function () {
      window.location.href = '../index.html';
    }, 1800);
  }, 1000);
});
