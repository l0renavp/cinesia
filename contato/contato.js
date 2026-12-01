document.addEventListener('DOMContentLoaded', () => {
  const optionButtons = document.querySelectorAll('.option-btn');
  const chatMessages = document.getElementById('chatMessages');
  const chatForm = document.getElementById('chatForm');
  const chatInput = document.getElementById('chatInput');
  const chatBody = document.getElementById('chatBody');

  const respostas = {
    'Trocas e Devoluções': 'Para trocas e devoluções, você tem até 30 dias após o recebimento. Gostaria de iniciar uma solicitação?',
    'Entrega': 'O prazo de entrega varia de acordo com seu CEP. Informe seu CEP para calcularmos!',
    'Pagamento': 'Aceitamos Pix, cartão de crédito em até 10x sem juros e boleto bancário.',
    'Minha Conta': 'Você pode gerenciar seus pedidos e dados cadastrais acessando a aba "Perfil".',
    'Outros...': 'Como posso te ajudar com outro assunto? Digite sua mensagem abaixo!'
  };

  optionButtons.forEach(button => {
    button.addEventListener('click', () => {
      const topic = button.getAttribute('data-topic');
      addMessage(topic, 'user');
      
      setTimeout(() => {
        const reply = respostas[topic] || 'Um de nossos atendentes irá responder em breve!';
        addMessage(reply, 'bot');
      }, 500);
    });
  });

  chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = chatInput.value.trim();
    if (!text) return;

    addMessage(text, 'user');
    chatInput.value = '';

    setTimeout(() => {
      addMessage('Obrigado pelo contato! Recebemos sua mensagem e retornaremos em breve.', 'bot');
    }, 600);
  });

  function addMessage(text, sender) {
    const msgDiv = document.createElement('div');
    msgDiv.classList.add('msg', sender === 'user' ? 'msg-user' : 'msg-bot');
    msgDiv.textContent = text;
    chatMessages.appendChild(msgDiv);
    
    chatBody.scrollTop = chatBody.scrollHeight;
  }
});